/* =====================================================================
   portfolio.js — отрисовка портфолио авторов из js/config.js → AUTHORS
   ===================================================================== */

(function () {
  "use strict";

  var container = document.getElementById("authors-grid");
  if (!container) return;

  function t(key) { return window.I18N ? window.I18N.t(key) : key; }
  function lang() { return window.I18N ? window.I18N.lang() : "ru"; }
  function pick(obj, code) { return obj ? (obj[code] || obj.ru || "") : ""; }

  function createListSection(headingKey, items) {
    var wrap = document.createElement("div");
    var h4 = document.createElement("h4"); h4.textContent = t(headingKey);
    wrap.appendChild(h4);
    var ul = document.createElement("ul");
    (items || []).forEach(function (item) {
      var li = document.createElement("li"); li.textContent = item; ul.appendChild(li);
    });
    wrap.appendChild(ul);
    return wrap;
  }

  function renderAuthors() {
    var code = lang();
    var authors = (window.FITLIFE_CONFIG && window.FITLIFE_CONFIG.AUTHORS) || [];
    container.innerHTML = "";
    authors.forEach(function (author) {
      var card = document.createElement("article"); card.className = "card profile";
      var top = document.createElement("div"); top.className = "profile__top";
      var avatar = document.createElement("div"); avatar.className = "profile__avatar";
      avatar.setAttribute("aria-hidden", "true"); avatar.textContent = author.initials || "FL";

      var meta = document.createElement("div");
      var h3 = document.createElement("h3"); h3.textContent = pick(author.name, code);
      var role = document.createElement("div"); role.className = "profile__role"; role.textContent = pick(author.role, code);
      meta.appendChild(h3); meta.appendChild(role);
      top.appendChild(avatar); top.appendChild(meta); card.appendChild(top);

      var eduWrap = document.createElement("div");
      var eduH4 = document.createElement("h4"); eduH4.textContent = t("port.h.edu");
      var eduP = document.createElement("p"); eduP.style.marginBottom = "0"; eduP.textContent = pick(author.education, code);
      eduWrap.appendChild(eduH4); eduWrap.appendChild(eduP); card.appendChild(eduWrap);

      if (author.bio) {
        var bioWrap = document.createElement("div");
        var bioH4 = document.createElement("h4"); bioH4.textContent = t("port.h.bio");
        var bioP = document.createElement("p");
        bioP.style.marginBottom = "0";
        bioP.style.whiteSpace = "pre-line";
        bioP.textContent = pick(author.bio, code);
        bioWrap.appendChild(bioH4); bioWrap.appendChild(bioP); card.appendChild(bioWrap);
      }

      var skillsWrap = document.createElement("div");
      var skillsH4 = document.createElement("h4"); skillsH4.textContent = t("port.h.skills");
      skillsWrap.appendChild(skillsH4);
      var skillsList = document.createElement("div"); skillsList.className = "skills";
      (author.skills || []).forEach(function (sk) {
        var item = document.createElement("div");
        var head = document.createElement("div"); head.className = "skill__head";
        var sName = document.createElement("span"); sName.textContent = sk.label;
        var sPct = document.createElement("span"); sPct.className = "muted"; sPct.textContent = sk.level + "%";
        head.appendChild(sName); head.appendChild(sPct);
        var bar = document.createElement("div"); bar.className = "skill__bar";
        bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", sk.label);
        bar.setAttribute("aria-valuenow", String(sk.level)); bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100");
        var fill = document.createElement("span"); fill.style.width = sk.level + "%";
        bar.appendChild(fill); item.appendChild(head); item.appendChild(bar); skillsList.appendChild(item);
      });
      skillsWrap.appendChild(skillsList); card.appendChild(skillsWrap);

      card.appendChild(createListSection("port.h.contrib", pick(author.contribution, code)));
      card.appendChild(createListSection("port.h.ach", pick(author.achievements, code)));
      container.appendChild(card);
    });
  }

  document.addEventListener("langchange", renderAuthors);
  renderAuthors();
})();
