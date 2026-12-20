(() => {
  const $ = (id) => document.getElementById(id);
  const fields = $("config").elements;
  const labels = { priority: "По приоритету", short: "Короткие первыми", cost: "По затратам", manual: "Мой план" };
  const demo = [
    { code: "А", need: 580, opening: 30, size: 100, length: 1, priority: 2 },
    { code: "Б", need: 380, opening: 60, size: 120, length: 2, priority: 1 },
    { code: "В", need: 190, opening: 20, size: 90, length: 2, priority: 3 },
  ];
  const weekdays = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const date = (d) => factory.iso(model.start, d);
  const shortDate = (d) => date(d).slice(5).split("-").reverse().join(".");
  const fmt = (n) => n.toLocaleString("ru-RU");
  const ratio = (value, total) => (total ? Math.round((100 * value) / total) + "%" : "—");
  const configProperties = ["need", "opening", "size", "length", "priority", "kg"];
  const descriptive = ["Потребность", "Запас", "Партия", "Цикл", "Приоритет", "Кг на партию"];
  const modes = [...document.querySelectorAll("[data-mode]")];
  const move = $("move").elements,
    record = $("record").elements;
  let model, plans, mode, imported, facts, offset, fit, selected, pending, manualChanged, dirty;
  let previous;
  function remember() {
    previous = { manual: plans.manual, facts: { ...facts }, mode, manualChanged };
  }
  $("undo").onclick = () => {
    if (!previous || dirty) return;
    plans.manual = previous.manual;
    ({ facts, mode, manualChanged } = previous);
    previous = null;
    render();
  };
  function resetManual() {
    return !manualChanged || confirm("Заменить ручной план? Переносы и отметки факта будут сброшены.");
  }
  function markDirty() {
    dirty = true;
    $("notice").textContent = "Условия изменены. Ниже показан предыдущий расчёт. Нажми «Пересчитать».";
    $("download").disabled = true;
    $("undo").disabled = true;
    $("copy").disabled = true;
    closeEditor();
    $("factory").querySelectorAll("#timeline button, #orders button").forEach(button => button.disabled = true);
  }
  function numberInput(name, value, min, max, locked = false) {
    return (
      '<input type="number" aria-label="' +
      name +
      '" value="' +
      value +
      '" min="' +
      min +
      '" max="' +
      max +
      '" required ' +
      (locked ? "disabled" : "") +
      ">"
    );
  }
  function repairRow(room = 1, start = 1, length = 1) {
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML =
      "<label>Камера" +
      numberInput("Камера на ремонт", room, 1, 4) +
      "</label>" +
      "<label>День от начала" +
      numberInput("День от начала", start, 1, 120) +
      "</label>" +
      "<label>Длительность, дн." +
      numberInput("Длительность ремонта", length, 1, 120) +
      "</label>" +
      '<button type="button">Убрать</button>';
    row.querySelector("button").onclick = () => {
      row.remove();
      markDirty();
    };
    $("repairs").append(row);
  }
  function init(file = null) {
    imported = file;
    $("config").reset();
    fields.start.disabled = fields.days.disabled = !!file;
    if (file) {
      fields.start.value = file.start;
      fields.days.value = file.demand.length;
      fields.setup.value = 0;
    }
    $("products").replaceChildren();
    $("repairs").replaceChildren();
    if (!file) repairRow(2, 4, 1);
    $("rules").querySelector("p").textContent = file
      ? "Потребность, остаток и размер партии получены из файла. Цикл в днях и ремонты задаются здесь."
      : "Потребность задана на каждую полную неделю. Отгрузка в конце седьмого дня. Для продукта Б подходят камеры 1 и 2. Приоритет 1 — высший.";
    const rows = file
      ? [
          {
            code: "А",
            opening: file.opening,
            need: file.demand.reduce((a, b) => a + b),
            size: file.size || 1,
            length: 1,
            priority: 1,
          },
        ]
      : demo;
    for (const r of rows) {
      const row = $("products").insertRow();
      row.insertCell().textContent = r.code;
      configProperties.forEach((key, i) => {
        const cell = row.insertCell();
        cell.innerHTML = numberInput(
          descriptive[i] + " " + r.code,
          key === "kg" ? (file ? 1 : r.size / 2) : r[key],
          i < 2 ? 0 : 1,
          [file ? 120 * 99999999 : 99999999, 99999999, 9999999, 7, 3, 10000][i],
          !!file && i < 3,
        );
        if (file && key === "size" && !file.size) {
          cell.firstChild.hidden = true;
          cell.append("Нет выпуска");
        }
      });
    }
    compute();
  }
  function compute() {
    const days = fields.days.valueAsNumber;
    const products = Array.from($("products").rows, (row, i) => {
      const p = { code: demo[i].code, limited: i === 1 };
      row.querySelectorAll("input").forEach((el, k) => (p[configProperties[k]] = el.valueAsNumber));
      p.demand = imported?.demand ?? Array.from({ length: days }, (_, d) => ((d + 1) % 7 ? 0 : p.need));
      return p;
    });
    const repairs = Array.from($("repairs").children, (row) => {
      const [room, day, length] = Array.from(row.querySelectorAll("input"), (el) => el.valueAsNumber);
      return { room: room - 1, day: day - 1, length };
    });
    const next = factory.build({
      start: fields.start.value,
      days,
      products,
      repairs,
      rooms: fields.rooms.valueAsNumber,
      setup: fields.setup.valueAsNumber,
      limits: {
        crews: fields.crews.valueAsNumber,
        starts: fields.starts.valueAsNumber,
        material: fields.material.valueAsNumber,
      },
      rates: {
        cycle: fields.runRate.valueAsNumber,
        setup: fields.setupRate.valueAsNumber,
        lost: fields.lostRate.valueAsNumber,
      },
    });
    if (!resetManual()) return;
    model = next;
    const priority = factory.schedule(model);
    const short = factory.schedule(model, true);
    plans = { priority, short, cost: factory.economical(model, priority, short), manual: priority };
    mode = "priority";
    facts = {};
    manualChanged = dirty = fit = false;
    previous = null;
    offset = 0;
    $("notice").textContent = "";
    $("download").disabled = false;
    $("source").textContent =
      (imported
        ? "Forecaster CSV · 1 товар" +
          (!imported.size ? " · весь спрос покрыт запасом, размер партии неизвестен" : "")
        : "Учебный пример · 3 товара") +
      " · " +
      days +
      " дн. · " +
      model.rooms +
      " камеры · эвристический расчёт";
    render();
    $("timeline").parentElement.scrollLeft = 0;
  }
  function toggleRules() {
    $("rules").hidden = !$("rules").hidden;
    $("more").setAttribute("aria-expanded", !$("rules").hidden);
  }
  $("more").onclick = toggleRules;
  $("add-repair").onclick = () => {
    repairRow();
    markDirty();
  };
  $("config").oninput = markDirty;
  $("config").addEventListener(
    "invalid",
    (e) => {
      if ($("rules").contains(e.target) && $("rules").hidden) toggleRules();
    },
    true,
  );
  $("config").onsubmit = (e) => {
    e.preventDefault();
    try {
      compute();
    } catch (err) {
      $("notice").textContent = err.message + " Показан предыдущий расчёт.";
    }
  };
  function closeEditor() {
    selected = pending = null;
    $("editor").hidden = true;
    $("edit-error").textContent = "";
    $("timeline")
      .querySelectorAll("[aria-pressed=true]")
      .forEach((b) => b.setAttribute("aria-pressed", false));
  }
  function edit(job, order = job.order) {
    if (dirty) return;
    closeEditor();
    pending = order;
    selected = job;
    $("editor").hidden = false;
    $("selection").textContent =
      "Товар " +
      order.code +
      " · " +
      order.size +
      " уп. · цикл " +
      order.length +
      " дн. · срок " +
      shortDate(order.due - 1);
    if (order.length > order.due)
      $("edit-error").textContent =
        "Этот цикл длиннее срока до отгрузки. Уменьши длительность цикла или пересмотри потребность.";
    move.room.replaceChildren();
    for (let i = 0; i < model.rooms; i++)
      if (factory.allowed(order, i)) move.room.add(new Option(i + 1, i));
    move.room.value = job?.room ?? 0;
    move.date.min = model.start;
    move.date.max = date(Math.max(0, order.due - order.length));
    move.date.value = date(job?.start ?? Math.max(0, order.due - order.length));
    $("move-action").textContent = job ? "Перенести" : "Добавить";
    $("remove-job").hidden = $("record").hidden = !job;
    if (job) {
      const actual = mode === "manual" ? facts[job.id] : undefined;
      record.actual.max = order.size;
      record.actual.value = actual ?? order.size;
      $("clear-fact").hidden = actual === undefined;
      $("timeline")
        .querySelector('[data-id="' + job.id + '"]')
        ?.setAttribute("aria-pressed", true);
    }
    $("editor").scrollIntoView({ block: "nearest" });
  }
  $("close-edit").onclick = closeEditor;
  function update(job, target, order = job.order) {
    if (dirty) return;
    try {
      if (mode === "manual" && job && Object.hasOwn(facts, job.id))
        throw new Error("Сначала убери отметку факта по этой партии.");
      const next = factory.edit(model, plans[mode], job?.id, target && { ...target, order: order.id });
      if (mode !== "manual" && !resetManual()) return;
      remember();
      if (mode !== "manual") facts = {};
      manualChanged = true;
      plans.manual = next;
      mode = "manual";
      render();
    } catch (err) {
      if (!pending || pending !== order || selected !== job) edit(job, order);
      $("edit-error").textContent = err.message;
    }
  }
  $("move").onsubmit = (e) => {
    e.preventDefault();
    update(
      selected,
      {
        room: Number(move.room.value),
        start: (Date.parse(move.date.value) - Date.parse(model.start)) / 86400000,
      },
      pending,
    );
  };
  $("remove-job").onclick = () => update(selected, null);
  $("record").onsubmit = (e) => {
    e.preventDefault();
    if (dirty || (mode !== "manual" && !resetManual())) return;
    remember();
    if (mode !== "manual") {
      plans.manual = plans[mode];
      facts = {};
      mode = "manual";
    }
    facts[selected.id] = record.actual.valueAsNumber;
    manualChanged = true;
    render();
  };
  $("clear-fact").onclick = () => {
    if (dirty) return;
    remember();
    delete facts[selected.id];
    render();
  };
  $("copy").onclick = () => {
    if (dirty || !resetManual()) return;
    remember();
    plans.manual = plans[mode];
    mode = "manual";
    facts = {};
    manualChanged = false;
    render();
  };
  modes.forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.mode;
        render();
      }),
  );

  let drag;
  function timeline() {
    const area = $("timeline");
    area.replaceChildren();
    const length = fit ? model.days : Math.min(14, model.days);
    const end = offset + length;
    area.style.setProperty("--days", length);
    $("prev").disabled = offset === 0;
    $("next").disabled = end === model.days;
    $("fit").hidden = model.days <= 14;
    $("fit").textContent = fit ? "По две недели" : "Весь период";
    $("range").textContent = shortDate(offset) + " – " + shortDate(end - 1);
    function block(row, day, duration, cls, body, button = false) {
      const from = Math.max(day, offset),
        to = Math.min(day + duration, end);
      if (to <= from) return;
      const el = document.createElement(button ? "button" : "div");
      el.className = cls;
      el.innerHTML = body;
      el.style.gridColumn = from - offset + 2 + " / span " + (to - from);
      el.style.gridRow = row;
      area.append(el);
      return el;
    }
    const label = (row, value) => {
      const el = document.createElement("div");
      el.className = "room";
      el.innerHTML = value;
      el.style.gridColumn = 1;
      el.style.gridRow = row;
      area.append(el);
    };
    label(1, "Камера");
    const jobs = plans[mode];
    for (let d = offset; d < end; d++) {
      const w = new Date(date(d)).getUTCDay(),
        weekend = w === 0 || w === 6 ? " weekend" : "";
      block(1, d, 1, "day" + weekend, weekdays[w] + "<b>" + shortDate(d) + "</b>");
      for (let r = 0; r < model.rooms; r++) {
        const cell = block(r + 2, d, 1, "cell" + weekend, "");
        cell.ondragover = (e) => {
          if (drag) {
            e.preventDefault();
            cell.classList.add("target");
          }
        };
        cell.ondragleave = () => cell.classList.remove("target");
        cell.ondrop = (e) => {
          e.preventDefault();
          cell.classList.remove("target");
          if (drag) update(drag, { room: r, start: d });
          drag = null;
        };
      }
    }
    model.blocked.forEach((closed, r) => {
      const used = jobs
        .filter((j) => j.room === r)
        .reduce((sum, j) => sum + j.order.length + j.setup, 0);
      label(
        r + 2,
        "№ " + (r + 1) + "<small>" + ratio(used, model.days - closed.size) + " за план</small>",
      );
    });
    for (const x of model.repairs) block(x.room + 2, x.day, x.length, "repair", "Ремонт");
    for (const j of jobs) {
      const o = j.order,
        done = mode === "manual" && Object.hasOwn(facts, j.id);
      if (j.setup) block(j.room + 2, j.start - j.setup, j.setup, "change", "Наладка");
      const b = block(
        j.room + 2,
        j.start,
        o.length,
        "job" + o.index,
        (j.start < offset ? "← " : "") +
          o.code +
          (j.end > end ? " →" : "") +
          "<small>" +
          (done ? facts[j.id] + "/" : "") +
          o.size +
          "</small>",
        true,
      );
      if (!b) continue;
      b.disabled = dirty;
      b.dataset.id = j.id;
      b.title =
        "Камера " +
        (j.room + 1) +
        " · " +
        o.code +
        " · " +
        shortDate(j.start) +
        "–" +
        shortDate(j.end - 1) +
        " · срок " +
        shortDate(o.due - 1) +
        " · " +
        o.size +
        " уп." +
        (done ? " · факт " + facts[j.id] : "");
      b.setAttribute("aria-label", b.title);
      b.setAttribute("aria-pressed", false);
      b.onclick = () => edit(j);
      b.draggable = !dirty && !done;
      b.ondragstart = (e) => {
        drag = j;
        e.dataTransfer.setData("text/plain", j.id);
      };
      b.ondragend = () => {
        drag = null;
        area.querySelectorAll(".target").forEach((el) => el.classList.remove("target"));
      };
    }
  }
  function jump(day) {
    closeEditor();
    offset = Math.max(0, Math.min(model.days - 14, day));
    timeline();
    $("timeline").parentElement.scrollLeft = 0;
  }
  $("prev").onclick = () => jump(offset - 7);
  $("next").onclick = () => jump(offset + 7);
  $("fit").onclick = () => {
    fit = !fit;
    jump(0);
  };
  function render() {
    closeEditor();
    modes.forEach((b) => b.setAttribute("aria-pressed", mode === b.dataset.mode));
    $("copy").disabled = dirty || mode === "manual";
    $("undo").hidden = !previous || mode !== "manual";
    $("undo").disabled = dirty;
    $("comparison").replaceChildren();
    const reports = {};
    for (const [key, jobs] of Object.entries(plans)) {
      const row = $("comparison").insertRow();
      const report = factory.assess(model, jobs, key === "manual" ? facts : {});
      reports[key] = report;
      if (key === mode) row.className = "active";
      [labels[key], jobs.length, fmt(report.made), ratio(report.busy + report.setups, model.capacity),
       report.setups, fmt(report.shortage), fmt(report.cost)].forEach(
        (value) => (row.insertCell().textContent = value),
      );
    }
    const a = reports[mode];
    const changed = mode === "manual" && previous;
    const before = changed && previous.mode === "manual"
      ? factory.assess(model, previous.manual, previous.facts)
      : reports[changed ? previous.mode : "priority"];
    $("difference").textContent = mode === "priority" ? "" :
      (changed ? "До правки → после" : "По приоритету → " + labels[mode]) +
      " · выпуск " + fmt(before.made) + " → " + fmt(a.made) + " уп." +
      " · дефицит " + fmt(before.shortage) + " → " + fmt(a.shortage) + " уп." +
      " · загрузка " + ratio(before.busy + before.setups, model.capacity) + " → " +
      ratio(a.busy + a.setups, model.capacity) +
      " · затраты " + fmt(before.cost) + " → " + fmt(a.cost) + " ₽.";
    const keys = ["crews", "starts", "material"];
    const load = (value, key) => fmt(value) + " / " + fmt(model.limits[key]);
    const [crews, starts, kg] = keys.map((key) => load(Math.max(...a.usage.map((d) => d[key])), key));
    $("resource-summary").textContent = "Пик за день · бригады " + crews + " · посты " + starts +
      " · сырьё " + kg + " кг. Затраты за период — " + fmt(a.cost) + " ₽.";
    $("usage").replaceChildren();
    a.usage.forEach((day, i) => {
      const row = $("usage").insertRow();
      row.insertCell().textContent = shortDate(i);
      keys.forEach((key) => {
        const cell = row.insertCell();
        cell.textContent = load(day[key], key);
        if (day[key] === model.limits[key]) cell.className = "warn";
      });
    });
    $("cost-summary").textContent = labels[mode] + " · цикл " + fmt(a.busy * model.rates.cycle) +
      " ₽ + наладка " + fmt(a.setups * model.rates.setup) + " ₽ + дефицит " +
      fmt(a.shortage * model.rates.lost) + " ₽ = " + fmt(a.cost) + " ₽.";
    const metric = (title, val, warn = false) =>
      "<div>" + title + '<strong class="' + (warn ? "warn" : "") + '">' + val + "</strong></div>";
    $("metrics").innerHTML =
      metric("Потребность, уп.", fmt(a.requested)) +
      metric("Выпуск, уп.", fmt(a.made)) +
      metric("Загрузка камер", ratio(a.busy + a.setups, model.capacity)) +
      metric("Дефицит, уп.", fmt(a.shortage), a.shortage > 0);
    timeline();
    const recorded = plans[mode].filter((j) => mode === "manual" && Object.hasOwn(facts, j.id));
    const expected = recorded.reduce((sum, j) => sum + j.order.size, 0);
    $("actuals").textContent = recorded.length
      ? "Отмечено партий " +
        a.recorded +
        " из " +
        plans[mode].length +
        ". По отмеченным партиям факт " +
        fmt(a.actual) +
        " уп., план " +
        fmt(expected) +
        " уп., отклонение " +
        fmt(a.actual - expected) +
        " уп."
      : "Факт ещё не введён. Выбери партию на графике и укажи, сколько упаковок выпущено.";
    $("orders").replaceChildren();
    if (!a.orders.length) $("orders").insertRow().insertCell().textContent = "Нет заказов.";
    for (const o of a.orders) {
      const row = $("orders").insertRow();
      [
        shortDate(o.due - 1),
        o.code,
        fmt(o.need),
        o.planned + " / " + fmt(o.count),
        fmt(o.stock),
        fmt(o.short),
      ].forEach((value) => (row.insertCell().textContent = value));
      if (o.short) row.cells[5].className = "warn";
      const cell = row.insertCell();
      if (o.planned < o.count) {
        const button = document.createElement("button");
        button.textContent = "+ Партия";
        button.disabled = dirty;
        button.onclick = () => {
          fit = false;
          jump(Math.max(0, o.due - 14));
          edit(null, o);
        };
        cell.append(button);
      }
    }
  }

  $("download").onclick = () => {
    if (dirty) return;
    const jobs = plans[mode];
    const rows = factory.exportRows(model, jobs, mode === "manual" ? facts : {}, labels[mode]);
    const aTag = document.createElement("a");
    aTag.href = URL.createObjectURL(
      new Blob(["\ufeff" + rows.map((row) => row.join(";")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    aTag.download = "production-" + model.start + "-" + mode + ".csv";
    aTag.click();
    setTimeout(() => URL.revokeObjectURL(aTag.href), 1000);
  };
  function load(file) {
    if (!resetManual()) return;
    manualChanged = false;
    $("upload-error").textContent = "";
    init(file);
    $("config").scrollIntoView({ block: "start" });
  }
  $("upload").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const file = $("upload").elements.file.files[0];
      if (!file || file.size > 64000) throw new Error("Выбери недельный CSV до 64 КБ.");
      const data = factory.parseForecast(await file.text());
      if (data.start < fields.start.min || data.start > fields.start.max)
        throw new Error("Дата начала вне диапазона 2000–2099 гг.");
      load(data);
    } catch (err) {
      $("upload-error").textContent = err.message;
    }
  };
  $("demo").onclick = () => load(null);
  function openImport() {
    if (location.hash === "#import") {
      $("import").open = true;
      $("import").scrollIntoView();
    }
  }
  window.addEventListener("hashchange", openImport);
  init();
  openImport();
})();
