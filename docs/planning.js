const productionPlan = (() => {
  function firstFit(a, b, repair) {
    const rows = [Array(5).fill("."), Array(5).fill(".")];
    if (repair) rows[0][repair - 1] = "X";
    for (let day = 0; day < 5; day++) {
      for (const row of rows) {
        if (a && row[day] === ".") {
          row[day] = "A";
          a--;
        }
      }
    }
    for (let day = 0; b && day < 4; day++) {
      if (rows[0][day] === "." && rows[0][day+1] === ".") {
        rows[0][day] = "B";
        rows[0][day+1] = "b";
        b--;
      }
    }
    return rows.map(row => row.join(""));
  }
  function analyze(plan) {
    const jobs = [];
    let A = 0, B = 0, capacity = 10;
    plan.forEach((row, room) => {
      for (let day = 0; day < 5; day++) {
        const type = row[day];
        if (type === "b") continue;
        if (type === "X") capacity--;
        const title = type === "A" ? "А" + ++A : type === "B" ? "Б" + ++B : type === "X" ? "Ремонт" : "Свободно";
        jobs.push({room, day, type, title, days: type === "B" ? 2 : 1});
      }
    });
    return {jobs, A, B, capacity, busy: A + 2 * B};
  }
  return {firstFit, analyze};
})();

if (typeof document !== "undefined") {
  const form = document.getElementById("schedule-form");
  const out = document.getElementById("schedule-output");
  const modes = document.querySelectorAll("[data-policy]");
  const days = ["Пн", "Вт", "Ср", "Чт", "Пт"];
  let optimized = true;
  function renderSchedule() {
    modes.forEach(b => b.setAttribute("aria-pressed", (b.dataset.policy === "cp") === optimized));
    if (!form.checkValidity()) {
      out.textContent = "Укажите целое число партий А от 0 до 10 и Б от 0 до 5.";
      return;
    }
    const a = form.elements.short.valueAsNumber, b = form.elements.long.valueAsNumber;
    const repair = Number(form.elements.repair.value);
    const plan = typeof schedules !== "undefined" && schedules[[a,b,repair].join("-")];
    if (!plan) {
      out.textContent = "Не удалось загрузить расписание. Обновите страницу.";
      return;
    }
    const cp = productionPlan.analyze(plan);
    const quick = productionPlan.analyze(productionPlan.firstFit(a,b,repair));
    const result = optimized ? cp : quick;
    const remaining = [a-result.A, b-result.B].map((n,i) => n ? ["А","Б"][i] + " — " + n : "").filter(Boolean);
    const summary = !a && !b ? "Заказ пуст. Выпуск не требуется." : remaining.length ?
      "За пределами недели остаются партии " + remaining.join(", ") + "." : "Все партии будут готовы к пятнице.";
    const metric = (name, value, total) => '<div>' + name + '<strong>' + value + ' / ' + total + '</strong></div>';
    out.innerHTML = '<div class="plan-totals">' + metric("Партии А",result.A,a) + metric("Партии Б",result.B,b)
      + metric("Камеро-дни",result.busy,result.capacity) + '</div>' +
      '<div class="gantt" role="group" aria-label="Диаграмма Ганта"><span>Камера</span>' +
      days.map(d => '<span>' + d + '</span>').join("") + '</div>';
    const chart = out.querySelector(".gantt");
    const detail = document.createElement("div");
    detail.className = "job-info";
    detail.textContent = "Выбери участок графика, чтобы увидеть время работы или простоя.";
    for (let room = 0; room < 2; room++) {
      const label = document.createElement("b");
      label.textContent = "№ " + (room + 1);
      chart.append(label);
      for (const job of result.jobs.filter(j => j.room === room)) {
        const bar = document.createElement("button");
        bar.style.gridColumn = (job.day+2) + " / span " + job.days;
        bar.className = "bar-" + (job.type === "." ? "free" : job.type);
        bar.textContent = job.type === "." ? "—" : job.title;
        const description = "Камера " + (room+1) + " · " + days[job.day] + (job.days === 2 ? "–" + days[job.day+1] : "") +
          " · " + job.title + " · " + (job.days === 2 ? "2 дня без перерыва" : "1 день");
        bar.setAttribute("aria-label",description);
        bar.onclick = () => {
          chart.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-pressed", btn === bar));
          detail.textContent = description;
        };
        chart.append(bar);
      }
    }
    out.append(detail);
    const comparison = document.createElement("p");
    const totals = r => r.A + " А и " + r.B + " Б";
    comparison.innerHTML = "<strong>" + summary + "</strong> " +
      (cp.A === quick.A && cp.B === quick.B ? "Оба способа дают одинаковый выпуск." :
        "CP-SAT даёт " + totals(cp) + ", при заполнении короткими партиями сначала получаем " + totals(quick) + ".");
    out.append(comparison);
  }
  modes.forEach(button => button.onclick = () => {
    optimized = button.dataset.policy === "cp";
    renderSchedule();
  });
  form.oninput = renderSchedule;
  form.onsubmit = e => e.preventDefault();
  form.onreset = () => { optimized = true; requestAnimationFrame(renderSchedule); };
  renderSchedule();
}
