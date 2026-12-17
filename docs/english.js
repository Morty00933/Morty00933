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
    backend: ["Python backend", "APIs and background jobs", "rag",
      "I build APIs in FastAPI and use Celery for long-running work. My tests cover queue failures and concurrent writes.",
      "What does a 202 response guarantee?",
      "Follow a document from upload to its searchable index. See how the API reports a broker outage without exposing connection details."],
    fullstack: ["Full-stack development", "Python, React and TypeScript", "forecast",
      "I design interfaces and backend services for people making decisions about orders and production.",
      "Two tabs, one shared plan",
      "Follow a manual edit through a version check. In the local editor a conflict keeps the second user’s draft available for review."],
    data: ["Demand forecasting", "Model selection and validation", "forecast",
      "I compare historical baselines and machine learning models using separate targets for orders and sales.",
      "When does 91.18% beat 92.01%?",
      "On 762 synthetic products the more accurate model underestimated orders by 6.51%. I chose the blend with −0.89% bias and checked how much peak accuracy it cost."],
    planning: ["Planning systems", "Requirements and scheduling", "production",
      "I translate business rules into testable inventory balances, batch sizes, production schedules and delivery constraints.",
      "What if a chamber closes for repairs?",
      "Reschedule a batch, compare the cost and inspect orders that miss their dispatch dates. A separate five-day case includes an exact optimisation check."],
  };
  const key = new URLSearchParams(location.search).get("role");
  if (!Object.hasOwn(roles, key)) return;
  const [title, subtitle, project, intro, problem, example] = roles[key];
  const sub = document.createElement("span");
  sub.textContent = subtitle;
  document.querySelector("h1").replaceChildren(title, document.createElement("br"), sub);
  document.title = "Albert Salmanov — " + title;
  byId("intro").textContent = intro;
  byId("focusTitle").textContent = problem;
  byId("focusText").textContent = example;
  byId("resume").href = "Albert-Salmanov-" + key + ".pdf";
  byId("language").href = "./?role=" + key + "#projects";
  document.querySelectorAll("[data-role]").forEach(link => {
    link.setAttribute("aria-current", link.dataset.role === key);
  });
  const cards = document.querySelector(".cards");
  cards.prepend(byId(project));
  for (const card of cards.children) card.hidden = !card.dataset.group.split(" ").includes(key);
  byId("count").textContent = cards.querySelectorAll("article:not([hidden])").length;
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
})();
