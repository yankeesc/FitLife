/* =====================================================================
   table.js — динамическая таблица тренировок (tracker.html)
   Поиск, сортировка, фильтр, добавление/удаление, localStorage и CSV.
   ===================================================================== */

(function () {
  "use strict";

  var tbody = document.getElementById("workouts-body");
  if (!tbody) return;

  function t(key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; }
  var store = window.FitStore;
  var STORAGE_KEY = "fitlife-workouts";
  var TYPES = ["run", "walk", "strength", "yoga", "swim", "bike", "other"];

  var SAMPLE = [
    { id: 1, date: "2026-12-07", type: "run", minutes: 30, calories: 300 },
    { id: 2, date: "2026-12-08", type: "yoga", minutes: 45, calories: 150 },
    { id: 3, date: "2026-12-09", type: "strength", minutes: 40, calories: 220 },
    { id: 4, date: "2026-12-10", type: "walk", minutes: 60, calories: 240 },
    { id: 5, date: "2026-12-11", type: "swim", minutes: 35, calories: 280 },
    { id: 6, date: "2026-12-12", type: "bike", minutes: 50, calories: 350 },
    { id: 7, date: "2026-12-13", type: "walk", minutes: 25, calories: 100 },
    { id: 8, date: "2026-12-14", type: "run", minutes: 20, calories: 200 }
  ];

  var state = { rows: loadRows(), sortKey: "date", sortDir: "desc", query: "", filter: "all" };
  var els = {
    search: document.getElementById("table-search"),
    filter: document.getElementById("table-filter"),
    addForm: document.getElementById("add-form"),
    status: document.getElementById("table-status"),
    summary: document.getElementById("table-summary"),
    exportBtn: document.getElementById("export-csv"),
    resetBtn: document.getElementById("reset-table"),
    storageWarn: document.getElementById("storage-warning")
  };

  function loadRows() {
    var saved = store ? store.get(STORAGE_KEY, null) : null;
    return Array.isArray(saved) ? saved : SAMPLE.slice();
  }
  function saveRows() {
    var ok = store ? store.set(STORAGE_KEY, state.rows) : false;
    if (els.storageWarn) els.storageWarn.hidden = ok;
  }

  function typeLabel(code) { return t("type." + code); }
  function formatDate(iso) {
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    var locale = window.I18N ? window.I18N.locale() : "ru-RU";
    return d.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
  }
  function announce(key, vars) { if (els.status) els.status.textContent = t(key, vars); }

  function getVisibleRows() {
    var q = state.query.trim().toLowerCase();
    var rows = state.rows.filter(function (r) {
      if (state.filter !== "all" && r.type !== state.filter) return false;
      if (!q) return true;
      var haystack = [r.date, formatDate(r.date), typeLabel(r.type), r.minutes, r.calories].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
    var dir = state.sortDir === "asc" ? 1 : -1;
    rows.sort(function (a, b) {
      var A, B;
      switch (state.sortKey) {
        case "type": A = typeLabel(a.type); B = typeLabel(b.type); return A.localeCompare(B) * dir;
        case "minutes": A = a.minutes; B = b.minutes; break;
        case "calories": A = a.calories; B = b.calories; break;
        default: A = a.date; B = b.date;
      }
      return (A > B ? 1 : A < B ? -1 : 0) * dir;
    });
    return rows;
  }

  function addCell(tr, text, labelKey) {
    var td = document.createElement("td");
    td.textContent = text;
    td.setAttribute("data-label", t(labelKey));
    tr.appendChild(td);
  }

  function render() {
    var rows = getVisibleRows();
    tbody.innerHTML = "";
    if (!rows.length) {
      var tr = document.createElement("tr"); tr.className = "empty-row";
      var td = document.createElement("td"); td.colSpan = 5; td.textContent = t("table.empty");
      tr.appendChild(td); tbody.appendChild(tr);
    }
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      addCell(tr, formatDate(r.date), "table.col.date");
      addCell(tr, typeLabel(r.type), "table.col.type");
      addCell(tr, String(r.minutes), "table.col.minutes");
      addCell(tr, String(r.calories), "table.col.calories");

      var tdAction = document.createElement("td");
      tdAction.setAttribute("data-label", t("table.col.actions"));
      var del = document.createElement("button");
      del.type = "button"; del.className = "btn btn--danger btn--sm";
      del.textContent = t("table.delete");
      del.setAttribute("aria-label", t("table.deleteAria", { date: formatDate(r.date), type: typeLabel(r.type) }));
      del.addEventListener("click", function () { removeRow(r.id); });
      tdAction.appendChild(del); tr.appendChild(tdAction);
      tbody.appendChild(tr);
    });

    document.querySelectorAll(".workouts-table th[data-sort]").forEach(function (th) {
      var key = th.getAttribute("data-sort");
      th.setAttribute("aria-sort", key === state.sortKey ? (state.sortDir === "asc" ? "ascending" : "descending") : "none");
    });

    var minutes = rows.reduce(function (s, r) { return s + r.minutes; }, 0);
    var calories = rows.reduce(function (s, r) { return s + r.calories; }, 0);
    els.summary.innerHTML = "";
    [
      t("table.shown", { shown: rows.length, total: state.rows.length }),
      t("table.sumMinutes", { n: minutes }),
      t("table.sumCalories", { n: calories })
    ].forEach(function (text) {
      var span = document.createElement("span"); span.textContent = text; els.summary.appendChild(span);
    });
  }

  function removeRow(id) {
    if (!window.confirm(t("table.deleteConfirm"))) return;
    state.rows = state.rows.filter(function (r) { return r.id !== id; });
    saveRows(); render(); announce("table.deleted");
  }

  function setFieldError(id, key) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + "-error");
    input.setAttribute("aria-invalid", key ? "true" : "false");
    if (err) { err.textContent = key ? t(key) : ""; err.setAttribute("data-err-key", key || ""); }
    return !key;
  }

  els.addForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var date = document.getElementById("add-date").value;
    var type = document.getElementById("add-type").value;
    var minutes = parseInt(document.getElementById("add-minutes").value, 10);
    var calories = parseInt(document.getElementById("add-calories").value, 10);

    var ok = true;
    ok = setFieldError("add-date", /^\d{4}-\d{2}-\d{2}$/.test(date) ? null : "table.err.date") && ok;
    ok = setFieldError("add-type", TYPES.indexOf(type) !== -1 ? null : "table.err.type") && ok;
    ok = setFieldError("add-minutes", minutes >= 1 && minutes <= 600 ? null : "table.err.minutes") && ok;
    ok = setFieldError("add-calories", calories >= 0 && calories <= 5000 ? null : "table.err.calories") && ok;
    if (!ok) return;

    state.rows.push({ id: Date.now(), date: date, type: type, minutes: minutes, calories: calories });
    saveRows(); render(); els.addForm.reset(); setDefaultDate(); announce("table.added");
  });

  els.search.addEventListener("input", function () { state.query = els.search.value; render(); });
  els.filter.addEventListener("change", function () { state.filter = els.filter.value; render(); });

  document.querySelectorAll(".workouts-table th[data-sort] .th-sort").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.parentElement.getAttribute("data-sort");
      if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      else { state.sortKey = key; state.sortDir = "asc"; }
      render();
    });
  });

  els.resetBtn.addEventListener("click", function () {
    if (!window.confirm(t("table.resetConfirm"))) return;
    state.rows = SAMPLE.slice(); saveRows(); render(); announce("table.resetDone");
  });

  els.exportBtn.addEventListener("click", function () {
    var rows = getVisibleRows();
    var header = ["table.col.date", "table.col.type", "table.col.minutes", "table.col.calories"].map(t);
    var lines = [header].concat(rows.map(function (r) {
      return [r.date, typeLabel(r.type), r.minutes, r.calories];
    })).map(function (cols) {
      return cols.map(function (v) {
        v = String(v);
        return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(";");
    });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = "fitlife-workouts.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    announce("table.exported", { n: rows.length });
  });

  function setDefaultDate() {
    var d = new Date();
    document.getElementById("add-date").value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  document.addEventListener("langchange", function () {
    render();
    els.addForm.querySelectorAll(".field__error").forEach(function (el) {
      var key = el.getAttribute("data-err-key");
      if (key) el.textContent = t(key);
    });
  });

  setDefaultDate(); saveRows(); render();
})();
