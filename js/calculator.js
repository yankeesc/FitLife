/* =====================================================================
   calculator.js — калькулятор ИМТ и суточной нормы калорий (tracker.html)
   ===================================================================== */

(function () {
  "use strict";

  var form = document.getElementById("bmi-form");
  if (!form) return;

  function t(key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; }

  var fields = {
    height: document.getElementById("calc-height"),
    weight: document.getElementById("calc-weight"),
    age: document.getElementById("calc-age"),
    activity: document.getElementById("calc-activity")
  };
  var resultBox = document.getElementById("bmi-result");
  var emptyBox = document.getElementById("bmi-empty");
  var lastResult = null;

  var LIMITS = {
    height: { min: 100, max: 250, err: "calc.err.height" },
    weight: { min: 30, max: 300, err: "calc.err.weight" },
    age: { min: 18, max: 100, err: "calc.err.age" }
  };

  function setError(name, key) {
    var input = fields[name] || form.querySelector('[name="' + name + '"]');
    var errorEl = document.getElementById("calc-" + name + "-error");
    if (input && input.setAttribute) input.setAttribute("aria-invalid", key ? "true" : "false");
    if (errorEl) {
      errorEl.textContent = key ? t(key) : "";
      errorEl.setAttribute("data-err-key", key || "");
    }
  }

  function validate() {
    var ok = true, data = {};
    Object.keys(LIMITS).forEach(function (name) {
      var value = parseFloat(String(fields[name].value).replace(",", "."));
      var lim = LIMITS[name];
      if (isNaN(value) || value < lim.min || value > lim.max) {
        setError(name, lim.err);
        ok = false;
      } else {
        setError(name, null);
        data[name] = value;
      }
    });
    var sex = form.querySelector('input[name="sex"]:checked');
    if (!sex) { setError("sex", "calc.err.sex"); ok = false; } else { setError("sex", null); data.sex = sex.value; }
    data.activity = parseFloat(fields.activity.value);
    return ok ? data : null;
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) return "calc.cat.under";
    if (bmi < 25) return "calc.cat.normal";
    if (bmi < 30) return "calc.cat.over";
    return "calc.cat.obese";
  }

  function calculate(d) {
    var heightM = d.height / 100;
    var bmi = d.weight / (heightM * heightM);
    var bmr = 10 * d.weight + 6.25 * d.height - 5 * d.age + (d.sex === "male" ? 5 : -161);
    var tdee = bmr * d.activity;
    return {
      bmi: Math.round(bmi * 10) / 10,
      category: bmiCategory(bmi),
      bmr: Math.round(bmr / 10) * 10,
      tdee: Math.round(tdee / 10) * 10
    };
  }

  function render(r) {
    var locale = window.I18N ? window.I18N.locale() : "ru-RU";
    document.getElementById("bmi-value").textContent = r.bmi.toLocaleString(locale);
    document.getElementById("bmi-category").textContent = t(r.category);
    document.getElementById("bmr-value").textContent = r.bmr.toLocaleString(locale) + " " + t("calc.kcal");
    document.getElementById("tdee-value").textContent = r.tdee.toLocaleString(locale) + " " + t("calc.kcal");
    var percent = Math.min(100, Math.max(0, (r.bmi - 10) / 30 * 100));
    document.getElementById("bmi-marker").style.left = percent + "%";
    resultBox.hidden = false;
    emptyBox.hidden = true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = validate();
    if (!data) {
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    lastResult = calculate(data);
    render(lastResult);
  });

  form.addEventListener("reset", function () {
    Object.keys(LIMITS).concat("sex").forEach(function (n) { setError(n, null); });
    lastResult = null;
    resultBox.hidden = true;
    emptyBox.hidden = false;
  });

  document.addEventListener("langchange", function () {
    if (lastResult) render(lastResult);
    form.querySelectorAll(".field__error").forEach(function (el) {
      var key = el.getAttribute("data-err-key");
      if (key) el.textContent = t(key);
    });
  });
})();
