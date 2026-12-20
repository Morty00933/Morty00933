const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const read = (file) => readFileSync(join(__dirname, "../docs", file), "utf8");
const { build, schedule, economical, assess, edit, parseForecast, iso, exportRows } = runInNewContext(
  read("production-engine.js") + ";factory",
);

const start = "2026-01-05";
function example(days = 28, rooms = 3, setup = 1) {
  const products = [
    { code: "А", need: 580, opening: 30, size: 100, length: 1, priority: 2 },
    { code: "Б", need: 380, opening: 60, size: 120, length: 2, priority: 1, limited: true },
    { code: "В", need: 190, opening: 20, size: 90, length: 2, priority: 3 },
  ];
  for (const p of products)
    p.demand = Array.from({ length: days }, (_, i) => ((i + 1) % 7 ? 0 : p.need));
  return { days, rooms, setup, start, products, repairs: [{ room: 1, day: 3, length: 1 }] };
}

test("Two queues differ in changeovers, batches and lost volume", () => {
  const model = build(example());
  const first = assess(model, schedule(model));
  const short = assess(model, schedule(model, true));
  assert.equal(first.requested, 4600);
  assert.equal(first.made, 4580);
  assert.equal(first.setups, 12);
  assert.equal(first.shortage, 90);
  assert.equal(short.setups, 21);
  assert.equal(short.shortage, 230);
  assert.equal(model.capacity, 83);
  assert.equal(short.made, 4370);
  assert.equal(first.cost, 130500);
  assert.equal(short.cost, 156500);
  const load = report => Math.round(100 * (report.busy + report.setups) / model.capacity);
  assert.deepEqual([load(first), load(short)], [93, 99]);
});

test("Independent slot and inventory checks for 7..120 day scenarios", () => {
  for (const days of [7, 13, 28, 119, 120])
    for (const rooms of [2, 3, 4])
      for (const setup of [0, 1, 3]) {
        const model = build(example(days, rooms, setup));
        for (const mode of [false, true]) {
          const jobs = schedule(model, mode);
          const used = new Set(["1-3"]);
          const ids = new Set();
          const last = Array(rooms);
          for (const j of jobs) {
            assert.ok(!ids.has(j.id));
            ids.add(j.id);
            assert.ok(j.start >= 0 && j.end <= j.order.due && j.order.due <= days);
            if (j.order.limited) assert.ok(j.room < 2);
            assert.equal(j.end - j.start, j.order.length);
            const prev = last[j.room];
            assert.equal(j.setup, prev && prev.order.code !== j.order.code ? setup : 0);
            for (let d = j.start - j.setup; d < j.end; d++) {
              const key = j.room + "-" + d;
              assert.ok(!used.has(key));
              used.add(key);
            }
            last[j.room] = j;
          }
          const result = assess(model, jobs);
          assert.equal(used.size, result.setups + result.busy + 1);
          const opening = model.products.reduce((s, p) => s + p.opening, 0);
          assert.equal(
            opening + result.made - result.requested + result.shortage,
            result.balances.reduce((a, b) => a + b),
          );
          assert.ok(result.orders.every((o) => o.planned <= o.count && o.stock >= 0 && o.short >= 0));
        }
      }
});

test("Move, remove, restore, deadline, compatibility and collisions", () => {
  const model = build(example(7));
  const jobs = schedule(model);
  const a = jobs.find((j) => j.order.code === "А"),
    b = jobs.find((j) => j.order.code === "Б");
  assert.throws(() => edit(model, jobs, b.id, { room: 2, start: 0 }), /камеры/);
  assert.throws(() => edit(model, jobs, b.id, { room: 0, start: 6 }), /сроку/);
  assert.throws(() => edit(model, [a], a.id, { room: 1, start: 3 }), /Ремонт/);
  assert.throws(() => edit(model, [a, b], a.id, { room: b.room, start: b.start }), /Пересечение/);
  const moved = edit(model, [a], a.id, { room: 0, start: 1 });
  assert.equal(moved[0].start, 1);
  assert.equal(edit(model, moved, a.id, null).length, 0);
  const added = edit(model, [], undefined, { order: a.order.id, room: 1, start: 2 });
  assert.equal(added[0].order.id, a.order.id);
  const successor = edit(model, moved, undefined, { order: b.order.id, room: 0, start: 3 });
  assert.equal(successor[1].setup, 1);
  assert.throws(() => edit(model, successor, a.id, { room: 0, start: 2 }), /Пересечение/);
  assert.equal(successor[0].start, 1);
  assert.equal(edit(model, successor, a.id, null)[0].setup, 0);
});

test("Unrecorded actuals differ from explicit zero and never change planned volume", () => {
  const model = build(example()),
    jobs = schedule(model);
  const before = assess(model, jobs);
  assert.equal(before.recorded, 0);
  const after = assess(model, jobs, { [jobs[0].id]: 0, [jobs[1].id]: 15 });
  assert.equal(after.recorded, 2);
  assert.equal(after.actual, 15);
  assert.equal(before.made, after.made);
  assert.throws(() => assess(model, jobs, { [jobs[0].id]: -1 }), /Факт/);
});

test("Reject conflicting repairs and invalid cycle lengths. Complete downtime and empty demand work", () => {
  const config = example(7, 2);
  config.repairs.push({ room: 1, day: 2, length: 2 });
  assert.throws(() => build(config), /пересекаются/);
  config.repairs = [0, 1].map((room) => ({ room, day: 0, length: 7 }));
  const model = build(config);
  assert.equal(model.capacity, 0);
  assert.equal(schedule(model).length, 0);
  config.products[0].length = 0;
  assert.throws(() => build(config), /параметры/);
  const empty = example();
  for (const product of empty.products) product.demand.fill(0);
  assert.equal(assess(build(empty), []).requested, 0);
});

const csv = (values = [27, 5, 0, 0, 0, 0, 0]) => {
  const rows = [["Дата", "На начало", "Потребность", "Партий", "Выпуск", "Остаток"]];
  let stock = 10;
  values.forEach((value, i) => {
    const count = Math.ceil(Math.max(0, value - stock) / 12);
    rows.push([iso("2024-02-26", i), stock, value, count, count * 12, stock + count * 12 - value]);
    stock += count * 12 - value;
  });
  return "\ufeff" + rows.map((row) => row.map((field) => '"' + field + '"').join(";")).join("\r\n");
};

test("Forecaster export includes BOM, quoted fields, daily balances and leap day", () => {
  const file = parseForecast(csv());
  assert.deepEqual(parseForecast(read("production-example.csv")), file);
  assert.equal(file.opening, 10);
  assert.equal(file.size, 12);
  assert.equal(file.demand[1], 5);
  assert.equal(iso(file.start, 3), "2024-02-29");
  assert.equal(parseForecast(csv(Array(7).fill(0))).size, undefined);
  const model = build({
    ...example(7, 2),
    start: file.start,
    products: [{ ...file, code: "А", length: 1, priority: 1, need: 32 }],
  });
  const result = assess(model, schedule(model));
  assert.equal(result.requested, 32);
  assert.equal(result.orders[0].need, 27);
  assert.equal(result.orders[1].need, 5);
  assert.equal(result.shortage, 0);
  assert.equal(result.balances[0], 2);
  assert.equal(result.made, 24);
  assert.throws(() => parseForecast(csv().replace("2024-02-29", "2024-03-01")), /даты/);
  assert.throws(() => parseForecast(csv().replace('"7";"5"', '"0";"5"')), /баланс/);
  assert.throws(() => parseForecast(csv().replace('"2";"24"', '"4";"24"')), /выпуск/);
  assert.throws(() => parseForecast(csv().replace('"27"', '"-1"')), /чисел/);
  assert.throws(() => parseForecast(csv([1, 2])), /дней/);
  assert.throws(() => parseForecast("bad data"), /CSV/);
});

test("Large requests do not create an object per unallocated batch", () => {
  const config = example(120, 4);
  config.products[0].size = 1;
  config.products[0].demand.fill(99999999);
  const model = build(config);
  const jobs = schedule(model);
  assert.ok(jobs.length <= 479);
  assert.ok(assess(model, jobs).shortage > 1e10);
});

test("Export preserves demand, shortage, actuals and setups even for empty schedules", () => {
  const model = build(example());
  for (const jobs of [schedule(model), schedule(model, true), []]) {
    const facts = jobs.length ? { [jobs[0].id]: 0, [jobs[1].id]: 3 } : {};
    const [header, ...rows] = exportRows(model, jobs, facts, "Тест");
    const report = assess(model, jobs, facts);
    assert.ok(rows.every((row) => row.length === header.length));
    const sum = (i) => rows.reduce((s, row) => s + Number(row[i]), 0);
    assert.equal(sum(3), report.requested);
    assert.equal(sum(5), jobs.length);
    assert.equal(sum(7), report.shortage);
    assert.equal(sum(11), report.made);
    assert.equal(sum(12), report.actual);
    assert.equal(sum(13), report.setups);
    assert.equal(sum(14), report.usage.reduce((total, d) => total + d.material, 0));
    assert.equal(sum(18), report.cost);
    assert.equal(sum(15) + sum(16) + sum(17), report.cost);
    assert.equal(rows.filter((row) => row[12] !== "").length, report.recorded);
  }
});

test("Limits apply to all chambers, including manual moves and setup days", () => {
  const c = example(7);
  c.products.forEach((p) => p.kg = p.size / 2);
  for (const [limits, error] of [[{crews:1}, /бригад/], [{starts:1}, /поста/], [{material:95}, /сырья/]]) {
    const m = build({ ...c, limits });
    const first = edit(m, [], null, { room:0, start:0, order:"0-6" });
    assert.throws(() => edit(m, first, null, { room:1, start:0, order:"0-6" }), error);
    const other = edit(m, first, null, { room:1, start:1, order:"0-6" });
    assert.throws(() => edit(m, other, other[1].id, { room:1, start:0 }), error);
    if (limits.crews) assert.throws(() => edit(m, other, null, {room:0, start:2, order:"1-6"}), error);
    const jobs = schedule(m);
    for (const day of assess(m, jobs).usage)
      for (const key of Object.keys(day)) assert.ok(day[key] <= m.limits[key]);
  }
  for (const limits of [{material:0}, {crews:0}, {starts:0}])
    assert.equal(schedule(build({...c, limits})).length, 0);
  assert.throws(() => build({...c, limits:{crews:-1}}), /бригады/);
  assert.throws(() => build({...c, rates:{lost:NaN}}), /ставки/);
});

test("Cost comparison includes both ordinary queues and reacts to a different shortage rate", () => {
  const c = example();
  c.products.forEach((p) => p.kg = p.size / 2);
  const compare = (rates) => {
    const m = build({...c, limits:{material:240}, rates});
    const p = schedule(m), s = schedule(m, true);
    const result = assess(m, economical(m, p, s));
    assert.ok(result.cost <= Math.min(assess(m, p).cost, assess(m, s).cost));
    return result;
  };
  assert.equal(compare().cost, 130500);
  assert.equal(compare().shortage, 90);
  assert.ok(compare({lost:0, setup:0}).shortage > 90);
});
