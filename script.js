(() => {
  "use strict";

  // 1. Copy email interaction
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    let resetTimer = null;
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.getAttribute("data-copy") || "barryhuong@gmail.com";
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
        copyBtn.textContent = "Copied!";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyBtn.textContent = "Copy email";
        }, 2200);
      } catch {
        copyBtn.textContent = "barryhuong@gmail.com";
      }
    });
  }

  // 2. Resume modal (accessible open/close + focus return)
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

  // 3. Frontend-only Contact Form Validation & Mailto Handoff
  const form = document.getElementById("contact-form");
  const statusBox = document.getElementById("form-status");

  if (form && statusBox) {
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

    form.addEventListener("submit", (event) => {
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

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      const mailtoHref = `mailto:barryhuong@gmail.com?subject=${subject}&body=${body}`;

      statusBox.textContent = "";
      const lead = document.createTextNode(
        `Thanks, ${name}! Your note is ready — since this form is frontend-only, `
      );
      const link = document.createElement("a");
      link.href = mailtoHref;
      link.textContent = "open it in your email app";
      const tail = document.createTextNode(" or send directly to barryhuong@gmail.com.");

      statusBox.append(lead, link, tail);
      statusBox.hidden = false;
      form.reset();
    });
  }
})();
