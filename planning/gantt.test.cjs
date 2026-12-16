const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const read = file => readFileSync(join(__dirname, "../docs",file), "utf8");
const { analyze, firstFit } = runInNewContext(read("planning.js") + ";productionPlan");
const plans = runInNewContext(read("schedules.js") + ";schedules");

test("Both policies respect repair, capacity, demand and uninterrupted cycles in 396 scenarios", () => {
  assert.equal(Object.keys(plans).length,396);
  for (const [key, cp] of Object.entries(plans)) {
    const [a,b,repair] = key.split("-").map(Number);
    const quick = firstFit(a,b,repair);
    for (const plan of [cp, quick]) {
      const result = analyze(plan);
      assert.match(plan[0], /^(A|Bb|X|\.)+$/);
      assert.match(plan[1], /^[A.]{5}$/);
      assert.equal(plan[0].indexOf("X"),repair-1);
      assert.equal(result.capacity,10-Number(!!repair));
      assert.ok(result.A <= a && result.B <= b && result.busy <= result.capacity);
      assert.equal(result.busy,plan.join("").replace(/[.X]/g,"").length);
      for (const room of [0,1]) {
        let start = 0;
        for (const job of result.jobs.filter(job => job.room === room)) {
          assert.equal(start,job.day);
          start += job.days;
        }
        assert.equal(start,5);
      }
    }
    const best = analyze(cp), greedy = analyze(quick);
    assert.equal(greedy.A,Math.min(a,greedy.capacity));
    assert.ok(best.B > greedy.B || (best.B === greedy.B && best.A >= greedy.A));
  }
});
test("Wednesday protects two long jobs at the cost of one short job", () => {
  assert.equal(analyze(plans["6-2-2"]).B,1);
  assert.equal(analyze(plans["6-2-3"]).B,2);
  assert.equal(analyze(plans["6-2-3"]).A,5);
  assert.equal(analyze(firstFit(6,2,3)).B,0);
});
