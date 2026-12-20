const all = (selector) => [...document.querySelectorAll(selector)];
const select = (buttons, active) =>
  buttons.forEach((b) => b.setAttribute("aria-pressed", b === active));
const filters = all("[data-filter]");
const cards = document.querySelector(".cards");
const projects = [...cards.children];
const cases = all("#cases details");
const heading = document.querySelector(".role");
const intro = document.querySelector("#intro");
const forecast = document.querySelector("#forecast p");
const roles = {
  all: {
    title: heading.textContent, intro: intro.textContent.trim(),
    headline: ["Разработка и аналитика", "систем планирования"],
    result: ["kaggle", "Kaggle · Серебро", "60 из 3 462 команд"],
    description: forecast.textContent.trim(),
  },
  backend: {
    title: "Python Backend-разработчик",
    headline: ["Python Backend", "API и фоновые задачи"],
    result: ["sql", "23 с → 582 мс", "Остатки за неделю · SQL Server"],
    intro: "Создаю API на FastAPI, выношу долгие операции в Celery и проверяю, что произойдёт при сбое очереди или одновременной записи.",
    note: "Как клиент узнаёт о сбое при индексации документа и когда можно запросить результат.",
    action: "Разобрать ответы API",
    description: "В редакторе плана на FastAPI и SQLite проверяю версию при записи. Если два пользователя правят один день, сервер сохраняет первую правку и сообщает второму о конфликте.",
  },
  fullstack: {
    title: "Fullstack-разработчик",
    headline: ["Fullstack-разработчик", "Python, React и TypeScript"],
    result: ["workplace", "868 карточек за 5,3 с", "Пакетный прогрев данных"],
    intro: "Разрабатываю интерфейсы на React и TypeScript и серверную часть на Python. Связываю действия пользователя с проверками API и историей изменений.",
    note: "Две вкладки, один план и две разные правки. Показываю, как редактор сохраняет черновик при конфликте версий.",
    action: "Посмотреть редактор",
    description: "Прогнозист выбирает модель и меняет план на конкретный день. Для совместной работы сделал отдельный редактор на React и FastAPI с историей правок и проверкой версии.",
  },
  data: {
    title: "Аналитик по прогнозированию и планированию спроса",
    headline: ["Прогнозирование спроса", "и планирование заказов"],
    result: ["precision", "Около +4 п. п.", "Недельная точность · 708 товаров"],
    intro: "Сравниваю CatBoost, LightGBM и Ridge с календарными моделями и медианами. Проверяю, какой прогноз точнее на пиках и где теряется объём за год.",
    note: "Как выбрать модель на 52 недели, если одна точнее на пиках, а другая лучше оценивает общий объём заказов.",
    action: "Сравнить модели",
    description: "Сравниваю по 39 вариантов прогноза продаж и заказов на 762 учебных товарах. В лаборатории можно изучить признаки ML, смешать два прогноза и проверить выбор модели на следующих неделях.",
    related: "planning",
  },
  planning: {
    title: "Системный аналитик · производство и запасы",
    headline: ["Системный аналитик", "производство и запасы"],
    result: ["production-result", "План на 120 дней", "Рабочий проект · CP-SAT"],
    intro: "Перевожу правила пополнения и производства в требования к системе. Проверяю на контрольных примерах сроки поставки, размер партии и переходящие остатки.",
    note: "Две камеры, пять дней, один ремонт. Как выбрать день остановки, чтобы выполнить приоритетные заказы?",
    action: "Составить расписание",
    description: "Разделил прогноз заказов, план выпуска и пополнение по продажам. В рабочем плане можно уточнить объём на день и проверить, как изменится потребность в выпуске.",
    related: "data",
  },
};

const featured = document.querySelector("#featured");
const screenButton = featured.querySelector(".screen");
const blurbs = {
  kitchen: "Соберите меню из 18 рецептов. При расчёте покупок общий запас вычитается один раз, даже если блюда выбраны в разных вкладках.",
  forecast: "Два пользователя меняют один план. Локальный редактор сохраняет черновик при конфликте версий.",
  rag: "Что происходит с файлом после ответа 202? В локальной версии FastAPI ставит задачу в очередь Celery.",
  ppe: "Проверка видео с камер. Несколько кадров одного нарушения объединяются в эпизод.",
  demand: "Четыре модели прогноза заказов. Разбор ошибок по дням, календарь акций и недельный профиль.",
  supply: "Расчёт заказа с учётом остатков, ожидаемых поставок и размера упаковки.",
  production: "Учебный план на 28 дней. Почему загрузка камер растёт, а заказов вовремя отгружают меньше?",
  speech: "Попробуйте распознать запись в браузере или откройте готовый пример. Нажмите на реплику и выгрузите субтитры.",
  support: "Проверьте три черновика ответа. Один можно принять, второй придётся исправить, третий требует специалиста.",
  fraud: "Измените порог Isolation Forest и проверьте, какие из 120 учебных транзакций попадут на проверку.",
  churn: "Выберите порог риска оттока и проверьте по SHAP, какие признаки повлияли на оценку конкретного клиента.",
};
let selection = [], position = 0;
function feature(index) {
  position = (index + selection.length) % selection.length;
  const item = selection[position];
  const id = item.id;
  const key = document.querySelector('[data-filter][aria-pressed="true"]').dataset.filter;
  const number = (n) => String(n).padStart(2, "0");
  all(".counter").forEach((el) => { el.textContent = number(position + 1) + " / " + number(selection.length); });
  featured.querySelector("h2").textContent = item.querySelector("h3").textContent;
  featured.querySelector("p").textContent = id === "forecast" && (key === "data" || key === "all")
    ? "39 вариантов прогноза заказов. Какая модель точнее в пиковые недели и какая лучше сохраняет годовой объём?"
    : blurbs[id];
  featured.querySelector(".stack").textContent = item.querySelector(".stack").textContent;
  const img = item.querySelector("img");
  const preview = screenButton.querySelector("img");
  preview.src = img.src;
  preview.alt = img.alt;
  screenButton.setAttribute("aria-label", "Увеличить изображение. " + img.alt);
  screenButton.onclick = () => item.querySelector(".links button[data-gallery], .shot.diagram").click();
  const tour = item.querySelector("[data-tour]");
  const watch = document.querySelector("#watch-featured");
  watch.hidden = !tour;
  if (tour) watch.textContent = tour.textContent;
  watch.onclick = tour ? () => watchTour(tour) : null;
  const [main, more] = all("#featured .cta a");
  const [first, second] = item.querySelectorAll(".links a");
  const study = item.querySelector('a[href^="cases/"]');
  main.href = first.href;
  main.textContent = first.textContent.trim() + " ↗";
  more.href = (study || second).href;
  more.textContent = study ? "Архитектура" : second.textContent.trim() + " ↗";
  const action = featuredAction(key, id);
  if (action) linkCase(more, action);
  featured.hidden = false;
}
const [backward, forward] = all(".arrows button");
backward.onclick = () => feature(position - 1);
forward.onclick = () => feature(position + 1);
featured.onkeydown = (event) => {
  if (event.key === "ArrowLeft") backward.click();
  if (event.key === "ArrowRight") forward.click();
};
const menu = document.querySelector("#menu");
function toggleNav(open) {
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleNav(menu.getAttribute("aria-expanded") !== "true");
document.querySelector("#nav").onclick = () => toggleNav(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggleNav(false);
    menu.focus();
  }
});

function filter(button) {
  select(filters, button);
  const key = button.dataset.filter;
  const role = { ...roles[key], ...portfolioProfile(key) };
  const [line, subline] = role.headline;
  const subtitle = document.createElement("span");
  subtitle.textContent = subline;
  document.querySelector("h1").replaceChildren(line, document.createElement("br"), subtitle);
  const [anchor, metric, context] = role.result;
  const highlight = document.querySelector("#highlight");
  highlight.href = "#" + anchor;
  highlight.querySelector("strong").textContent = metric;
  highlight.querySelector("span").textContent = context;
  const resume = document.querySelector("#resume");
  resume.href = role.resume;
  resume.setAttribute("aria-label", "Скачать резюме в PDF · " + role.title);
  selection = orderProjects(cards, projects, key);
  document.querySelector("#count").textContent = selection.length;
  heading.textContent = role.title;
  intro.textContent = role.intro;
  document.title = "Альберт Сальманов — " + role.title;
  forecast.textContent = role.description;
  const { annual, href, label } = portfolioRoute(key);
  document.querySelector("#language").href = role.language;
  document.querySelector("#models").hidden = !annual;
  document.querySelector("#forecast .stack").textContent = annual
    ? "CatBoost · LightGBM · Ridge · Календарные модели" : "Python · FastAPI · React · TypeScript";
  const link = document.querySelector("#forecast .links a");
  link.href = document.querySelector("#forecast .shot").href = href;
  link.textContent = label;
  const study = document.querySelector("#forecast .study-link");
  linkCase(study, key === "fullstack" || key === "backend" ? featuredAction(key, "forecast") : ["cases/forecaster.html", "Разбор модели"]);
  const image = document.querySelector("#forecast img");
  image.src = annual ? "annual.png" : "forecaster.png";
  image.alt = annual ? "Годовое сравнение прогнозов" : "График заказов и план по дням в Forecaster";
  const focus = document.querySelector("#focus");
  focus.hidden = key === "all";
  const related = document.querySelector("#related");
  related.hidden = !role.related;
  document.querySelector("#rules-link").hidden = key !== "planning";
  if (!focus.hidden) {
    document.querySelector("#focus-note").textContent = role.note;
    const link = document.querySelector("#focus-link");
    link.href = "#" + role.example;
    link.textContent = role.action;
    if (role.related) {
      related.href = "?role=" + role.related;
      related.textContent = roles[role.related].title + " →";
    }
  }
  feature(0);
  const main = document.getElementById(role.example);
  document.querySelector("#cases").append(main, ...cases.filter((item) => item !== main));
  cases.forEach((item) => { item.open = item === main; });
}
let active;
function restore() {
  const key = new URLSearchParams(location.search).get("role");
  const button = filters.find((b) => b.dataset.filter === key) || filters.find((b) => b.dataset.filter === "all");
  if (active !== button) filter(button);
  active = button;
  const target = cases.find(item => "#" + item.id === location.hash);
  if (target) target.open = true;
}
filters.forEach((button) => {
  button.onclick = () => {
    const url = new URL(location.href);
    if (button.dataset.filter === "all") url.searchParams.delete("role");
    else url.searchParams.set("role", button.dataset.filter);
    url.hash = button.dataset.filter === "all" ? "catalog" : "";
    if (url.href !== location.href) history.pushState(null, "", url);
    restore();
    if (url.hash) document.querySelector(url.hash).scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  };
});
window.addEventListener("popstate", restore);
enableCaseLinks();

const batchForm = document.querySelector("#batch-form");
function calculateBatch() {
  const result = document.querySelector("#batch-result");
  if (!batchForm.checkValidity()) {
    result.textContent = "Введите целые числа от 0 до 1 000 000. Размер партии — от 1.";
    return;
  }
  const value = (name) => batchForm.elements.namedItem(name).valueAsNumber;
  const size = value("size");
  let stock = value("stock");
  const days = [["Пн", value("mon")], ["Вт", value("tue")]];
  const lines = days.map(([day, plan]) => {
    const before = stock;
    const batches = Math.ceil(Math.max(0, plan - stock) / size);
    const made = batches * size;
    stock += made - plan;
    return `<tr><th scope="row">${day}</th><td>${batches}</td><td>${made}</td>
      <td>${before} + ${made} − ${plan} = <strong>${stock}</strong></td></tr>`;
  });
  result.innerHTML = `<table><thead><tr><th>День</th><th>Партий</th><th>Выпуск</th>
    <th>Остаток к вечеру</th></tr></thead><tbody>${lines.join("")}</tbody></table>`;
}
batchForm.oninput = calculateBatch;
batchForm.onsubmit = (event) => event.preventDefault();
batchForm.onreset = () => requestAnimationFrame(calculateBatch);
calculateBatch();


const options = all(".choice button");
function show(i) {
  select(options, options[i]);
  const row = orderComparison()[i];
  if (!row) {
    document.querySelector("#result").textContent = "Нет данных для сравнения. Обновите страницу или откройте методику.";
    return;
  }
  const [fa, bias, peak] = [row.fa, row.bias, row.peak_error].map(value => metricPercent(value, "ru"));
  const note = i === 0
    ? "Выбрал ансамбль для годового объёма. Он укладывается в пределы ±5% по смещению, но сильнее ошибается на пиках."
    : "Календарная модель точнее на пиках. За год объём занижен больше чем на 5%, поэтому для общего плана я её не выбрал.";
  document.querySelector("#result").innerHTML =
    '<div class="metrics"><span>Точность FA<b>' +
    fa +
    "</b></span><span>Смещение BIAS<b>" +
    bias +
    "</b></span><span>Ошибка на пиках<b>" +
    peak +
    "</b></span></div><p>" +
    note +
    "</p>";
}
options.forEach((b, i) => (b.onclick = () => show(i)));
show(0);
const dialog = document.querySelector("#tour");
const video = dialog.querySelector("video");
function watchTour(button) {
  const item = button.closest("article");
  dialog.setAttribute("aria-label", "Обзор " + item.querySelector("h3").textContent);
  video.setAttribute("aria-label", button.dataset.summary);
  video.poster = item.querySelector("img").src;
  if (video.getAttribute("src") !== button.dataset.tour) {
    video.replaceChildren();
    if (button.dataset.captions) {
      for (const [srclang, label] of [["ru", "Русский"], ["en", "English"]]) {
        const track = document.createElement("track");
        track.kind = "subtitles";
        track.srclang = srclang;
        track.label = label;
        track.src = "captions/" + button.dataset.captions + "." + srclang + ".vtt";
        video.append(track);
      }
    }
    video.src = button.dataset.tour;
  }
  dialog.showModal();
  video.currentTime = 0;
  video.play().catch(() => (video.controls = true));
}
for (const button of all("[data-tour]")) {
  button.onclick = () => watchTour(button);
}
dialog.onclose = () => video.pause();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};

const gallery = document.querySelector("#gallery");
const pager = gallery.querySelector(".pager");
const picture = gallery.querySelector("img");
let slides = [];
let current = 0;
function displaySlide(index) {
  current = (index + slides.length) % slides.length;
  [picture.src, picture.alt] = slides[current];
  pager.hidden = slides.length === 1;
  pager.querySelector("span").textContent =
    (current + 1) + " / " + slides.length + " · " + picture.alt;
}
for (const project of all(".cards article")) {
  const shot = project.querySelector(".shot");
  const img = shot.querySelector("img");
  const name = project.querySelector("h3").textContent;
  const images = [[img.getAttribute("src"), img.alt]];
  if (project.id === "forecast") {
    images.push(["plan-edit.png", "Редактирование плана по дням"],
      ["catalog.png", "Тёмная тема и дерево товаров"], ["annual.png", "Годовой прогноз"], ["supply.png", "Пополнение"],
      ["production.png", "План производства"]);
  }
  if (project.id === "rag") images.push(["rag.svg", "Обработка документа в локальной версии"]);
  if (project.id === "demand") {
    images.push(
      ["demand-day.png", "Сравнение факта и прогноза за выбранный день"],
      ["demand-models.png", "Четыре модели на 56 днях проверки"],
      ["demand-promo.png", "Прогноз с акцией и без неё"],
      ["demand-week.png", "Профиль недели без акций"],
    );
  }
  function openGallery() {
    gallery.querySelector("strong").textContent = name;
    const start = images.findIndex(([src]) => src === img.getAttribute("src"));
    slides = images.slice(start).concat(images.slice(0, start));
    displaySlide(0);
    gallery.showModal();
  }
  if (shot.classList.contains("diagram")) {
    shot.setAttribute("aria-haspopup", "dialog");
    shot.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      openGallery();
    };
  } else {
    const button = document.createElement("button");
    button.textContent = images.length > 1 ? "Экраны · " + images.length : img.src.endsWith(".svg") ? "Схема" : "Скриншот";
    button.setAttribute("aria-label", button.textContent + " · " + name);
    button.setAttribute("aria-haspopup", "dialog");
    button.dataset.gallery = project.id;
    button.onclick = openGallery;
    project.querySelector(".links").append(button);
  }
}
gallery.querySelector("#prev").onclick = () => displaySlide(current - 1);
gallery.querySelector("#next").onclick = () => displaySlide(current + 1);
gallery.onkeydown = (event) => {
  if (event.key === "ArrowLeft") displaySlide(current - 1);
  if (event.key === "ArrowRight") displaySlide(current + 1);
};
gallery.onclick = (event) => {
  if (event.target === gallery) gallery.close();
};

restore();
