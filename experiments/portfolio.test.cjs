const assert = require("node:assert/strict");
const test = require("node:test");
const { readFileSync, readdirSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const root = join(__dirname, "../docs");
const read = name => readFileSync(join(root, name), "utf8");
const ru = read("index.html");
const en = read("en.html");
const studies = readdirSync(join(root, "cases")).filter(file => file.endsWith(".html"));
const cards = source => Object.fromEntries([...source.matchAll(/<article id="([^"]+)" data-group="([^"]+)"/g)]
  .map(([,id,groups]) => [id, groups.split(" ")]));

test("Role links and action labels point to the same Forecaster tool", () => {
  const route = runInNewContext(read("routes.js") + ";portfolioRoute");
  for (const role of ["data", "all", "backend", "fullstack", "planning"]) {
    const compare = ["all", "data"].includes(role);
    const target = "https://morty00933.github.io/forecaster/" + (compare ? "#lab" : "#plan");
    assert.equal(route(role).href, target);
    assert.equal(route(role).label, compare ? "Сравнить модели" : "Открыть план заказов");
    assert.equal(route(role, "en").href, target);
    assert.equal(route(role, "en").label, compare ? "Compare models" : "Open order plan");
  }
});

test("Russian and English catalogues share project groups and case links", () => {
  const list = cards(ru);
  assert.deepEqual(list, cards(en));
  for (const key of ["data", "backend", "fullstack", "planning"]) {
    assert.ok(ru.includes('data-filter="' + key + '"'));
    assert.ok(en.includes('data-role="' + key + '"'));
    assert.ok(list.forecast.includes(key));
    assert.ok(existsSync(join(root, "Albert-Salmanov-" + key + ".pdf")));
  }
  assert.equal(studies.length, 14);
  for (const file of studies) {
    const English = file.endsWith("-en.html");
    const page = read("cases/" + file);
    const sibling = file.replace(/(-en)?\.html$/, English ? ".html" : "-en.html");
    assert.ok((English ? en : ru).includes('href="cases/' + file + '"'), file);
    assert.ok(page.includes('href="' + sibling + '"') && studies.includes(sibling), sibling);
    assert.match(page, /<ol class="flow">/);
    assert.equal((page.match(/<li>/g) ?? []).length, 4);
    assert.match(page, /github\.com\/Morty00933\/[^"]+\/blob\/main\/[^"]*(?:test|episodes)/);
    const movie = page.match(/<video[^>]+src="\.\.\/([^"]+)"/)?.[1];
    if (movie) assert.ok(ru.includes('data-tour="' + movie + '"'), movie);
  }
});

test("Study links, page semantics and canonical URLs", () => {
  for (const file of ["index.html", "en.html", ...studies.map(x => "cases/" + x)]) {
    const source = read(file);
    const url = "https://morty00933.github.io/Morty00933/" + (file === "index.html" ? "" : file);
    assert.ok(source.includes('rel="canonical" href="' + url + '"'), file);
    assert.ok(source.includes('property="og:url" content="' + url + '"'), file);
    assert.equal((source.match(/<h1>/g) ?? []).length, 1, file);
    const ids = [...source.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, file);
    for (const [, ref] of source.matchAll(/ href="(#[^"]+|(?:cases\/)?[\w-]+\.html)"/g)) {
      if (ref.startsWith("#")) assert.ok(ids.includes(ref.slice(1)), file + " " + ref);
      else assert.ok(existsSync(join(root, file, "..", ref)), file + " " + ref);
    }
  }
});
