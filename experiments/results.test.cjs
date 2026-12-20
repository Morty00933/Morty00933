const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const { createHash } = require("node:crypto");

const scores = runInNewContext(readFileSync(join(__dirname, "../docs/scores.js"), "utf8") + ";scores");
// Explanation text in models.js follows the model order in Forecaster.
const catalogues = {
  orders: "5bff2d45eda6089ec208452942353d3aa832a8e467b172fad3ad222ab3542ced",
  sales: "e97fd44695d43451a3fdb70d0d71b04792c00358922cc2f9589bd331de29cda3"
};
for (const [key, hash] of Object.entries(catalogues)) {
  test(key + " — catalogue, coverage gates, selection and comparison", () => {
    const { models, start, end, selected, comparison, baseline } = scores[key];
    assert.equal(start,"2024-12-30");
    assert.equal(end,"2025-12-28");
    assert.equal(models.length,39);
    assert.equal(createHash("sha256").update(models.map(m => m.name).join("|")).digest("hex"),hash);
    models.forEach((m,i) => {
      assert.equal(m.family,i < 33 ? "Математика" : "ML");
      assert.ok([m.fa,m.bias,m.peak_error,m.mae].every(Number.isFinite));
      assert.ok(m.fa >= 0 && m.fa <= 1 && m.peak_error >= 0 && m.mae >= 0);
      assert.equal(m.passed, m.fa >= .9 && Math.abs(m.bias) <= .05);
      if (m.same) assert.equal(models.find(other => other.name === m.same).fa,m.fa);
    });
    assert.equal(models[selected],models.filter(m => m.passed).sort((a,b) => b.fa-a.fa)[0]);
    assert.equal(selected,key === "orders" ? 36 : 30);
    assert.ok(Math.abs(comparison.delta-(models[selected].fa-baseline)) < 1e-10);
    assert.equal(comparison.valid,2000);
    assert.ok(comparison.low > 0 && comparison.high > comparison.low);
    const r = scores[key].routing;
    assert.equal(r.split, 26);
    assert.equal(r.model, key === "orders" ? 23 : 30);
    assert.equal(r.count, key === "orders" ? 16 : 24);
    for (const x of [r.individual, r.common, r.baseline]) {
      assert.equal(x.coverage, 1);
      assert.ok([x.fa, x.bias, x.peak_error].every(Number.isFinite));
    }
    assert.equal(r.individual.fa > r.common.fa, key === "orders");
    assert.equal(r.individual.bias < -.05, key === "orders");
    assert.ok(r.common.peak_error < r.individual.peak_error);
    assert.ok(r.baseline.fa < r.individual.fa);
  });
}

test("Released scores, case studies and model selection use one result", () => {
  const { release, digest } = runInNewContext(readFileSync(join(__dirname, "../docs/scores.js"), "utf8") +
    ";({release:scoreVersion,digest:scoreDigest})");
  // Use the Python-encoded numbers as written, preserving e.g. 1.0 vs 1.
  const raw = readFileSync(join(__dirname, "../docs/scores.js"),"utf8").replaceAll("\r\n","\n")
    .split("const scores = ")[1].trim().slice(0,-1).replaceAll("\n","\n  ");
  const payload = '{\n  "release": ' + JSON.stringify(release) + ',\n  "scores": ' + raw + '\n}\n';
  assert.equal(createHash("sha256").update(payload).digest("hex"), digest);
  const read = file => readFileSync(join(__dirname, "..", file),"utf8");
  const selected = scores.orders.models[scores.orders.selected];
  const base = scores.orders.models[23];
  const example = scores.orders.example;
  assert.equal(example.code,"P1208");
  assert.ok(Math.abs(example.forecast-example.effect-example.base)<1e-8);
  for (const t of Object.values(scores)) for (const m of t.models) {
    assert.equal(m.rows,39624);
    assert.equal(m.coverage,1);
    assert.ok(Math.abs(1-m.wape-m.fa)<1e-8);
    assert.equal(m.quarters.length,4);
    assert.ok(m.volume>0);
  }
  for (const en of [false,true]) {
    const format = (v,n) => v.toFixed(n).replace(".",en?".":",").replace("-","−");
    const page = read("docs/cases/forecaster" + (en ? "-en" : "") + ".html");
    const profile = read(en?"README.en.md":"README.md");
    for (const v of [base.fa,Math.abs(base.bias),base.peak_error,selected.fa,selected.bias,selected.peak_error]) {
      const percent = format(v*100,2)+"%";
      for (const text of [page,profile]) assert.ok(text.includes(percent),percent);
    }
    for (const v of [example.forecast, example.effect]) assert.ok(page.includes(format(v,1)));
  }
  assert.ok(read("experiments/README.md").includes(release));
});
