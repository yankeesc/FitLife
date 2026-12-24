/* =====================================================================
   main.js — общий скрипт для всех страниц FitLife
   ===================================================================== */

(function () {
  "use strict";

  var CONFIG = window.FITLIFE_CONFIG || {};
  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
  function t(key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; }

  window.FitStore = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove: function (key) {
      try { localStorage.removeItem(key); } catch (e) {}
    }
  };

  function initTheme() {
    var root = document.documentElement;
    var btn = $(".theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("fitlife-theme", next); } catch (e) {}
      document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function (e) {
        var saved = null;
        try { saved = localStorage.getItem("fitlife-theme"); } catch (err) {}
        if (!saved) {
          root.setAttribute("data-theme", e.matches ? "dark" : "light");
          document.dispatchEvent(new CustomEvent("themechange"));
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
    }
  }

  function initBurger() {
    var burger = $(".burger");
    var nav = $("#site-nav");
    if (!burger || !nav) return;
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
    }
    burger.addEventListener("click", function () { setOpen(burger.getAttribute("aria-expanded") !== "true"); });
    $$(".nav__link", nav).forEach(function (link) { link.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); burger.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 980) setOpen(false); });
  }

  function initActiveNav() {
    var file = location.pathname.split("/").pop() || "index.html";
    if (file.indexOf(".") === -1) file = "index.html";
    $$(".nav__link").forEach(function (link) {
      if (link.getAttribute("href") === file) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function initToTop() {
    var btn = $(".to-top");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      btn.classList.toggle("is-visible", window.scrollY > 500);
    }, { passive: true });
    btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  function initReveal() {
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initConfigLinks() {
    var map = {
      email: CONFIG.CONTACT_EMAIL ? "mailto:" + CONFIG.CONTACT_EMAIL : null,
      telegram: CONFIG.TELEGRAM_URL,
      sites: CONFIG.GOOGLE_SITES_URL
    };
    $$("[data-config-href]").forEach(function (el) {
      var value = map[el.getAttribute("data-config-href")];
      if (value) el.setAttribute("href", value);
    });
    var texts = { email: CONFIG.CONTACT_EMAIL, telegramName: CONFIG.TELEGRAM_NAME };
    $$("[data-config-text]").forEach(function (el) {
      var value = texts[el.getAttribute("data-config-text")];
      if (value) el.textContent = value;
    });
  }

  /* Встраивание Google-сервисов: если ссылка указана в config.js — показываем iframe,
     если ссылка пустая — аккуратно скрываем пустой контейнер без технических заглушек */
  function initEmbeds() {
    var embeds = (CONFIG.EMBEDS || {});
    $$(".embed[data-embed]").forEach(function (box) {
      var key = box.getAttribute("data-embed");
      if (key === "map") return;
      var url = embeds[key];
      box.innerHTML = "";
      if (url) {
        box.hidden = false;
        var iframe = document.createElement("iframe");
        iframe.src = url;
        iframe.loading = "lazy";
        iframe.title = t(box.getAttribute("data-embed-title") || "");
        iframe.setAttribute("allowfullscreen", "");
        box.appendChild(iframe);
      } else {
        box.hidden = true;
        var wrap = box.closest("[data-embed-wrap]");
        if (wrap) wrap.hidden = true;
      }
    });
    $$("[data-embed-section]").forEach(function (sec) {
      var anyVisible = $$(".embed[data-embed]", sec).some(function (b) { return !b.hidden; });
      sec.hidden = !anyVisible;
    });
  }

  function initLightbox() {
    var buttons = $$(".gallery__btn");
    var dialog = $("#lightbox");
    if (!buttons.length || !dialog || typeof dialog.showModal !== "function") return;
    var img = $(".lightbox__img", dialog);
    var caption = $(".lightbox__caption", dialog);
    var current = 0;

    function show(index) {
      current = (index + buttons.length) % buttons.length;
      var btn = buttons[current];
      var thumb = $("img", btn);
      var figcaption = btn.parentElement.querySelector("figcaption");
      img.src = btn.getAttribute("data-full") || thumb.src;
      img.alt = thumb.alt;
      caption.textContent = figcaption ? figcaption.textContent : "";
    }

    buttons.forEach(function (btn, i) { btn.addEventListener("click", function () { show(i); dialog.showModal(); }); });
    $(".lightbox__close", dialog).addEventListener("click", function () { dialog.close(); });
    $(".lightbox__nav--prev", dialog).addEventListener("click", function () { show(current - 1); });
    $(".lightbox__nav--next", dialog).addEventListener("click", function () { show(current + 1); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }

  function initMediaFallbacks() {
    $$("video[data-fallback], audio[data-fallback]").forEach(function (media) {
      var sources = $$("source", media);
      var note = document.getElementById(media.getAttribute("data-fallback"));
      if (!note || !sources.length) return;
      var failed = 0;
      sources.forEach(function (src) {
        src.addEventListener("error", function () {
          failed++;
          if (failed === sources.length) note.hidden = false;
        });
      });
    });
  }

  function initServiceWorker() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  initTheme();
  initBurger();
  initActiveNav();
  initToTop();
  initReveal();
  initConfigLinks();
  initEmbeds();
  initLightbox();
  initMediaFallbacks();
  initServiceWorker();

  document.addEventListener("langchange", function () {
    $$(".embed[data-embed-title] iframe").forEach(function (iframe) {
      iframe.title = t(iframe.parentElement.getAttribute("data-embed-title"));
    });
  });
})();
