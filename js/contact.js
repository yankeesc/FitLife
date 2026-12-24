/* =====================================================================
   contact.js — страница «Контакты»: форма, QR-код, Google Maps
   ===================================================================== */

(function () {
  "use strict";

  var CONFIG = window.FITLIFE_CONFIG || {};
  function t(key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; }
  function lang() { return window.I18N ? window.I18N.lang() : "ru"; }

  /* 1. Форма обратной связи */
  var form = document.getElementById("contact-form");
  if (form) {
    var nameInput = document.getElementById("cf-name");
    var emailInput = document.getElementById("cf-email");
    var msgInput = document.getElementById("cf-message");
    var counter = document.getElementById("cf-counter");
    var success = document.getElementById("cf-success");
    var MAX_LEN = 1000;
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setError(input, key) {
      var err = document.getElementById(input.id + "-error");
      input.setAttribute("aria-invalid", key ? "true" : "false");
      err.textContent = key ? t(key) : "";
      err.setAttribute("data-err-key", key || "");
      return !key;
    }
    function validateName() { return setError(nameInput, nameInput.value.trim().length < 2 ? "form.err.name" : null); }
    function validateEmail() {
      var v = emailInput.value.trim();
      return setError(emailInput, !v ? "form.err.emailEmpty" : !EMAIL_RE.test(v) ? "form.err.email" : null);
    }
    function validateMessage() { return setError(msgInput, msgInput.value.trim().length < 10 ? "form.err.message" : null); }
    function updateCounter() { counter.textContent = t("form.counter", { n: msgInput.value.length, max: MAX_LEN }); }

    nameInput.addEventListener("blur", validateName);
    emailInput.addEventListener("blur", validateEmail);
    msgInput.addEventListener("blur", validateMessage);
    msgInput.addEventListener("input", updateCounter);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = [validateName(), validateEmail(), validateMessage()].every(Boolean);
      if (!ok) {
        success.hidden = true;
        form.querySelector('[aria-invalid="true"]').focus();
        return;
      }
      var senderName = nameInput.value.trim();
      var senderEmail = emailInput.value.trim();
      var senderMsg = msgInput.value.trim();
      var toEmail = CONFIG.CONTACT_EMAIL || "jonydeps3@gmail.com";

      success.textContent = t("form.success", { name: senderName });
      success.setAttribute("data-name", senderName);
      success.hidden = false;

      var subject = encodeURIComponent("FitLife — сообщение от " + senderName);
      var body = encodeURIComponent("Имя: " + senderName + "\nE-mail: " + senderEmail + "\n\n" + senderMsg);
      window.location.href = "mailto:" + toEmail + "?subject=" + subject + "&body=" + body;

      form.reset();
      updateCounter();
    });

    form.addEventListener("reset", function () {
      [nameInput, emailInput, msgInput].forEach(function (i) { setError(i, null); });
    });

    document.addEventListener("langchange", function () {
      updateCounter();
      form.querySelectorAll(".field__error").forEach(function (el) {
        var key = el.getAttribute("data-err-key");
        if (key) el.textContent = t(key);
      });
      if (!success.hidden) success.textContent = t("form.success", { name: success.getAttribute("data-name") || "" });
    });
    updateCounter();
  }

  /* 2. QR-код */
  var qrBox = document.getElementById("qr-code");
  if (qrBox) {
    var url = CONFIG.SITE_URL || location.href;
    document.getElementById("qr-url").textContent = url;
    document.getElementById("qr-link").href = url;

    if (typeof window.QRCode === "function") {
      qrBox.innerHTML = "";
      new window.QRCode(qrBox, {
        text: url, width: 160, height: 160,
        colorDark: "#0f2e29", colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.M
      });
      qrBox.setAttribute("aria-label", t("qr.aria", { url: url }));
    } else {
      qrBox.setAttribute("data-i18n", "qr.fail");
      qrBox.textContent = t("qr.fail");
    }

    document.getElementById("qr-download").addEventListener("click", function () {
      var canvas = qrBox.querySelector("canvas");
      if (!canvas) return;
      var a = document.createElement("a");
      a.href = canvas.toDataURL("image/png"); a.download = "fitlife-qr.png";
      document.body.appendChild(a); a.click(); a.remove();
    });

    var copyStatus = document.getElementById("qr-status");
    document.getElementById("qr-copy").addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () { copyStatus.textContent = t("qr.copied"); },
          function () { copyStatus.textContent = t("qr.copyFail"); }
        );
      } else { copyStatus.textContent = t("qr.copyFail"); }
    });
  }

  /* 3. Google Maps */
  var mapBox = document.getElementById("map-embed");
  if (mapBox) {
    var QUERIES = { almaty: "спортивный комплекс Алматы", astana: "спортивный комплекс Астана" };
    var city = "almaty";
    var LANG_CODES = { kz: "kk", ru: "ru", en: "en" };

    function renderMap() {
      var src = "https://maps.google.com/maps?q=" + encodeURIComponent(QUERIES[city]) +
        "&z=12&hl=" + (LANG_CODES[lang()] || "ru") + "&output=embed";
      var iframe = mapBox.querySelector("iframe");
      if (!iframe) {
        iframe = document.createElement("iframe");
        iframe.loading = "lazy"; iframe.referrerPolicy = "no-referrer-when-downgrade";
        mapBox.innerHTML = ""; mapBox.appendChild(iframe);
      }
      iframe.title = t("map.title");
      iframe.src = src;
      document.querySelectorAll("[data-city]").forEach(function (btn) {
        var active = btn.getAttribute("data-city") === city;
        btn.className = "btn btn--sm " + (active ? "btn--primary" : "btn--outline");
        btn.setAttribute("aria-pressed", String(active));
      });
      var link = document.getElementById("map-open");
      if (link) link.href = "https://www.google.com/maps/search/" + encodeURIComponent(QUERIES[city]);
    }

    document.querySelectorAll("[data-city]").forEach(function (btn) {
      btn.addEventListener("click", function () { city = btn.getAttribute("data-city"); renderMap(); });
    });
    document.addEventListener("langchange", renderMap);
    renderMap();
  }
})();
