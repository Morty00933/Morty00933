"use strict";

function evaluate(rows, threshold) {
  if (
    !Number.isFinite(threshold) ||
    threshold < 0 ||
    threshold > 1 ||
    !rows.length
  )
    throw Error("Проверь данные и порог.");
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  for (const { prob, actual } of rows) {
    if (
      !Number.isFinite(prob) ||
      prob < 0 ||
      prob > 1 ||
      ![0, 1].includes(actual)
    )
      throw Error("Ошибка в оценке клиента.");
    if (prob >= threshold) actual ? tp++ : fp++;
    else actual ? fn++ : tn++;
  }
  const ratio = (x, y) => (y ? x / y : null);
  return {
    tp,
    fp,
    fn,
    tn,
    count: tp + fp,
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    f1: ratio(2 * tp, 2 * tp + fp + fn),
  };
}

function economy({ tp, count }, cost, margin, retained) {
  if (
    ![cost, margin, retained].every((x) => Number.isSafeInteger(x) && x >= 0) ||
    cost > 100000 ||
    margin > 1000000 ||
    retained > 100
  )
    return null;
  const spend = count * cost,
    revenue = (tp * retained * margin) / 100;
  return { spend, revenue, net: revenue - spend };
}

function init(d) {
  const el = (id) => document.getElementById(id);
  const format = (x, n = 1) =>
    x.toLocaleString("ru-RU", { maximumFractionDigits: n });
  const pct = (x) => (x == null ? "—" : format(x * 100) + "%");
  const rub = (x) => format(x, 2) + " ₽";
  const names = {
    days_since_last_visit: "Дней с визита",
    purchases: "Покупки",
    total_spend: "Расходы, у. е.",
    active_days: "Дней активности",
    clicks: "Клики",
  };
  if (
    !Array.isArray(d.rows) ||
    !Array.isArray(d.features) ||
    !d.features.every((f) => Object.hasOwn(names, f)) ||
    !Number.isFinite(d.base) ||
    !Number.isFinite(d.auc) ||
    !Number.isFinite(d.threshold) ||
    !d.rows.every(
      (r) =>
        Number.isSafeInteger(r.id) &&
        r.features.length === d.features.length &&
        r.shap.length === d.features.length &&
        r.features.every(Number.isFinite) &&
        r.shap.every(Number.isFinite) &&
        Math.abs(
          r.prob -
            1 / (1 + Math.exp(-(d.base + r.shap.reduce((a, b) => a + b, 0))))
        ) < 1e-8
    )
  )
    throw Error("Неполный набор признаков.");
  const threshold = el("threshold");
  threshold.value = Math.round(d.threshold * 100);
  el("reset").textContent = "Вернуть " + pct(d.threshold);
  el("status").textContent =
    "LightGBM · " +
    d.rows.length +
    " клиентов в тесте · ROC AUC " +
    format(d.auc, 3) +
    " · Синтетические данные";
  el("method").textContent =
    "Обучение на " +
    d.train +
    " клиентах, выбор порога по F1 на других " +
    d.validation +
    ", оценка ещё на " +
    d.rows.length +
    ". Порог на валидации — " +
    pct(d.threshold) +
    ". После выбора модель не переобучалась. Версия LightGBM " +
    d.version +
    ", seed " +
    d.seed +
    ".";
  const rows = d.rows.slice().sort((a, b) => b.prob - a.prob);
  let result, offset, visible, cut;
  function explain(r) {
    const out = el("reason");
    if (!r) {
      out.textContent = "В этой группе нет клиентов.";
      return;
    }
    const features = r.shap
      .map((value, i) => ({
        value,
        name: names[d.features[i]],
        x: r.features[i],
      }))
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    const max = Math.max(...r.shap.map(Math.abs), 0.001);
    const total = r.shap.reduce((a, b) => a + b, 0);
    const signed = (x) => (x >= 0 ? "+" : "") + format(x, 3);
    out.innerHTML =
      "<p><strong>№ " +
      r.id +
      " · риск " +
      pct(r.prob) +
      "</strong> · " +
      (r.prob >= cut ? "Связаться" : "Вне списка") +
      "</p>" +
      features
        .map((f) => {
          const w = (Math.abs(f.value) * 49) / max;
          return (
            '<div class="contribution"><div class="line"><span>' +
            f.name +
            " · " +
            format(f.x) +
            '</span><strong class="' +
            (f.value > 0 ? "harmful" : "helpful") +
            '">' +
            signed(f.value) +
            "</strong></div>" +
            '<div class="track"><i style="width:' +
            w +
            "%;left:" +
            (f.value < 0 ? 50 - w : 50) +
            "%;background:" +
            (f.value > 0 ? "var(--amber)" : "var(--green)") +
            '"></i></div></div>'
          );
        })
        .join("") +
      "<p>База " +
      format(d.base, 3) +
      " · вклад " +
      signed(total) +
      " · сумма " +
      format(d.base + total, 3) +
      "</p>";
  }
  function page(start) {
    offset = start;
    el("clients").replaceChildren();
    for (const r of visible.slice(start, start + 8)) {
      const button = document.createElement("button");
      button.className = "account";
      button.innerHTML =
        "<span>№ " +
        r.id +
        "</span><strong>" +
        pct(r.prob) +
        "</strong><span>" +
        (r.actual ? "Ушёл" : "Остался") +
        "</span><span>" +
        (r.prob >= cut ? "Связаться" : "Вне списка") +
        "</span>";
      button.onclick = () => {
        for (const b of el("clients").children)
          b.setAttribute("aria-pressed", b === button);
        explain(r);
      };
      el("clients").append(button);
    }
    el("range").textContent = visible.length
      ? start +
        1 +
        "–" +
        Math.min(start + 8, visible.length) +
        " из " +
        visible.length
      : "Пусто";
    el("prev").disabled = !start;
    el("next").disabled = start + 8 >= visible.length;
    if (visible.length) el("clients").firstElementChild.click();
    else explain(null);
  }
  function money() {
    const r = economy(
      result,
      ...["cost", "margin", "retained"].map((k) => el(k).valueAsNumber)
    );
    el("amount").textContent = r ? "Эффект " + rub(r.net) : "Проверь параметры";
    el("amount").className = r && r.net < 0 ? "harmful" : "";
    el("math").textContent = r
      ? "Маржа " +
        rub(r.revenue) +
        " за вычетом " +
        rub(r.spend) +
        " на " +
        result.count +
        " контактов. Сценарий по " +
        result.tp +
        " верно найденным клиентам."
      : "Допустимы целые значения в границах полей.";
  }
  function update() {
    cut = threshold.valueAsNumber / 100;
    result = evaluate(rows, cut);
    const { count, precision, recall, f1, tp, fp, fn } = result;
    el("level").textContent = pct(cut);
    el("metrics").innerHTML = [
      ["Контакты", count],
      ["Precision", pct(precision)],
      ["Recall", pct(recall)],
      ["F1", pct(f1)],
    ]
      .map(
        ([title, value]) =>
          "<span>" + title + "<strong>" + value + "</strong></span>"
      )
      .join("");
    el("plot").innerHTML = [tp, fp, rows.length - count]
      .map((n) => '<i style="width:' + (100 * n) / rows.length + '%"></i>')
      .join("");
    el("decision").textContent =
      "Верно найдены " +
      tp +
      " из " +
      (tp + fn) +
      " ушедших. Ложных тревог — " +
      fp +
      ", пропусков — " +
      fn +
      ".";
    money();
    const mode = el("group").value;
    visible = rows.filter(
      (r) =>
        mode === "all" ||
        (mode === "chosen" && r.prob >= cut) ||
        (mode === "fp" && r.prob >= cut && !r.actual) ||
        (mode === "fn" && r.prob < cut && r.actual)
    );
    page(0);
  }
  el("reset").onclick = () => {
    threshold.value = Math.round(d.threshold * 100);
    update();
  };
  el("prev").onclick = () => page(offset - 8);
  el("next").onclick = () => page(offset + 8);
  for (const id of ["cost", "margin", "retained"]) el(id).oninput = money;
  threshold.oninput = el("group").onchange = update;
  update();
  el("lab").hidden = false;
}

if (typeof module !== "undefined") module.exports = { evaluate, economy };
else
  fetch("./customers.json")
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .then(init)
    .catch(() => {
      document.getElementById("status").textContent =
        "Не удалось загрузить расчёт. Проверь подключение и обнови страницу.";
    });
