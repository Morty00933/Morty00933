const all = (selector) => [...document.querySelectorAll(selector)];
const select = (buttons, active) =>
  buttons.forEach((b) => b.setAttribute("aria-pressed", b === active));
const filters = all("[data-filter]");
function filter(button) {
  select(filters, button);
  const key = button.dataset.filter;
  const cards = document.querySelector(".cards");
  const projects = [...cards.children];
  const order =
    key === "backend"
      ? ["RAG Chatbot", "Forecaster"]
      : ["Forecaster", "RAG Chatbot", "PPE Review", "Demand Lab"];
  projects.sort(
    (a, b) =>
      order.indexOf(a.querySelector("h3").textContent) -
      order.indexOf(b.querySelector("h3").textContent),
  );
  cards.append(...projects);
  all("article[data-group]").forEach((item) => {
    item.hidden = key !== "all" && !item.dataset.group.split(" ").includes(key);
  });
}
filters.forEach((b) => (b.onclick = () => filter(b)));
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
