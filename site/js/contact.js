(function () {
  const form = document.getElementById("contact-form");
  const turnstileTarget = document.getElementById("contact-turnstile");
  const status = document.getElementById("contact-status");

  if (!form || !turnstileTarget || !status) return;

  const submit = form.querySelector("button[type='submit']");
  const id = document.documentElement.lang === "id";
  let turnstileToken = "";

  function setStatus(message, type) {
    status.textContent = message;
    status.classList.toggle("is-error", type === "error");
    status.classList.toggle("is-success", type === "success");
  }

  function resetTurnstile() {
    turnstileToken = "";
    if (window.turnstile) window.turnstile.reset();
  }

  function loadTurnstile(siteKey) {
    if (!siteKey) {
      turnstileTarget.innerHTML = id ? "<p class='contact-turnstile-note'>Formulir belum aktif. Silakan hubungi saya lewat LinkedIn.</p>" : "<p class='contact-turnstile-note'>Spam protection activates when the live form is configured.</p>";
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = function () {
      if (!window.turnstile) return;
      window.turnstile.render(turnstileTarget, {
        sitekey: siteKey,
        theme: "light",
        appearance: "interaction-only",
        callback: function (token) { turnstileToken = token; },
        "expired-callback": resetTurnstile,
        "error-callback": resetTurnstile,
      });
    };
    document.head.appendChild(script);
  }

  fetch("/api/contact-config", { cache: "no-store" })
    .then(function (response) { return response.ok ? response.json() : {}; })
    .then(function (config) { loadTurnstile(config.siteKey || ""); })
    .catch(function () { loadTurnstile(""); });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (name.length < 2 || !email.includes("@") || message.length < 30) {
      setStatus(id ? "Isi nama, email yang valid, dan pesan minimal 30 karakter." : "Please enter your name, a valid email and at least 30 characters.", "error");
      return;
    }
    if (!turnstileToken) {
      setStatus(id ? "Selesaikan pemeriksaan antispam sebelum mengirim." : "Please complete spam protection before sending.", "error");
      return;
    }

    data.append("turnstileToken", turnstileToken);
    submit.disabled = true;
    setStatus(id ? "Mengirim…" : "Sending…");

    fetch(form.action, { method: "POST", body: data })
      .then(function (response) { return response.json().then(function (body) { return { ok: response.ok, body: body }; }); })
      .then(function (result) {
        if (!result.ok) throw new Error(result.body.error || "Unable to send the message.");
        form.reset();
        resetTurnstile();
        setStatus(id ? "Pesan diterima. Saya akan segera menghubungi Anda." : result.body.message || "Context received. I will get back to you soon.", "success");
      })
      .catch(function (error) {
        resetTurnstile();
        setStatus(id ? "Pesan belum terkirim. Silakan coba lagi." : error.message || "Unable to send the message.", "error");
      })
      .finally(function () { submit.disabled = false; });
  });
})();
