/**
 * Cloudflare Worker entrypoint for barryhuong.com
 * - Serves static portfolio assets via env.ASSETS
 * - Exposes GET /api/config (public Turnstile sitekey)
 * - Exposes POST /api/contact (Turnstile siteverify + Cloudflare Email Sending)
 */

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
  action?: string;
  hostname?: string;
}

const CONTACT_RECIPIENT = "barryhuong@gmail.com";
const CONTACT_SENDER_EMAIL = "contact@barryhuong.com";
const CONTACT_SENDER_NAME = "Barry Portfolio";
const TURNSTILE_ACTION = "contact";

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function parseHostnameAllowlist(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? "")
      .split(",")
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean)
  );
}

async function verifyTurnstile(
  token: string,
  secret: string,
  expectedHostnames: Set<string>,
  clientIp: string | null
): Promise<{ ok: true } | { ok: false; reason: string; codes?: string[] }> {
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048 ||
    expectedHostnames.size === 0
  ) {
    return { ok: false, reason: "invalid_input_or_hostnames" };
  }

  const params = new URLSearchParams({
    secret,
    response: token,
  });
  if (clientIp) {
    params.set("remoteip", clientIp);
  }

  let verifyRes: Response;
  let result: TurnstileVerifyResponse;

  try {
    verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: params,
    });
    if (!verifyRes.ok) {
      return { ok: false, reason: `siteverify_http_${verifyRes.status}` };
    }
    result = (await verifyRes.json()) as TurnstileVerifyResponse;
  } catch {
    return { ok: false, reason: "siteverify_network_or_json_error" };
  }

  const isDummyTestSecret = secret === "1x0000000000000000000000000000000AA";
  const returnedHostname = (result.hostname ?? "").toLowerCase();
  if (!result.success) {
    return {
      ok: false,
      reason: "siteverify_failed",
      codes: result["error-codes"],
    };
  }
  if (!isDummyTestSecret && result.action !== TURNSTILE_ACTION) {
    return { ok: false, reason: "action_mismatch" };
  }
  if (!expectedHostnames.has(returnedHostname)) {
    return { ok: false, reason: "hostname_mismatch" };
  }

  return { ok: true };
}

async function handleContactPost(request: Request, env: Env): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid form submission." }, 400);
  }

  // Honeypot trap for basic automated form fillers
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return jsonResponse({ ok: false, error: "Verification failed." }, 403);
  }

  const name = sanitizeHeaderValue(String(formData.get("name") ?? ""));
  const email = sanitizeHeaderValue(String(formData.get("email") ?? ""));
  const message = String(formData.get("message") ?? "").trim();
  const token = String(formData.get("cf-turnstile-response") ?? "").trim();

  if (name.length < 2 || name.length > 100) {
    return jsonResponse({ ok: false, error: "Please enter your name (2-100 characters)." }, 400);
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ ok: false, error: "Please enter a valid email address." }, 400);
  }
  if (message.length < 8 || message.length > 4000) {
    return jsonResponse(
      { ok: false, error: "Please write a message between 8 and 4000 characters." },
      400
    );
  }

  const secret = env.TURNSTILE_SECRET;
  if (!secret) {
    console.error(JSON.stringify({ event: "contact_error", reason: "missing_turnstile_secret" }));
    return jsonResponse({ ok: false, error: "Contact service is not configured yet." }, 500);
  }

  const expectedHostnames = parseHostnameAllowlist(env.TURNSTILE_HOSTNAMES);
  const clientIp =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    null;

  const verification = await verifyTurnstile(token, secret, expectedHostnames, clientIp);
  if (!verification.ok) {
    console.warn(
      JSON.stringify({
        event: "contact_turnstile_rejected",
        reason: verification.reason,
        codes: verification.codes ?? [],
      })
    );
    return jsonResponse(
      { ok: false, error: "Please complete the verification check and try again." },
      403
    );
  }

  const escapedName = escapeHtml(name);
  const escapedEmail = escapeHtml(email);
  const escapedMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

  try {
    await env.EMAIL.send({
      from: {
        email: CONTACT_SENDER_EMAIL,
        name: CONTACT_SENDER_NAME,
      },
      to: CONTACT_RECIPIENT,
      replyTo: {
        email,
        name,
      },
      subject: `Portfolio inquiry from ${name}`,
      text: [
        "New contact form message from barryhuong.com",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        "",
        "Message:",
        message,
      ].join("\n"),
      html: [
        '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',sans-serif;line-height:1.6;color:#1d1d1f;max-width:600px;">',
        '<h2 style="margin:0 0 12px;font-size:18px;">New portfolio message</h2>',
        `<p style="margin:0 0 6px;"><strong>From:</strong> ${escapedName} (&lt;${escapedEmail}&gt;)</p>`,
        '<hr style="border:none;border-top:1px solid #d2d2d7;margin:16px 0;">',
        `<p style="margin:0;white-space:normal;">${escapedMessage}</p>`,
        "</div>",
      ].join(""),
    });

    console.log(JSON.stringify({ event: "contact_email_sent" }));
    return jsonResponse({ ok: true, message: "Your message has been sent." }, 200);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(JSON.stringify({ event: "contact_email_failed", error: errorMessage }));
    return jsonResponse(
      { ok: false, error: "Unable to send your message right now. Please email hello@barryhuong.com." },
      502
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/config") {
      if (request.method !== "GET") {
        return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
      }
      return jsonResponse({
        ok: true,
        turnstileSitekey: env.TURNSTILE_SITEKEY ?? "",
      });
    }

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
      }
      return handleContactPost(request, env);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
