(() => {
  "use strict";

  // 1. Adaptive Frosted Navigation Bar (dark glass over Hero, light glass below)
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero-chapter");

  function syncNavTheme() {
    if (!header || !hero) return;
    const rect = hero.getBoundingClientRect();
    header.classList.toggle("is-light", rect.bottom <= 56);
  }

  // 2. Subtle Scroll Reveal (pre-triggers cleanly, respects prefers-reduced-motion)
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealNodes = Array.from(document.querySelectorAll("[data-reveal]"));

  function revealInView() {
    const cutoff = window.innerHeight + 100;
    revealNodes.forEach((el) => {
      if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top <= cutoff) {
        el.classList.add("is-visible");
      }
    });
  }

  if (!prefersReduced && revealNodes.length) {
    document.documentElement.classList.add("js-ready");

    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: "0px 0px 100px 0px",
          threshold: 0.01,
        }
      );

      revealNodes.forEach((el) => revealObserver.observe(el));
    }

    revealInView();
    window.addEventListener("hashchange", () => {
      revealNodes.forEach((el) => el.classList.add("is-visible"));
      syncNavTheme();
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        syncNavTheme();
        revealInView();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", syncNavTheme, { passive: true });
  syncNavTheme();

  // 2b. Interactive Animated Developer Hero Stage (Cycles + Clickable Tabs)
  const devStage = document.getElementById("hero-dev-stage");
  const codeContainer = document.getElementById("dev-code-lines");
  const runtimeLabel = document.getElementById("dev-runtime-label");
  const statusLeft = document.getElementById("dev-status-left");
  const statusRight = document.getElementById("dev-status-right");
  const telemetryTitle = document.getElementById("telemetry-title");
  const telemetryMetric = document.getElementById("telemetry-metric");
  const termOutput = document.getElementById("dev-term-output");

  if (devStage && codeContainer) {
    const scenes = {
      agent: {
        runtime: "Python · LangGraph",
        statusLeft: "Python 3.12 · UTF-8 · research-agent",
        statusRight: "Ln 8, Col 42",
        vizTitle: "StateGraph Pipeline",
        vizMetric: "3 nodes · MemorySaver",
        terminal: "python main.py · 3 nodes active · ready",
        highlight: 7,
        lines: [
          '<span class="tok-cm"># research-agent / graph.py</span>',
          '<span class="tok-kw">from</span> langgraph.graph <span class="tok-kw">import</span> <span class="tok-type">StateGraph</span>, END',
          '<span class="tok-kw">from</span> langgraph.checkpoint.memory <span class="tok-kw">import</span> <span class="tok-type">MemorySaver</span>',
          "",
          'graph = <span class="tok-type">StateGraph</span>(<span class="tok-type">AgentState</span>)',
          'graph.<span class="tok-fn">add_node</span>(<span class="tok-str">"planner"</span>, plan_query)',
          'graph.<span class="tok-fn">add_node</span>(<span class="tok-str">"researcher"</span>, run_tools)',
          'graph.<span class="tok-fn">add_conditional_edges</span>(<span class="tok-str">"planner"</span>, route_step)',
          'app = graph.<span class="tok-fn">compile</span>(checkpointer=<span class="tok-type">MemorySaver</span>())',
        ],
      },
      solver: {
        runtime: "TypeScript · Web Worker",
        statusLeft: "TypeScript · strict · clashfree/core",
        statusRight: "Ln 7, Col 46",
        vizTitle: "MRV Timetable Solver",
        vizMetric: "0 clashes · 16-bit mask",
        terminal: "vitest · 42 passed · 4.2ms · 0 clashes",
        highlight: 6,
        lines: [
          '<span class="tok-cm">// clashfree / packages/core/solver.ts</span>',
          '<span class="tok-kw">export function</span> <span class="tok-fn">hasClash</span>(a: <span class="tok-type">Slot</span>, b: <span class="tok-type">Slot</span>): <span class="tok-type">boolean</span> {',
          '  <span class="tok-kw">if</span> (a.day !== b.day) <span class="tok-kw">return false</span>;',
          '  <span class="tok-kw">const</span> weekOverlap = (a.weekMask &amp; b.weekMask) !== <span class="tok-num">0</span>;',
          '  <span class="tok-kw">return</span> weekOverlap &amp;&amp; a.start &lt; b.end &amp;&amp; b.start &lt; a.end;',
          "}",
          '<span class="tok-kw">const</span> ranked = <span class="tok-fn">solveMRV</span>(courses, prefs);',
          '<span class="tok-fn">postMessage</span>({ schedules: ranked.<span class="tok-fn">slice</span>(<span class="tok-num">0</span>, <span class="tok-num">12</span>) });',
        ],
      },
      collar: {
        runtime: "Electron · Node.js",
        statusLeft: "JavaScript · 0 deps · desk-pet",
        statusRight: "Ln 6, Col 38",
        vizTitle: "Agent Webhook Bus",
        vizMetric: "POST :47821 · 21 states",
        terminal: "node --test · 7 suites · Collar v0.1.0",
        highlight: 5,
        lines: [
          '<span class="tok-cm">// desk-pet (Collar) / src/main/server.js</span>',
          '<span class="tok-kw">const</span> PORT = <span class="tok-num">47821</span>;',
          'server.<span class="tok-fn">on</span>(<span class="tok-str">"request"</span>, (req, res) =&gt; {',
          '  <span class="tok-kw">if</span> (req.url === <span class="tok-str">"/event"</span> &amp;&amp; req.method === <span class="tok-str">"POST"</span>) {',
          '    <span class="tok-fn">parseJSON</span>(req).<span class="tok-fn">then</span>((evt) =&gt; {',
          '      petWindow.webContents.<span class="tok-fn">send</span>(<span class="tok-str">"agent:state"</span>, evt);',
          '      res.<span class="tok-fn">writeHead</span>(<span class="tok-num">200</span>).<span class="tok-fn">end</span>(<span class="tok-str">"ok"</span>);',
          "    });",
          "  }",
          "});",
        ],
      },
    };

    const sceneOrder = ["agent", "solver", "collar"];
    const tabs = Array.from(devStage.querySelectorAll(".dev-tab"));
    const vizSvgs = Array.from(devStage.querySelectorAll(".viz-svg"));
    let currentIdx = 0;
    let activeLine = 0;
    let cycleTimer = null;
    let scanTimer = null;
    let paused = false;

    function renderScene(key) {
      const scene = scenes[key];
      if (!scene) return;
      currentIdx = sceneOrder.indexOf(key);
      activeLine = scene.highlight;

      tabs.forEach((tab) => {
        const match = tab.getAttribute("data-scene") === key;
        tab.classList.toggle("is-active", match);
        tab.setAttribute("aria-selected", match ? "true" : "false");
      });

      vizSvgs.forEach((svg) => {
        svg.classList.toggle("is-active", svg.getAttribute("data-viz") === key);
      });

      if (runtimeLabel) runtimeLabel.textContent = scene.runtime;
      if (statusLeft) statusLeft.textContent = scene.statusLeft;
      if (statusRight) statusRight.textContent = scene.statusRight;
      if (telemetryTitle) telemetryTitle.textContent = scene.vizTitle;
      if (telemetryMetric) telemetryMetric.textContent = scene.vizMetric;
      if (termOutput) termOutput.textContent = scene.terminal;

      codeContainer.innerHTML = scene.lines
        .map((html, idx) => {
          const isHL = idx === activeLine;
          const caret = isHL ? '<span class="code-caret" aria-hidden="true"></span>' : "";
          return (
            `<div class="code-line${isHL ? " is-highlight" : ""}">` +
            `<span class="line-num">${idx + 1}</span>` +
            `<span class="line-src">${html || " "}${caret}</span>` +
            `</div>`
          );
        })
        .join("");
    }

    function stepActiveLine() {
      if (paused || prefersReduced) return;
      const lineEls = codeContainer.querySelectorAll(".code-line");
      if (!lineEls.length) return;
      lineEls.forEach((el) => {
        el.classList.remove("is-highlight");
        const oldCaret = el.querySelector(".code-caret");
        if (oldCaret) oldCaret.remove();
      });
      activeLine = (activeLine + 1) % lineEls.length;
      const target = lineEls[activeLine];
      if (target) {
        target.classList.add("is-highlight");
        const src = target.querySelector(".line-src");
        if (src) {
          const caret = document.createElement("span");
          caret.className = "code-caret";
          caret.setAttribute("aria-hidden", "true");
          src.appendChild(caret);
        }
        if (statusRight) statusRight.textContent = `Ln ${activeLine + 1}, Col 28`;
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-scene");
        renderScene(key);
        clearInterval(cycleTimer);
        if (!prefersReduced) {
          cycleTimer = setInterval(() => {
            if (!paused) renderScene(sceneOrder[(currentIdx + 1) % sceneOrder.length]);
          }, 5800);
        }
      });
    });

    devStage.addEventListener("mouseenter", () => { paused = true; });
    devStage.addEventListener("mouseleave", () => { paused = false; });
    devStage.addEventListener("focusin", () => { paused = true; });
    devStage.addEventListener("focusout", () => { paused = false; });

    renderScene("agent");

    if (!prefersReduced) {
      scanTimer = setInterval(stepActiveLine, 1650);
      cycleTimer = setInterval(() => {
        if (!paused) renderScene(sceneOrder[(currentIdx + 1) % sceneOrder.length]);
      }, 5800);
    }
  }

  // 3. Copy email interaction
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    let resetTimer = null;
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.getAttribute("data-copy") || "hello@barryhuong.com";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const temp = document.createElement("textarea");
          temp.value = text;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        copyBtn.textContent = "Copied";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyBtn.textContent = "Copy email";
        }, 2200);
      } catch {
        copyBtn.textContent = "hello@barryhuong.com";
      }
    });
  }

  // 4. Accessible Resume Overview Sheet
  const modal = document.getElementById("resume-modal");
  const openTriggers = document.querySelectorAll("[data-open-resume]");
  const closeTriggers = document.querySelectorAll("[data-close-resume]");
  let lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector("[data-close-resume]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  openTriggers.forEach((btn) => btn.addEventListener("click", openModal));
  closeTriggers.forEach((btn) => btn.addEventListener("click", closeModal));

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  // 5. Contact Form Validation, Cloudflare Turnstile & Worker Submission (with mailto fallback)
  const form = document.getElementById("contact-form");
  const statusBox = document.getElementById("form-status");
  const submitBtn = document.getElementById("contact-submit-btn");
  const turnstileWrap = document.getElementById("contact-turnstile-wrap");
  const turnstileError = document.getElementById("error-turnstile");

  let workerApiEnabled = false;
  let turnstileSitekey = "";
  let turnstileWidgetId;
  let turnstileScriptReady = Boolean(window.turnstile);

  function tryRenderTurnstile() {
    if (
      !workerApiEnabled ||
      !turnstileSitekey ||
      !turnstileScriptReady ||
      turnstileWidgetId !== undefined ||
      !window.turnstile ||
      !turnstileWrap
    ) {
      return;
    }
    turnstileWrap.hidden = false;
    turnstileWidgetId = window.turnstile.render("#contact-turnstile", {
      sitekey: turnstileSitekey,
      action: "contact",
      theme: "light",
      callback: () => {
        if (turnstileError) turnstileError.textContent = "";
      },
      "expired-callback": () => {
        if (turnstileError) {
          turnstileError.textContent = "Verification expired — please check the box again.";
        }
      },
      "error-callback": () => {
        if (turnstileError) {
          turnstileError.textContent = "Verification failed to load — please refresh or email hello@barryhuong.com.";
        }
      },
    });
  }

  window.onContactTurnstileLoad = () => {
    turnstileScriptReady = true;
    tryRenderTurnstile();
  };

  if (form && statusBox) {
    fetch("/api/config", { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (cfg && cfg.ok && typeof cfg.turnstileSitekey === "string" && cfg.turnstileSitekey) {
          workerApiEnabled = true;
          turnstileSitekey = cfg.turnstileSitekey;
          tryRenderTurnstile();
        }
      })
      .catch(() => {
        // Static-only host (e.g. GitHub Pages before DNS cutover): keep mailto fallback
      });

    const fields = {
      name: {
        el: document.getElementById("sender-name"),
        err: document.getElementById("error-name"),
        validate: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
      },
      email: {
        el: document.getElementById("sender-email"),
        err: document.getElementById("error-email"),
        validate: (v) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
            ? ""
            : "Please enter a valid email address.",
      },
      message: {
        el: document.getElementById("sender-message"),
        err: document.getElementById("error-message"),
        validate: (v) =>
          v.trim().length >= 8
            ? ""
            : "Please write a short message (at least 8 characters).",
      },
    };

    Object.values(fields).forEach(({ el, err, validate }) => {
      if (!el || !err) return;
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") {
          const msg = validate(el.value);
          err.textContent = msg;
          el.setAttribute("aria-invalid", msg ? "true" : "false");
        }
      });
    });

    function showMailtoFallback(name, email, message, prefixText) {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      const mailtoHref = `mailto:hello@barryhuong.com?subject=${subject}&body=${body}`;

      statusBox.classList.remove("is-success", "is-error");
      statusBox.textContent = "";
      const lead = document.createTextNode(prefixText);
      const link = document.createElement("a");
      link.href = mailtoHref;
      link.textContent = "open it in your email app";
      const tail = document.createTextNode(" or send directly to hello@barryhuong.com.");
      statusBox.append(lead, link, tail);
      statusBox.hidden = false;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      let firstInvalid = null;

      Object.values(fields).forEach(({ el, err, validate }) => {
        if (!el || !err) return;
        const msg = validate(el.value);
        err.textContent = msg;
        el.setAttribute("aria-invalid", msg ? "true" : "false");
        if (msg && !firstInvalid) firstInvalid = el;
      });

      if (firstInvalid) {
        statusBox.hidden = true;
        firstInvalid.focus();
        return;
      }

      const name = fields.name.el.value.trim();
      const email = fields.email.el.value.trim();
      const message = fields.message.el.value.trim();

      if (!workerApiEnabled) {
        showMailtoFallback(
          name,
          email,
          message,
          `Thanks, ${name}! Your note is ready — `
        );
        form.reset();
        return;
      }

      const formData = new FormData(form);
      const token = String(formData.get("cf-turnstile-response") ?? "").trim();
      if (!token) {
        if (turnstileError) {
          turnstileError.textContent = "Please complete the verification check first.";
        }
        statusBox.hidden = true;
        return;
      }

      if (turnstileError) turnstileError.textContent = "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          body: formData,
        });
        const json = await res.json().catch(() => ({}));

        if (!res.ok || json.ok !== true) {
          const errMsg =
            typeof json.error === "string" && json.error
              ? json.error
              : "Could not send your message right now.";
          statusBox.classList.remove("is-success");
          statusBox.classList.add("is-error");
          statusBox.textContent = `${errMsg} You can also email hello@barryhuong.com directly.`;
          statusBox.hidden = false;
          return;
        }

        statusBox.classList.remove("is-error");
        statusBox.classList.add("is-success");
        statusBox.textContent = `Thanks, ${name}! Your message has been sent to hello@barryhuong.com.`;
        statusBox.hidden = false;
        form.reset();
      } catch {
        statusBox.classList.add("is-error");
        showMailtoFallback(
          name,
          email,
          message,
          `Network error while sending — you can `
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Message";
        }
        if (turnstileWidgetId !== undefined && window.turnstile) {
          window.turnstile.reset(turnstileWidgetId);
        }
      }
    });
  }
})();
