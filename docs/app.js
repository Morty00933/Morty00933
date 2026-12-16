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
    example: "accuracy", description: forecast.textContent.trim(),
  },
  backend: {
    title: "Python Backend-разработчик",
    headline: ["Python Backend", "API и фоновые задачи"],
    result: ["sql", "23 с → 582 мс", "Остатки за неделю · SQL Server"],
    intro: "Создаю API на FastAPI, выношу долгие операции в Celery и проверяю, что произойдёт при сбое очереди или одновременной записи.",
    note: "Как клиент узнаёт о сбое при индексации документа и когда можно запросить результат.",
    example: "indexing", action: "Разобрать ответы API", first: ["rag", "forecast", "speech"],
    description: "В редакторе плана на FastAPI и SQLite проверяю версию при записи. Если два пользователя правят один день, сервер сохраняет первую правку и сообщает второму о конфликте.",
  },
  fullstack: {
    title: "Fullstack-разработчик",
    headline: ["Fullstack-разработчик", "Python, React и TypeScript"],
    result: ["workplace", "868 карточек за 5,3 с", "Пакетный прогрев данных"],
    intro: "Разрабатываю интерфейсы на React и TypeScript и серверную часть на Python. Связываю действия пользователя с проверками API и историей изменений.",
    note: "Две вкладки, один план и две разные правки. Показываю, как редактор сохраняет черновик при конфликте версий.",
    example: "versions", action: "Посмотреть редактор", first: ["forecast", "ppe"],
    description: "Прогнозист выбирает модель и меняет план на конкретный день. Для совместной работы сделал отдельный редактор на React и FastAPI с историей правок и проверкой версии.",
  },
  data: {
    title: "Аналитик по прогнозированию и планированию спроса",
    headline: ["Прогнозирование спроса", "и планирование заказов"],
    result: ["precision", "Около +4 п. п.", "Недельная точность · 708 товаров"],
    intro: "Сравниваю прогнозы продаж и заказов с фактом по товарам и неделям. Проверяю смещение, промоакции и ошибки на пиках спроса.",
    note: "Как выбрать модель на 52 недели, если одна точнее на пиках, а другая лучше оценивает общий объём заказов.",
    example: "accuracy", action: "Сравнить модели", first: ["forecast", "demand"],
    description: "На 762 вымышленных товарах сравниваю по 39 вариантов прогноза отдельно для продаж и заказов. В годовом отчёте можно проверить точность и смещение по неделям.",
    related: "planning",
  },
  planning: {
    title: "Аналитик систем планирования",
    headline: ["Аналитик систем", "планирования"],
    result: ["production-result", "План на 120 дней", "Загрузка термокамер · CP-SAT"],
    intro: "Перевожу правила пополнения и производства в требования к системе. Проверяю на контрольных примерах сроки поставки, размер партии и переходящие остатки.",
    note: "Две камеры, пять дней, один ремонт. Как выбрать день остановки, чтобы выполнить приоритетные заказы?",
    example: "schedule", action: "Составить расписание", first: ["production", "supply"],
    description: "Разделил прогноз заказов, план выпуска и пополнение по продажам. В рабочем плане можно уточнить объём на день и проверить, как изменится потребность в выпуске.",
    related: "data",
  },
};

const featured = document.querySelector("#featured");
const screenButton = featured.querySelector(".screen");
const blurbs = {
  forecast: "Правки плана по дням. Проверка версий доступна в локальном редакторе.",
  rag: "Поиск по документам с фрагментами текста для проверки ответа.",
  ppe: "Проверка видео с камер. Несколько кадров одного нарушения объединяются в эпизод.",
  demand: "Четыре модели прогноза заказов. Разбор ошибок по дням, календарь акций и недельный профиль.",
  supply: "Расчёт заказа с учётом остатков, ожидаемых поставок и размера упаковки.",
  production: "План на неделю с округлением до целых партий и переносом остатков.",
  speech: "Фоновая обработка аудиозаписей с разбивкой по времени и репликам.",
  support: "Карточка обращения с черновиком ответа для оператора.",
  fraud: "Поиск аномальных операций в потоке событий.",
  churn: "Оценка риска оттока клиентов и выбор порога для работы с группой риска.",
};
let selection = [], position = 0;
function feature(index) {
  position = (index + selection.length) % selection.length;
  const item = selection[position];
  const id = item.id;
  const key = document.querySelector('[data-filter][aria-pressed="true"]').dataset.filter;
  const example = {
    forecast: key === "planning" ? "batches" : key === "data" || key === "all" ? "accuracy" : "versions",
    production: key === "planning" ? "schedule" : "batches", rag: "indexing", ppe: "episodes",
  }[id];
  const number = (n) => String(n).padStart(2, "0");
  all(".counter").forEach((el) => { el.textContent = number(position + 1) + " / " + number(selection.length); });
  featured.querySelector("h2").textContent = item.querySelector("h3").textContent;
  featured.querySelector("p").textContent = id === "forecast" && (key === "data" || key === "all")
    ? "39 вариантов прогноза заказов на 52 недели. Сравнение на учебных данных."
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
  watch.onclick = tour ? () => watchTour(tour) : null;
  const [main, more] = all("#featured .cta a");
  const [first, second] = item.querySelectorAll(".links a");
  main.href = first.href;
  main.textContent = first.textContent.trim() + " ↗";
  more.href = example ? "#" + example : second.href;
  more.textContent = example ? "Разбор проекта" : second.textContent.trim() + " ↗";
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
  const role = roles[key];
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
  resume.href = "Albert-Salmanov" + (key === "all" ? "" : "-" + key) + ".pdf";
  resume.setAttribute("aria-label", "Скачать резюме в PDF · " + role.title);
  const first = role.first || [];
  const rank = (item) => first.includes(item.id) ? first.indexOf(item.id) : first.length;
  cards.append(...[...projects].sort((a, b) => rank(a) - rank(b)));
  projects.forEach((item) => {
    item.hidden = key !== "all" && !item.dataset.group.split(" ").includes(key);
  });
  document.querySelector("#count").textContent = projects.filter((p) => !p.hidden).length;
  heading.textContent = role.title;
  intro.textContent = role.intro;
  document.title = "Альберт Сальманов — " + role.title;
  forecast.textContent = role.description;
  const annual = key === "data" || key === "all";
  all("#forecast a").forEach((a) => {
    if (a.hostname === "morty00933.github.io") a.hash = annual ? "lab" : "plan";
  });
  const image = document.querySelector("#forecast img");
  image.src = annual ? "annual.png" : "forecaster.png";
  image.alt = annual ? "Годовое сравнение прогнозов" : "График заказов и план по дням в Forecaster";
  const focus = document.querySelector("#focus");
  focus.hidden = key === "all";
  if (!focus.hidden) {
    document.querySelector("#focus-note").textContent = role.note;
    const link = document.querySelector("#focus-link");
    link.href = "#" + role.example;
    link.textContent = role.action;
    const related = document.querySelector("#related");
    related.hidden = !role.related;
    if (role.related) {
      related.href = "?role=" + role.related + "#projects";
      related.textContent = roles[role.related].title + " →";
    }
  }
  selection = [...cards.children].filter((card) => !card.hidden);
  feature(0);
  const main = document.getElementById(role.example);
  document.querySelector("#cases").append(main, ...cases.filter((item) => item !== main));
  cases.forEach((item) => { item.open = item === main; });
}
function openCase() {
  const target = cases.find((item) => "#" + item.id === location.hash);
  if (target) target.open = true;
}
let active;
function restore() {
  const key = new URLSearchParams(location.search).get("role");
  const button = filters.find((b) => b.dataset.filter === key) || filters.find((b) => b.dataset.filter === "all");
  if (active !== button) filter(button);
  active = button;
  openCase();
}
filters.forEach((button) => {
  button.onclick = () => {
    const url = new URL(location.href);
    url.searchParams.set("role", button.dataset.filter);
    url.hash = button.dataset.filter === "all" ? "catalog" : "projects";
    if (url.href !== location.href) history.pushState(null, "", url);
    restore();
    document.querySelector(url.hash).scrollIntoView({ behavior: "instant" });
  };
});
window.addEventListener("popstate", restore);
window.addEventListener("hashchange", openCase);
document.querySelector("#focus-link").onclick = (event) => {
  document.getElementById(event.currentTarget.hash.slice(1)).open = true;
};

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

const scheduler = document.querySelector("#schedule-form");
function renderSchedule() {
  const out = document.querySelector("#schedule-output");
  if (!scheduler.checkValidity()) {
    out.textContent = "Укажите целое число партий А от 0 до 10 и Б от 0 до 5.";
    return;
  }
  const { short, long, repair } = scheduler.elements;
  const a = short.valueAsNumber, b = long.valueAsNumber;
  const plan = typeof schedules !== "undefined" && schedules[[a, b, repair.value].join("-")];
  if (!plan) {
    out.textContent = "Не удалось загрузить расписание. Обновите страницу.";
    return;
  }
  const cells = { A: "А", B: "Б 1/2", b: "Б 2/2", X: "Ремонт", ".": "—" };
  const done = (code) => [...plan.join("")].filter((c) => c === code).length;
  const missed = [a - done("A"), b - done("B")];
  const deficit = missed.map((n, i) => n ? ["А", "Б"][i] + " — " + n : "").filter(Boolean);
  const summary = a + b === 0 ? "Заказ пуст. Выпуск не требуется."
    : deficit.length ? "Не успеем к пятнице. Осталось партий " + deficit.join(", ") + "."
    : "Все партии будут готовы к пятнице.";
  const body = plan.map((row, i) => '<tr><th scope="row">№ ' + (i + 1) + '</th>'
    + [...row].map(c => '<td class="slot-' + c + '">' + cells[c] + '</td>').join("") + '</tr>');
  out.innerHTML = '<table aria-label="Загрузка камер по дням"><thead><tr><th>Камера</th>'
    + "<th>Пн</th><th>Вт</th><th>Ср</th><th>Чт</th><th>Пт</th></tr></thead><tbody>"
    + body.join("") + '</tbody></table><p><strong>Выпуск ' + (done("A") + done("B"))
    + ' из ' + (a + b) + '.</strong> ' + summary + '</p>';
}
scheduler.oninput = renderSchedule;
scheduler.onsubmit = (e) => e.preventDefault();
scheduler.onreset = () => requestAnimationFrame(renderSchedule);
renderSchedule();

const options = all(".choice button");
const rows = [
  [
    "91,18%",
    "−0,89%",
    "21,40%",
    "Для общего плана я выбрал ансамбль. На каждые 10 000 заказанных упаковок он недооценил объём примерно на 89. На пиках его ошибка выше.",
  ],
  [
    "92,01%",
    "−6,51%",
    "12,44%",
    "Эта модель точнее на пиках, но на каждые 10 000 упаковок недосчиталась примерно 651. Для общего плана такое отклонение выходит за пределы 5%.",
  ],
];
function show(i) {
  select(options, options[i]);
  const [fa, bias, peak, note] = rows[i];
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
    button.textContent = images.length > 1 ? "Экраны · " + images.length : "Скриншот";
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
