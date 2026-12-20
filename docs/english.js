(() => {
  const byId = id => document.getElementById(id);
  const menu = byId("menu");
  const collapse = () => menu.setAttribute("aria-expanded", "false");
  menu.onclick = () => menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
  byId("nav").onclick = collapse;
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      collapse();
      menu.focus();
    }
  });

  const roles = {
    backend: ["Python backend", "APIs and background jobs",
      "I build APIs in FastAPI and use Celery for long-running work. My tests cover queue failures and concurrent writes.",
      "What does a 202 response guarantee?",
      "Follow a document from upload to its searchable index. See how the API reports a broker outage without exposing connection details."],
    fullstack: ["Full-stack development", "Python, React and TypeScript",
      "I design interfaces and backend services for people making decisions about orders and production.",
      "Two tabs, one shared plan",
      "Follow a manual edit through a version check. In the local editor a conflict keeps the second user’s draft available for review."],
    data: ["Demand forecasting", "Model selection and validation",
      "I compare historical baselines and machine learning models using separate targets for orders and sales.",
      "How much volume did the forecast miss?",
      "A calendar model was closer at the peaks. The blend preserved annual volume better. I measured both effects on the same product-weeks."],
    planning: ["Planning systems", "Requirements and scheduling",
      "I translate business rules into testable inventory balances, batch sizes, production schedules and delivery constraints.",
      "What if a chamber closes for repairs?",
      "Reschedule a batch, compare the cost and inspect orders that miss their dispatch dates. A separate five-day case includes an exact optimisation check."],
  };
  const role = new URLSearchParams(location.search).get("role");
  const key = Object.hasOwn(roles, role) ? role : "all";
  const profile = portfolioProfile(key, "en");
  const highlights = {
    backend: ["sql", "23 s → 582 ms", "Weekly stock query · SQL Server"],
    fullstack: ["workplace", "868 items in 5.3 s", "Batch cache warm-up"],
    data: ["precision", "About +4 pp", "Weekly accuracy · 708 products"],
    planning: ["production-result", "120-day schedule", "At work · CP-SAT"],
  };
  if (key !== "all") {
    const [title, subtitle, intro, problem, example] = roles[key];
    const sub = document.createElement("span");
    sub.textContent = subtitle;
    document.querySelector("h1").replaceChildren(title, document.createElement("br"), sub);
    document.title = "Albert Salmanov — " + title;
    const [anchor, metric, context] = highlights[key];
    const highlight = byId("highlight");
    highlight.href = "#" + anchor;
    highlight.querySelector("strong").textContent = metric;
    highlight.querySelector("span").textContent = context;
    byId("intro").textContent = intro;
    byId("focusTitle").textContent = problem;
    byId("focusText").textContent = example;
    const main = byId(profile.example);
    main.open = true;
    byId("cases").querySelector("h2").after(main);
    document.querySelector('[data-role="' + key + '"]').setAttribute("aria-current", "true");
  }
  byId("resume").href = profile.resume;
  byId("language").href = profile.language;
  const cards = document.querySelector(".cards");
  const selected = orderProjects(cards, [...cards.children], key);
  byId("count").textContent = selected.length;
  const route = portfolioRoute(key, "en");
  const primary = document.querySelector("#forecast .links a");
  primary.href = document.querySelector("#forecast .shot").href = route.href;
  primary.textContent = route.label;
  if (!route.annual) {
    document.querySelector("#forecast p").textContent =
      "Adjust an order and inspect the change from the original forecast. A separate local React editor handles concurrent revisions with FastAPI and SQLite.";
    document.querySelector("#forecast img").src = "forecaster.png";
    document.querySelector("#forecast .stack").textContent = "React · TypeScript · FastAPI · SQLite";
  }
  if (key === "fullstack" || key === "backend")
    linkCase(document.querySelector("#forecast .study-link"), featuredAction(key, "forecast", "en"));
  const [blend, calendar] = orderComparison();
  if (blend && calendar) {
    const show = row => [row.fa, row.bias, row.peak_error].map(n => metricPercent(n, "en")).join(" / ");
    byId("order-comparison").textContent = "Order accuracy / bias / peak error. LightGBM blend " +
      show(blend) + ". Calendar model " + show(calendar) + ".";
  }
  const featured = byId("featured");
  let position = 0;
  function feature(index) {
    position = (index + selected.length) % selected.length;
    const card = selected[position];
    const [first, second] = card.querySelectorAll(".links a");
    const more = card.querySelector('a[href^="cases/"]') || second;
    const [demo, action] = featured.querySelectorAll(".cta a");
    demo.href = first.href;
    demo.textContent = first.textContent.trim() + " ↗";
    linkCase(action, featuredAction(key, card.id, "en") || [more.href, more.textContent.trim()]);
    const preview = featured.querySelector(".screen");
    preview.href = action.href;
    preview.replaceChildren(card.querySelector("img").cloneNode());
    preview.firstChild.loading = "eager";
    featured.querySelector("h2").textContent = card.querySelector("h3").textContent;
    featured.querySelector("p").textContent = position === 0 && key !== "all"
      ? roles[key][3] : card.querySelector("p").textContent;
    featured.querySelector(".stack").textContent = card.querySelector(".stack").textContent;
    featured.querySelectorAll(".counter").forEach(el => {
      el.textContent = String(position + 1).padStart(2, "0") + " / " + String(selected.length).padStart(2, "0");
    });
    featured.hidden = false;
  }
  const [prev, next] = featured.querySelectorAll("button");
  prev.onclick = () => feature(position - 1);
  next.onclick = () => feature(position + 1);
  featured.onkeydown = event => {
    if (event.key === "ArrowLeft") prev.click();
    if (event.key === "ArrowRight") next.click();
  };
  feature(0);
  enableCaseLinks();
})();
