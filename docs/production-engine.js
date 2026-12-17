// Static planning demo. All positions are zero-based, end and due are exclusive.
const factory = (() => {
  const ensure = (ok, message) => {
    if (!ok) throw new Error(message);
  };
  const integer = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
  const stamp = (date) => Date.parse(date + "T00:00:00Z");
  const iso = (date, offset) => new Date(stamp(date) + offset * 86400000).toISOString().slice(0, 10);

  function parseForecast(text) {
    ensure(text.length < 64000, "Файл слишком большой. Нужна выгрузка по одному товару.");
    const lines = text.trim().split(/\r?\n/);
    const split = (line) => line.split(";").map((field) => field.replace(/^"([^"]*)"$/, "$1"));
    ensure(
      split(lines.shift()).join(";") === "Дата;На начало;Потребность;Партий;Выпуск;Остаток",
      "Выбери CSV из раздела «План выпуска» Forecaster.",
    );
    ensure(integer(lines.length, 7, 120), "Нужно от 7 до 120 последовательных дней.");
    let start, stock, size, opening;
    const demand = lines.map((line, i) => {
      const bad = "Проверь строку " + (i + 2) + ". ";
      const [date, ...fields] = split(line);
      if (!i) start = date;
      ensure(
        /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(stamp(date)) && date === iso(start, i),
        bad + "Нужны даты подряд в формате ГГГГ-ММ-ДД.",
      );
      ensure(
        fields.length === 5 && fields.every((s) => /^\d+$/.test(s) && integer(+s, 0, 99999999)),
        bad + "Нужны пять неотрицательных целых чисел.",
      );
      const [before, need, count, made, after] = fields.map(Number);
      if (!i) opening = before;
      ensure(
        (!i || before === stock) && before + made - need === after,
        bad + "Нарушен баланс остатков.",
      );
      if (count && !size) size = made / count;
      ensure(
        count ? integer(size, 1, 9999999) && made === count * size && after < size : !made,
        bad + "Проверь количество партий и выпуск.",
      );
      stock = after;
      return need;
    });
    return { start, opening, size, demand };
  }

  function build(config) {
    const { days, rooms, setup, products, repairs, start } = config;
    const limits = { crews: 4, starts: 4, material: 40000, ...config.limits };
    const rates = { cycle: 1500, setup: 2000, lost: 100, ...config.rates };
    ensure(
      integer(limits.crews, 0, 4) && integer(limits.starts, 0, 4) &&
        integer(limits.material, 0, 40000),
      "Проверь доступные бригады, загрузочные посты и запас сырья на день.",
    );
    ensure(["cycle", "setup", "lost"].every((key) => integer(rates[key], 0, 99999)),
      "Задай целые ставки в рублях от 0 до 99 999.");
    ensure(
      integer(days, 7, 120) && integer(rooms, 2, 4) && integer(setup, 0, 3),
      "Проверь горизонт, число камер и длительность переналадки.",
    );
    ensure(
      /^\d{4}-\d\d-\d\d$/.test(start) && Number.isFinite(stamp(start)) && iso(start, 0) === start,
      "Укажи дату начала.",
    );
    const blocked = Array.from({ length: rooms }, () => new Set());
    for (const { room, day, length } of repairs) {
      ensure(
        integer(room, 0, rooms - 1) && integer(day, 0, days - 1) && integer(length, 1, days - day),
        "Ремонт выходит за пределы графика. Проверь камеру и дни.",
      );
      for (let d = day; d < day + length; d++) {
        ensure(!blocked[room].has(d), "Ремонты одной камеры пересекаются.");
        blocked[room].add(d);
      }
    }
    const orders = [];
    products.forEach((p, index) => {
      ensure(
        integer(p.size, 1, 9999999) &&
          integer(p.length, 1, 7) &&
          integer(p.priority, 1, 3) &&
          integer(p.kg ?? 1, 1, 10000) &&
          integer(p.opening, 0, 99999999) &&
          p.demand.length === days &&
          p.demand.every((n) => integer(n, 0, 99999999)),
        "Проверь параметры продукта " + p.code + ".",
      );
      let available = p.opening;
      p.demand.forEach((need, day) => {
        if (!need) return;
        const count = Math.max(0, Math.ceil((need - available) / p.size));
        available += count * p.size - need;
        orders.push({ ...p, kg: p.kg ?? 1, id: index + "-" + day, index, due: day + 1, count, need });
      });
    });
    const capacity = rooms * days - blocked.reduce((s, set) => s + set.size, 0);
    return { ...config, limits, rates, orders, blocked, capacity };
  }

  const allowed = (order, room) => !order.limited || room < 2;
  const change = (model, last, order) => (last && last.order.index !== order.index ? model.setup : 0);
  function free(model, room, begin, end) {
    for (let d = begin; d < end; d++) if (model.blocked[room].has(d)) return false;
    return true;
  }

  // Loading and fresh material are consumed at start. Crews stay through setup and processing.
  function resources(model) {
    const days = Array.from({ length: model.days }, () => ({ crews: 0, starts: 0, material: 0 }));
    const { limits } = model;
    function conflict(start, end, setup, order) {
      if (days[start].starts >= limits.starts) return "Нет свободного загрузочного поста.";
      if (days[start].material + order.kg > limits.material) return "Не хватает сырья в день запуска.";
      for (let d = start - setup; d < end; d++)
        if (days[d].crews >= limits.crews) return "Не хватает бригад на цикл или наладку.";
      return "";
    }
    function reserve({ start, end, setup, order }) {
      const error = conflict(start, end, setup, order);
      ensure(!error, error);
      days[start].starts++;
      days[start].material += order.kg;
      for (let d = start - setup; d < end; d++) days[d].crews++;
    }
    return { days, conflict, reserve };
  }

  function schedule(model, shortFirst = false, rank = null) {
    const pool = resources(model);
    const queues = model.blocked.map(() => []);
    const jobs = [];
    const sequence = [...model.orders].sort(
      (a, b) =>
        a.due - b.due ||
        (rank ? rank.indexOf(a.index) - rank.indexOf(b.index) :
          shortFirst ? a.length - b.length : a.priority - b.priority) ||
        Number(b.limited) - Number(a.limited) ||
        a.index - b.index,
    );
    for (const order of sequence) {
      for (let n = 0; n < order.count; n++) {
        let best;
        queues.forEach((queue, room) => {
          if (!allowed(order, room)) return;
          const last = queue.at(-1),
            setup = change(model, last, order);
          for (let t = last?.end || 0; t + setup + order.length <= order.due; t++) {
            const start = t + setup,
              end = start + order.length;
            if (!free(model, room, t, end)) continue;
            if (pool.conflict(start, end, setup, order)) continue;
            const score = end * 10 + setup + (order.limited || room >= 2 ? 0 : 1);
            if (!best || score < best.score)
              best = { room, start, end, setup, score, order, id: order.id + "-" + n };
            break;
          }
        });
        if (!best) break;
        pool.reserve(best);
        queues[best.room].push(best);
        jobs.push(best);
      }
    }
    return jobs;
  }

  // Compare all fixed product orders for the 1–3 products offered in the UI.
  function economical(model, priority, short) {
    ensure(model.products.length <= 3, "Сравнение очередей доступно для трёх товаров.");
    const candidates = [priority, short];
    if (model.products.length > 1) {
      const permutations = (items) => items.length
        ? items.flatMap((item) => permutations(items.filter((i) => i !== item)).map((p) => [item, ...p]))
        : [[]];
      for (const rank of permutations(model.products.map((_, i) => i)))
        candidates.push(schedule(model, false, rank));
    }
    return candidates.map((jobs) => ({ jobs, report: assess(model, jobs) }))
      .sort((a, b) => a.report.cost - b.report.cost || a.report.shortage - b.report.shortage)[0].jobs;
  }

  // Rebuild setup before every batch, including the successor of a moved batch.
  function edit(model, plan, id, target) {
    const jobs = plan.filter((job) => job.id !== id).map((job) => ({ ...job }));
    const original = plan.find((job) => job.id === id);
    if (target) {
      const { room, start } = target;
      const order = original?.order || model.orders.find((o) => o.id === target.order);
      ensure(
        order && integer(room, 0, model.rooms - 1) && allowed(order, room),
        "Для этого цикла доступны только камеры 1 и 2.",
      );
      ensure(
        integer(start, 0, model.days - order.length) && start + order.length <= order.due,
        "Партия не успеет к сроку отгрузки.",
      );
      ensure(
        jobs.filter((j) => j.order.id === order.id).length < order.count,
        "Все партии заказа уже в плане.",
      );
      let key = id;
      if (!original) {
        let n = 0;
        while (jobs.some((j) => j.id === order.id + "-" + n)) n++;
        key = order.id + "-" + n;
      }
      jobs.push({ room, start, end: start + order.length, id: key, order });
    }
    jobs.sort((a, b) => a.room - b.room || a.start - b.start);
    const pool = resources(model);
    let last;
    for (const job of jobs) {
      if (last?.room !== job.room) last = undefined;
      job.setup = change(model, last, job.order);
      const begin = job.start - job.setup;
      ensure(begin >= (last?.end || 0), "Пересечение партий или не хватает времени на переналадку.");
      ensure(free(model, job.room, begin, job.end), "Ремонт пересекается с партией или переналадкой.");
      pool.reserve(job);
      last = job;
    }
    return jobs;
  }

  function assess(model, jobs, facts = {}) {
    const pool = resources(model);
    let busy = 0,
      setups = 0,
      made = 0,
      requested = 0,
      shortage = 0,
      actual = 0,
      recorded = 0;
    const orders = model.orders.map((o) => ({ ...o, planned: 0 }));
    const byId = new Map(orders.map((o) => [o.id, o]));
    const output = model.products.map(() => Array(model.days).fill(0));
    const balances = model.products.map((p) => p.opening);
    for (const job of jobs) {
      pool.reserve(job);
      busy += job.order.length;
      setups += job.setup;
      made += job.order.size;
      output[job.order.index][job.end - 1] += job.order.size;
      byId.get(job.order.id).planned++;
      if (Object.hasOwn(facts, job.id)) {
        const value = facts[job.id];
        ensure(integer(value, 0, job.order.size), "Факт должен быть от нуля до размера партии.");
        actual += value;
        recorded++;
      }
    }
    orders.sort((a, b) => a.due - b.due || a.index - b.index);
    const table = new Map(orders.map((o) => [o.id, o]));
    for (let d = 0; d < model.days; d++) {
      output.forEach((series, i) => {
        balances[i] += series[d];
        const order = table.get(i + "-" + d);
        if (!order) return;
        requested += order.need;
        order.short = Math.max(0, order.need - balances[i]);
        shortage += order.short;
        balances[i] = Math.max(0, balances[i] - order.need);
        order.stock = balances[i];
      });
    }
    const rates = model.rates;
    const cost = busy * rates.cycle + setups * rates.setup + shortage * rates.lost;
    return { orders, busy, setups, made, requested, shortage, actual, recorded, balances, cost, usage: pool.days };
  }
  function exportRows(model, jobs, facts, scenario) {
    const report = assess(model, jobs, facts);
    const rows = [
      [
        "Сценарий",
        "Дата отгрузки",
        "Товар",
        "Потребность",
        "План партий",
        "В плане",
        "Остаток",
        "Дефицит",
        "Камера",
        "Начало",
        "Конец",
        "Выпуск, уп.",
        "Факт, уп.",
        "Наладка, дн.",
        "Сырьё, кг",
        "Цикл, руб.",
        "Наладка, руб.",
        "Дефицит, руб.",
        "Итого, руб.",
      ],
    ];
    for (const o of report.orders) {
      const batches = jobs.filter((j) => j.order.id === o.id);
      if (!batches.length) batches.push(null);
      batches.forEach((j, i) =>
        rows.push([
          scenario,
          iso(model.start, o.due - 1),
          o.code,
          ...(i ? ["", "", "", "", ""] : [o.need, o.count, o.planned, o.stock, o.short]),
          ...(j
            ? [
                j.room + 1,
                iso(model.start, j.start),
                iso(model.start, j.end - 1),
                o.size,
                facts[j.id] ?? "",
                j.setup,
              ]
            : ["", "", "", 0, "", 0]),
          j ? o.kg : 0,
          j ? o.length * model.rates.cycle : 0,
          j ? j.setup * model.rates.setup : 0,
          i ? 0 : o.short * model.rates.lost,
          (j ? o.length * model.rates.cycle + j.setup * model.rates.setup : 0) +
            (i ? 0 : o.short * model.rates.lost),
        ]),
      );
    }
    return rows;
  }
  return { parseForecast, build, schedule, economical, allowed, edit, assess, iso, exportRows };
})();
