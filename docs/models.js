(() => {
  if (typeof scores === "undefined") return;
  const $ = id => document.getElementById(id);
  const number = x => x.toFixed(2).replace(".", ",").replace("-", "−");
  const pct = x => number(100 * x) + "%";
  const signed = x => (x > 0 ? "+" : "") + pct(x);
  const trend = [
    "Повторяю прошлый год с поправкой на изменение объёма за последние 13 недель. Ограничиваю множитель диапазоном 0,7–1,3.",
    "К прошлогоднему объёму с трендом добавляю поправку на изменение сезонного профиля."
  ];
  const byStore = seasonal => "Беру медиану продаж на точку за 12 недель и сезонность. Число точек " +
    (seasonal ? "беру за соответствующий день прошлого года." : "усредняю за четыре недели.");
  const bases = ["годовая медиана с сезонностью", "медиана со сглаженной сезонностью", "медианы по дням недели со сглаженным сезоном", "календарь с поправкой по последним восьми неделям"];
  function explain(i, data) {
    const weight = Math.round(data.weight * 100);
    if (i >= 33) return [
      "Градиентный бустинг, 60 деревьев глубины 5. По истории и календарю прогнозирую каждую неделю напрямую.",
      "Линейная регрессия со штрафом за большие коэффициенты. Использую прошлые объёмы, скользящие средние и календарь.",
      "Бустинг деревьев, 55 итераций. Минимизирую абсолютную ошибку, прогнозирую все 52 недели без подстановки предыдущего прогноза.",
      weight + "% LightGBM и " + (100 - weight) + "% повтора прошлого года. Вес подбираю на 13 неделях внутри истории с шагом 5 п. п.",
      "LightGBM прогнозирует объём категории. Распределяю его между товарами по недавним и прошлогодним долям.",
      "Для редкого спроса беру среднее за 26 недель, для новинок — за четыре. При спаде смешиваю недавний уровень и бустинг, для остальных использую ансамбль."
    ][i - 33];
    if (data === scores.orders) {
      if (i < 12) return "За последние " + [4,8,13,26,39,52][Math.floor(i / 2)] + " нед. беру " +
        (i % 2 ? "медиану для каждого дня недели." : "общую дневную медиану.") + " Учитываю изменение сезона относительно этого окна.";
      if (i < 16) return (i % 2 ? "Годовые медианы по дням недели" : "Общая медиана за год") +
        (i < 14 ? " × сезонный профиль." : " × сглаженный сезонный профиль.");
      if (i < 18) return trend[i - 16];
      if (i < 21) return "Календарь двух лет привожу к уровню заказов за последние " + [4,8,12][i - 18] + " нед.";
      if (i < 24) return "Основа — " + bases[i - 21] + ". В даты событий учитываю исторический подъём заказов.";
      if (i < 29) return [50,70,30,50,30][i - 24] + "% веса даю медианам по дням за четыре недели, остальное — " +
        (i < 27 ? "годовой модели со сглаженной сезонностью." : "модели с календарём событий.");
      return [
        "Поровну смешиваю календарь с поправкой за восемь недель и годовой прогноз по дням недели.",
        "70% веса у календаря с поправкой за восемь недель, 30% у модели с событиями и днями недели.",
        "Усредняю прошлый год с трендом и годовую модель с событиями.",
        "40% веса у последних четырёх недель, по 30% у календаря и модели с событиями."
      ][i - 29];
    }
    if (i === 0) return "Совмещаю одноимённые дни двух прошлых лет, чтобы сохранить годовой рисунок продаж.";
    if (i < 4) return "Среднее за " + [13,26,52][i - 1] + " нед. корректирую с учётом сезонности.";
    if (i === 4) return "У каждого дня недели своя медиана за четыре недели с поправкой на сезон.";
    if (i < 8) return "Основа — " + bases[i - 5] + ". Акции отдельно не добавляю.";
    if (i < 11) return "Основа — " + bases[i - 8] + ". Даты акций повторяю через 364 дня.";
    if (i === 11) return "Сезонный рисунок двух лет масштабирую по последним восьми неделям.";
    if (i < 14) return byStore(i === 13);
    if (i < 16) return trend[i - 14];
    if (i < 19) return [50,70,90][i - 16] + "% веса у прогноза по четырём неделям с акциями, остальное у годовой модели.";
    if (i === 19) return "В акцию использую четыре недели с поправкой на промо, в остальные дни — годовой профиль.";
    if (i < 23) return "В дни акции даю " + [50,70,90][i - 20] + "% веса недавним продажам с поправкой на промо. Остальной вес и все обычные дни отдаю календарю.";
    if (i < 27) return "Основа — " + [bases[2], bases[0], bases[1], bases[3]][i - 23] + ". Подъём добавляю по плановым датам акций.";
    if (i === 27) return "К годовой модели по дням недели добавляю 75% исторического прироста в дни запланированных акций.";
    if (i === 28) return "Прошлогодний объём корректирую на тренд, акции учитываю по новому календарю.";
    if (i < 31) return byStore(i === 30) + " Добавляю эффект запланированных акций.";
    return "На даты акций корректирую " + (i === 31 ? "общую медиану за четыре недели." : "медианы по дням недели за 12 недель.");
  }

  const box = $("results");
  box.innerHTML = '<div class="lab-controls"><label>Сравнение <select aria-label="Набор моделей"><option value="short">Ключевые модели</option><option value="all">Все 39 вариантов</option><option value="ML">ML · 6</option><option value="Математика">Математика · 33</option></select></label><span>По точности ↓</span></div>' +
    '<div class="lab-table"><table aria-label="Ошибки прогнозов"><thead><tr><th>Модель</th><th>FA</th><th>Смещение</th><th>Пики</th></tr></thead><tbody></tbody></table></div>' +
    '<div id="reading" aria-live="polite"></div>';
  const list = box.querySelector("tbody");
  const subset = box.querySelector("select");
  let key = "orders";
  function pick(i) {
    const data = scores[key];
    const row = data.models[i];
    list.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", Number(b.value) === i));
    const status = i === data.selected ? "Выбор для плана" : row.passed ? "Проходит пороги" :
      [row.fa < .9 && "FA ниже 90%", Math.abs(row.bias) > .05 && "Смещение за пределами ±5%"].filter(Boolean).join(" · ");
    $("reading").innerHTML = "<strong>" + row.name + "</strong><div>" + explain(i, data) +
      (row.same ? " На этих данных прогноз совпал с «" + row.same + "»." : "") +
      '</div><div class="lab-caption">' + status + " · MAE " + number(row.mae) + " уп./нед. на товар</div>";
  }
  function show() {
    const data = scores[key];
    const orders = key === "orders";
    const short = orders ? [23,36,35,33,34] : [30,29,36,33,34];
    const ids = data.models.map((m,i) => i).filter(i => subset.value === "short" ? short.includes(i) :
      subset.value === "all" || data.models[i].family === subset.value).sort((a,b) => data.models[b].fa - data.models[a].fa);
    list.replaceChildren();
    for (const i of ids) {
      const row = data.models[i];
      const tr = list.insertRow();
      const button = document.createElement("button");
      button.value = i;
      button.textContent = row.name.replace(" · прямой прогноз", "") + (row.same ? " ≡" : "");
      button.onclick = () => pick(i);
      tr.insertCell().append(button);
      tr.insertCell().textContent = pct(row.fa);
      const bias = tr.insertCell();
      bias.textContent = signed(row.bias);
      if (Math.abs(row.bias) > .05) bias.className = "outside";
      tr.insertCell().textContent = pct(row.peak_error);
    }
    list.parentElement.parentElement.scrollTop = 0;
    pick(ids.includes(data.selected) ? data.selected : ids[0]);
    $("math-note").textContent = orders ? "Медианы за 4–52 недели, сезонность, тренд, дни недели, календарь событий и комбинации этих расчётов." :
      "Средние и медианы, продажи на точку, изменения сети, тренд, прошлые и запланированные акции.";
    const c = data.comparison;
    const reason = orders ? "Модель с событиями точнее, но занижает объём на " + pct(-data.models[23].bias) +
      ". Для плана выбрал ансамбль со смещением " + signed(data.models[36].bias) + ". На пиках у него выше ошибка." :
      "Лучший результат даёт расчёт на точку с сезонным числом магазинов и планом акций. При постоянном числе точек ошибка на пиках ниже, но годовой прогноз менее точен.";
    $("decision").textContent = reason;
    const r = data.routing;
    $("route-comparison").textContent = (orders ? "Заказы" : "Продажи") +
      ". У повтора прошлого года FA " + pct(r.baseline.fa) + ". Общая модель «" +
      data.models[r.model].name + "» дала " + pct(r.common.fa) +
      ". Разных моделей при подборе по товарам — " + r.count + ". Их общая FA составила " +
      pct(r.individual.fa) + ", смещение " + signed(r.individual.bias) + ".";
    $("route-verdict").textContent = orders
      ? "Подбор немного улучшил точность, но недооценка объёма осталась за пределом 5%. Ошибка на пиках выросла с " +
        pct(r.common.peak_error) + " до " + pct(r.individual.peak_error) + ". Для плана заказов такой вариант пока не подходит."
      : "Для продаж оставил бы общую модель. Она точнее и лучше ловит пики. Ошибка на пиках составила " +
        pct(r.common.peak_error) + " против " + pct(r.individual.peak_error) + " при подборе по товарам.";
    $("method").textContent = "У повтора прошлого года FA " + pct(data.baseline) +
      ". Выигрыш выбранного варианта " + number(100*c.delta) + " п. п. (95% интервал от " + number(100*c.low) + " до " + number(100*c.high) + " п. п.). " +
      "Снимок " + scoreVersion + ". На этом же периоде выбирал модель. Для проверки на новых данных нужен следующий год.";
  }
  subset.onchange = show;
  const buttons = document.querySelectorAll("#models [data-target]");
  buttons.forEach(b => b.onclick = () => {
    key = b.dataset.target;
    buttons.forEach(btn => btn.setAttribute("aria-pressed", b === btn));
    show();
  });
  show();
})();
