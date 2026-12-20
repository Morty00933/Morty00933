function portfolioRoute(role, language = "ru") {
  const annual = role === "all" || role === "data";
  return {
    annual,
    href: "https://morty00933.github.io/forecaster/" + (annual ? "#lab" : "#plan"),
    label: language === "en"
      ? annual ? "Compare models" : "Open order plan"
      : annual ? "Сравнить модели" : "Открыть план заказов",
  };
}

const portfolioRoles = {
  backend: { example: "indexing", first: ["rag", "forecast", "speech"] },
  fullstack: { example: "versions", first: ["forecast", "ppe"] },
  data: { example: "accuracy", first: ["forecast", "demand"] },
  planning: { example: "schedule", first: ["production", "supply"] },
};

function portfolioProfile(key, language = "ru") {
  const known = Object.hasOwn(portfolioRoles, key);
  const en = language === "en";
  const landing = en ? "./" : "en.html";
  return {
    ...(known ? portfolioRoles[key] : { example: "accuracy", first: [] }),
    resume: "Albert-Salmanov" + (known ? "-" + key : "") + (en ? "-en" : "") + ".pdf",
    language: landing + (known ? "?role=" + key : ""),
  };
}

function featuredAction(key, id, language = "ru") {
  const en = language === "en";
  if (id === "forecast") {
    if (key === "backend") return ["https://github.com/Morty00933/forecaster/blob/main/review/test_api.py",
      en ? "Concurrent write test" : "Тест одновременной записи"];
    if (key === "fullstack") return ["#versions", en ? "Two conflicting edits" : "Конфликт правок"];
    if (key === "data") return ["#accuracy", en ? "Compare peak errors" : "Ошибки на пиках"];
    if (key === "all") return [en ? "cases/forecaster-en.html" : "#models",
      en ? "Model selection" : "Модели и эксперименты"];
  }
  if (key === "backend" && id === "rag") return ["#indexing", en ? "Queue failures" : "API и сбои очереди"];
  if (key === "planning" && id === "production") return ["#schedule", en ? "Batch priorities" : "Приоритеты партий"];
  return null;
}

function linkCase(button, action) {
  const [href, label] = action;
  button.href = href;
  button.textContent = label;
}

function enableCaseLinks() {
  const open = (hash) => {
    const target = document.getElementById(hash.slice(1));
    if (target?.tagName === "DETAILS") target.open = true;
  };
  document.addEventListener("click", event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && !event.ctrlKey && !event.metaKey && !event.shiftKey) open(anchor.hash);
  });
  window.addEventListener("hashchange", () => open(location.hash));
  open(location.hash);
}

function orderComparison() {
  if (typeof scores === "undefined" || !Array.isArray(scores?.orders?.models)) return [];
  const rows = ["Ансамбль · LightGBM и прошлый год", "События · дни недели"]
    .map(name => scores.orders.models.find(model => model.name === name));
  return rows.every(row => [row?.fa, row?.bias, row?.peak_error].every(Number.isFinite)) ? rows : [];
}

function metricPercent(value, language) {
  return (value * 100).toLocaleString(language, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).replace("-", "−") + "%";
}

function orderProjects(cards, projects, key) {
  const { first } = portfolioProfile(key);
  const rank = item => first.includes(item.id) ? first.indexOf(item.id) : first.length;
  cards.append(...[...projects].sort((a, b) => rank(a) - rank(b)));
  projects.forEach(item => {
    item.hidden = key !== "all" && !item.dataset.group.split(" ").includes(key);
  });
  return [...cards.children].filter(card => !card.hidden);
}
