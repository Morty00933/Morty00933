const all = (selector) => [...document.querySelectorAll(selector)];
const select = (buttons, active) =>
  buttons.forEach((b) => b.setAttribute("aria-pressed", b === active));
const filters = all("[data-filter]");
function filter(button) {
  select(filters, button);
  const key = button.dataset.filter;
  const cards = document.querySelector(".cards");
  const projects = [...cards.children];
  const first = key === "backend" ? "RAG Chatbot" : "Forecaster";
  const rank = (item) => item.querySelector("h3").textContent === first ? 0 : 1;
  projects.sort((a, b) => rank(a) - rank(b));
  cards.append(...projects);
  all("article[data-group]").forEach((item) => {
    item.hidden = key !== "all" && !item.dataset.group.split(" ").includes(key);
  });
  document.querySelector("#count").textContent = projects.filter((p) => !p.hidden).length;
}
filters.forEach((b) => {
  b.onclick = () => {
    filter(b);
    const url = new URL(location.href);
    if (b.dataset.filter === "all") url.searchParams.delete("role");
    else url.searchParams.set("role", b.dataset.filter);
    url.hash = "projects";
    history.replaceState(null, "", url);
  };
});
const initial = filters.find(
  (b) => b.dataset.filter === new URLSearchParams(location.search).get("role"),
);
filter(initial || filters[0]);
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
const dialog = document.querySelector("dialog");
const video = document.querySelector("video");
document.querySelector("#watch").onclick = () => {
  dialog.showModal();
  video.currentTime = 0;
  video.play().catch(() => (video.controls = true));
};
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
  if (name === "Forecaster") {
    images.push(["annual.png", "Годовой прогноз"], ["supply.png", "Пополнение"],
      ["production.png", "План производства"]);
  }
  function openGallery() {
    gallery.querySelector("strong").textContent = name;
    slides = images;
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
