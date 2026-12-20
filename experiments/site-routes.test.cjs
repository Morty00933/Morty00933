const assert = require("node:assert/strict");
const test = require("node:test");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { runInNewContext } = require("node:vm");
const read = file => readFileSync(resolve(__dirname, "..", file), "utf8");
const routeCode = read("docs/routes.js");
const { portfolioProfile, featuredAction } = runInNewContext(
  routeCode + ";({portfolioProfile, featuredAction})",
);
const paths = {
  backend: ["rag", "indexing"],
  fullstack: ["forecast", "versions"],
  data: ["forecast", "accuracy"],
  planning: ["production", "schedule"],
};

test("The project counter matches the unfiltered catalog before scripts run", () => {
  for (const page of ["docs/index.html", "docs/en.html"]) {
    const html = read(page);
    const count = Number(html.match(/<span id="count"[^>]*>(\d+)<\/span>/)[1]);
    const cards = [...html.matchAll(/<article id="([^"]+)" data-group=/g)];
    assert.ok(cards.some(([, id]) => id === "kitchen"));
    assert.equal(count, cards.length);
    assert.equal(new Set(cards.map(([, id]) => id)).size, count);
  }
});

test("Each case walkthrough and the player use the same timed subtitles", () => {
  const home = read("docs/index.html");
  for (const id of ["forecaster", "rag", "ppe", "demand", "production"]) {
    for (const lang of ["ru", "en"]) {
      const source = read("docs/cases/" + id + (lang === "en" ? "-en" : "") + ".html");
      const movie = source.match(/<video[^>]+src="\.\.\/([^"]+)"/)?.[1];
      assert.ok(movie && home.includes('data-tour="' + movie + '" data-captions="' + id + '"'));
      const tracks = [...source.matchAll(/<track [^>]+>/g)].map(m => m[0]);
      assert.equal(tracks.length, 2);
      for (const code of ["ru", "en"]) {
        const path = "captions/" + id + "." + code + ".vtt";
        const tag = tracks.find(t => t.includes('srclang="' + code + '"'));
        assert.ok(tag?.includes('src="../' + path + '"'));
        assert.equal(tag.includes(" default"), lang === "en" && code === "en");
        const sections = read("docs/" + path).trim().split(/\r?\n\r?\n/);
        assert.equal(sections.shift(), "WEBVTT");
        let next = 0;
        for (const cue of sections) {
          const match = cue.match(/^00:00:(\d{2})\.000 --> 00:00:(\d{2})\.000\r?\n\S/);
          assert.ok(match, path);
          assert.equal(Number(match[1]), next);
          assert.ok(Number(match[2]) > next);
          next = Number(match[2]);
        }
        assert.equal(next, 24);
      }
    }
  }
});

for (const lang of ["ru", "en"]) {
  test(lang + " entry points keep each role and lead to a visible first project, case and matching PDF", () => {
    const en = lang === "en";
    const site = read(en ? "docs/en.html" : "docs/index.html");
    const profile = read(en ? "README.en.md" : "README.md");
    const intro = profile.split("\n").slice(0, 8).join("\n");
    const opposite = en ? "./" : "en.html";
    const suffix = en ? "-en.pdf" : ".pdf";
    assert.ok(!profile.includes("#projects"));
    for (const [key, [id, section]] of Object.entries(paths)) {
      const { first, example, resume, language } = portfolioProfile(key, lang);
      assert.equal(first[0], id);
      assert.ok(site.match(new RegExp('<article id="' + id + '" data-group="([^"]+)"'))[1].split(" ").includes(key));
      assert.equal(example, section);
      assert.equal(featuredAction(key, id, lang)[0], "#" + section);
      assert.ok(site.includes('<details id="' + section + '"'));
      assert.equal(language, opposite + "?role=" + key);
      assert.equal(resume, "Albert-Salmanov-" + key + suffix);
      assert.ok(profile.includes("docs/" + resume));
      assert.ok(intro.includes("/Morty00933/" + (en ? "en.html" : "") + "?role=" + key + ")"));
    }
    for (const key of ["all", "unknown", null, "__proto__"]) {
      const profile = portfolioProfile(key, lang);
      assert.equal(profile.language, opposite);
      assert.equal(profile.resume, "Albert-Salmanov" + suffix);
    }
  });
}

test("The two examples use measured order results and fail closed on missing values", () => {
  const compare = scores => runInNewContext(routeCode + ";orderComparison()", {scores});
  const scores = runInNewContext(read("docs/scores.js") + ";scores");
  const [blend, events] = compare(scores);
  assert.ok(blend.fa < events.fa && Math.abs(blend.bias) <= 0.05 && events.bias < -0.05);
  assert.ok(blend.peak_error > events.peak_error);
  for (const data of [undefined, {}, {orders:{models:[]}},
    {orders:{models:[events, {...blend, peak_error:NaN}]}}]) assert.equal(compare(data).length, 0);
});
