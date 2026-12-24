/* =====================================================================
   agent.js — AI-агент анализа недельной активности (assistant.html)
   ===================================================================== */

(function () {
  "use strict";

  var form = document.getElementById("agent-form");
  if (!form) return;

  function t(key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; }
  function locale() { return window.I18N ? window.I18N.locale() : "ru-RU"; }
  var store = window.FitStore;
  var STORAGE_KEY = "fitlife-agent";

  var METRICS = {
    steps:   { min: 0, max: 60000, step: 1,   goal: 8000, unit: "agent.u.steps" },
    minutes: { min: 0, max: 600,   step: 1,   goal: 30,   unit: "agent.u.min" },
    sleep:   { min: 0, max: 24,    step: 0.5, goal: 7,    unit: "agent.u.h" },
    water:   { min: 0, max: 10,    step: 0.1, goal: 1.5,  unit: "agent.u.l" }
  };
  var KEYS = Object.keys(METRICS);
  var DAYS = 7;

  var SAMPLE = {
    steps:   [6500, 9200, 4100, 10300, 7800, 12000, 3500],
    minutes: [20, 45, 0, 30, 25, 60, 10],
    sleep:   [6.5, 7, 6, 7.5, 6, 8, 9],
    water:   [1.2, 1.8, 1, 2, 1.5, 2.2, 1.1]
  };

  var tbody = document.getElementById("agent-body");
  var output = document.getElementById("agent-output");
  var errorBox = document.getElementById("agent-error");
  var canvas = document.getElementById("agent-chart");
  var metricSelect = document.getElementById("chart-metric");
  var lastAnalysis = null;

  function buildInputs() {
    tbody.innerHTML = "";
    for (var d = 0; d < DAYS; d++) {
      var tr = document.createElement("tr");
      var th = document.createElement("th");
      th.scope = "row"; th.setAttribute("data-i18n", "agent.d" + d); th.textContent = t("agent.d" + d);
      tr.appendChild(th);
      KEYS.forEach(function (key) {
        var m = METRICS[key];
        var td = document.createElement("td");
        var input = document.createElement("input");
        input.type = "number"; input.className = "input"; input.name = key + "-" + d;
        input.min = m.min; input.max = m.max; input.step = m.step;
        input.inputMode = m.step < 1 ? "decimal" : "numeric"; input.required = true;
        input.setAttribute("data-metric", key); input.setAttribute("data-day", d);
        input.setAttribute("aria-label", t("agent.d" + d) + " — " + t("agent.m." + key));
        td.appendChild(input); tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
  }

  function getInput(key, d) { return form.querySelector('input[name="' + key + "-" + d + '"]'); }
  function fill(data) {
    KEYS.forEach(function (key) {
      for (var d = 0; d < DAYS; d++) {
        var v = data && data[key] ? data[key][d] : "";
        getInput(key, d).value = (v === undefined || v === null) ? "" : v;
        getInput(key, d).removeAttribute("aria-invalid");
      }
    });
  }

  function randomData() {
    function rnd(min, max, step) { return Math.round((min + Math.random() * (max - min)) / step) * step; }
    var data = { steps: [], minutes: [], sleep: [], water: [] };
    for (var d = 0; d < DAYS; d++) {
      data.steps.push(rnd(2000, 14000, 100));
      data.minutes.push(rnd(0, 70, 5));
      data.sleep.push(rnd(5, 9.5, 0.5));
      data.water.push(Math.round(rnd(0.8, 2.6, 0.1) * 10) / 10);
    }
    return data;
  }

  function readData() {
    var data = {}, ok = true;
    KEYS.forEach(function (key) {
      data[key] = [];
      var m = METRICS[key];
      for (var d = 0; d < DAYS; d++) {
        var input = getInput(key, d);
        var v = parseFloat(String(input.value).replace(",", "."));
        var valid = !isNaN(v) && v >= m.min && v <= m.max;
        input.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid) ok = false;
        data[key].push(valid ? v : 0);
      }
    });
    return ok ? data : null;
  }

  function avg(arr) { return arr.reduce(function (s, v) { return s + v; }, 0) / arr.length; }
  function round(v, digits) { var p = Math.pow(10, digits); return Math.round(v * p) / p; }
  function dayScore(data, d) {
    var score = 0;
    KEYS.forEach(function (key) { score += Math.min(data[key][d] / METRICS[key].goal, 1); });
    return Math.round(score / KEYS.length * 100);
  }

  function analyze(data) {
    var scores = [];
    for (var d = 0; d < DAYS; d++) scores.push(dayScore(data, d));
    return {
      data: data, scores: scores,
      best: scores.indexOf(Math.max.apply(null, scores)),
      worst: scores.indexOf(Math.min.apply(null, scores)),
      avg: {
        steps: Math.round(avg(data.steps)), minutes: round(avg(data.minutes), 1),
        sleep: round(avg(data.sleep), 1), water: round(avg(data.water), 1)
      },
      totalMinutes: data.minutes.reduce(function (s, v) { return s + v; }, 0),
      activeDays: data.minutes.filter(function (v) { return v >= 30; }).length,
      stepsMin: Math.min.apply(null, data.steps), stepsMax: Math.max.apply(null, data.steps)
    };
  }

  function buildRecommendations(a) {
    var recs = [], n = function (v) { return v.toLocaleString(locale()); };
    if (a.totalMinutes < 150) recs.push(["agent.rec.minLow", { total: n(a.totalMinutes), left: n(150 - a.totalMinutes) }]);
    else recs.push(["agent.rec.minOk", { total: n(a.totalMinutes) }]);
    recs.push(["agent.rec.strength", {}]);
    if (a.avg.steps < METRICS.steps.goal) recs.push(["agent.rec.stepsLow", { avg: n(a.avg.steps) }]);
    else recs.push(["agent.rec.stepsOk", { avg: n(a.avg.steps) }]);
    if (a.stepsMin > 0 && a.stepsMax / a.stepsMin >= 2) recs.push(["agent.rec.uneven", { min: n(a.stepsMin), max: n(a.stepsMax) }]);
    if (a.avg.sleep < METRICS.sleep.goal) recs.push(["agent.rec.sleepLow", { avg: n(a.avg.sleep) }]);
    else recs.push(["agent.rec.sleepOk", { avg: n(a.avg.sleep) }]);
    if (a.avg.water < METRICS.water.goal) recs.push(["agent.rec.waterLow", { avg: n(a.avg.water) }]);
    else recs.push(["agent.rec.waterOk", { avg: n(a.avg.water) }]);
    recs.push(["agent.rec.worst", { day: t("agent.dl" + a.worst) }]);
    return recs;
  }

  function renderResults(a) {
    var n = function (v) { return v.toLocaleString(locale()); };
    var kpis = [
      ["agent.kpi.steps", n(a.avg.steps)],
      ["agent.kpi.minutes", n(a.avg.minutes) + " " + t("agent.u.min")],
      ["agent.kpi.total", n(a.totalMinutes) + " " + t("agent.u.min")],
      ["agent.kpi.active", a.activeDays + " / 7"],
      ["agent.kpi.sleep", n(a.avg.sleep) + " " + t("agent.u.h")],
      ["agent.kpi.water", n(a.avg.water) + " " + t("agent.u.l")]
    ];
    var kpiBox = document.getElementById("agent-kpis");
    kpiBox.innerHTML = "";
    kpis.forEach(function (k) {
      var div = document.createElement("div"); div.className = "kpi";
      var span = document.createElement("span"); span.textContent = t(k[0]);
      var b = document.createElement("b"); b.textContent = k[1];
      div.appendChild(span); div.appendChild(b); kpiBox.appendChild(div);
    });

    document.getElementById("agent-best").textContent = t("agent.best", { day: t("agent.dl" + a.best), score: a.scores[a.best] });
    document.getElementById("agent-worst").textContent = t("agent.worst", { day: t("agent.dl" + a.worst), score: a.scores[a.worst] });

    var list = document.getElementById("agent-recs");
    list.innerHTML = "";
    buildRecommendations(a).forEach(function (r) {
      var li = document.createElement("li"); li.textContent = t(r[0], r[1]); list.appendChild(li);
    });
    drawChart();
  }

  function runSteps(done) {
    var log = document.getElementById("agent-log");
    log.innerHTML = "";
    var items = ["agent.log1", "agent.log2", "agent.log3", "agent.log4"].map(function (key) {
      var li = document.createElement("li"); li.className = "wait"; li.textContent = t(key); log.appendChild(li); return li;
    });
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var i = 0;
    (function next() {
      if (i < items.length) { items[i].className = "done"; i++; setTimeout(next, reduce ? 0 : 300); }
      else done();
    })();
  }

  function drawChart() {
    if (!lastAnalysis || !canvas.getContext) return;
    var key = metricSelect.value, values = lastAnalysis.data[key], goal = METRICS[key].goal;
    var css = getComputedStyle(document.documentElement);
    var color = {
      bar: css.getPropertyValue("--primary").trim(),
      best: css.getPropertyValue("--accent").trim(),
      worst: css.getPropertyValue("--danger").trim(),
      text: css.getPropertyValue("--muted").trim(),
      grid: css.getPropertyValue("--border").trim()
    };
    var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var pad = { top: 20, right: 12, bottom: 32, left: 48 };
    var chartW = w - pad.left - pad.right, chartH = h - pad.top - pad.bottom;
    var maxVal = Math.max(goal, Math.max.apply(null, values)) * 1.15 || 1;

    ctx.font = "12px Inter, system-ui, sans-serif";
    ctx.fillStyle = color.text; ctx.strokeStyle = color.grid; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (var g = 0; g <= 4; g++) {
      var gv = maxVal / 4 * g, gy = pad.top + chartH - (gv / maxVal) * chartH;
      ctx.beginPath(); ctx.moveTo(pad.left, gy); ctx.lineTo(w - pad.right, gy); ctx.stroke();
      ctx.fillText(gv >= 1000 ? Math.round(gv / 100) / 10 + "k" : String(round(gv, 1)), pad.left - 6, gy);
    }

    var slot = chartW / DAYS, barW = Math.min(44, slot * 0.6);
    ctx.textAlign = "center";
    values.forEach(function (v, d) {
      var x = pad.left + slot * d + (slot - barW) / 2, bh = (v / maxVal) * chartH, y = pad.top + chartH - bh;
      ctx.fillStyle = d === lastAnalysis.best ? color.best : d === lastAnalysis.worst ? color.worst : color.bar;
      ctx.fillRect(x, y, barW, bh);
      ctx.fillStyle = color.text; ctx.textBaseline = "top";
      ctx.fillText(t("agent.d" + d), x + barW / 2, pad.top + chartH + 8);
    });

    var goalY = pad.top + chartH - (goal / maxVal) * chartH;
    ctx.setLineDash([6, 5]); ctx.strokeStyle = color.text;
    ctx.beginPath(); ctx.moveTo(pad.left, goalY); ctx.lineTo(w - pad.right, goalY); ctx.stroke();
    ctx.setLineDash([]); ctx.textAlign = "left"; ctx.textBaseline = "bottom";
    ctx.fillText(t("agent.goal") + ": " + goal.toLocaleString(locale()) + " " + t(METRICS[key].unit), pad.left + 4, goalY - 3);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = readData();
    if (!data) {
      errorBox.hidden = false;
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    errorBox.hidden = true;
    if (store) store.set(STORAGE_KEY, data);
    output.hidden = false;
    document.getElementById("agent-results").hidden = true;
    runSteps(function () {
      lastAnalysis = analyze(data);
      document.getElementById("agent-results").hidden = false;
      renderResults(lastAnalysis);
    });
  });

  document.getElementById("agent-sample").addEventListener("click", function () { fill(SAMPLE); errorBox.hidden = true; });
  document.getElementById("agent-random").addEventListener("click", function () { fill(randomData()); errorBox.hidden = true; });
  document.getElementById("agent-clear").addEventListener("click", function () {
    fill(null); output.hidden = true; lastAnalysis = null;
    if (store) store.remove(STORAGE_KEY);
  });
  metricSelect.addEventListener("change", drawChart);

  var resizeTimer;
  window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawChart, 150); });
  document.addEventListener("themechange", drawChart);
  document.addEventListener("langchange", function () {
    form.querySelectorAll("input[data-metric]").forEach(function (input) {
      input.setAttribute("aria-label", t("agent.d" + input.getAttribute("data-day")) + " — " + t("agent.m." + input.getAttribute("data-metric")));
    });
    if (lastAnalysis) renderResults(lastAnalysis);
  });

  buildInputs();
  var saved = store ? store.get(STORAGE_KEY, null) : null;
  fill(saved && saved.steps ? saved : SAMPLE);
})();
