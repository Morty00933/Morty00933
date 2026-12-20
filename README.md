# Альберт Сальманов

[English](README.en.md) · [Портфолио](https://morty00933.github.io/Morty00933/) · Казань · [Telegram](https://t.me/MortySA) · [Электронная почта](mailto:albertsa00933@gmail.com)

Разрабатываю сервисы на Python и интерфейсы на React для розницы и производства. Веду ежедневный прогноз заказов примерно для 600 товаров.

[Python Backend](https://morty00933.github.io/Morty00933/?role=backend) · [Fullstack](https://morty00933.github.io/Morty00933/?role=fullstack) · [Прогнозирование спроса](https://morty00933.github.io/Morty00933/?role=data) · [Системный анализ и планирование](https://morty00933.github.io/Morty00933/?role=planning)

**[Модели и эксперименты в Forecaster](https://morty00933.github.io/Morty00933/?role=data)**

На 762 учебных товарах сравнил прогнозы заказов и продаж на 52 недели. Для каждой задачи проверил 33 математических варианта и 6 вариантов с ML.

- [Машинное обучение](https://github.com/Morty00933/forecast-ml) — CatBoost, LightGBM, Ridge, ансамбль с прошлым годом, прогноз по категориям и выбор метода по активности. Отдельно проверил AutoGluon, Chronos и NHITS на восьми рядах.
- [Математика](https://github.com/Morty00933/forecast-math) — медианы по дням недели, тренд, сезонные профили, перенос акций и расчёт продаж на магазин.
- [Выбор модели](experiments/) — календарная модель дала точность 92,01%, но занизила заказы на 6,51%. Для годового плана выбрал ансамбль LightGBM с прошлым годом. При точности 91,17% его смещение составило −1,01%. Ошибка на пиках выросла с 12,44% до 21,44%. Модель выбрана на этом же периоде, нужна проверка на новых данных.

**Архитектура и решения** · [Прогноз](https://morty00933.github.io/Morty00933/cases/forecaster.html) · [Загрузка камер](https://morty00933.github.io/Morty00933/cases/production.html) · [Индексация документов](https://morty00933.github.io/Morty00933/cases/rag.html) · [Контроль СИЗ](https://morty00933.github.io/Morty00933/cases/ppe.html)

**[Production Planning · диаграмма Ганта](https://morty00933.github.io/Morty00933/production-planning.html)**

В браузере эвристика распределяет партии между 2–4 камерами на 7–120 дней. На учебных 28 днях короткие партии первыми повышают загрузку с 93% до 99%, но дефицит растёт с 90 до 230 упаковок. Перенеси партию, укажи факт и проверь дефицит. Для [пятидневного примера](https://morty00933.github.io/Morty00933/production-planning.html#weekly) отдельно рассчитал оптимум [OR-Tools CP-SAT](planning/schedule.py) и проверил [396 расписаний](planning/test_schedule.py).

**Интерактивные демо** · [Model Lab](https://morty00933.github.io/forecaster/#lab) · [Калибровка на Kaggle](https://morty00933.github.io/Morty00933/kaggle.html) · [Поиск в документах](https://morty00933.github.io/Morty00933/rag-demo/) · [Антифрод](https://morty00933.github.io/Morty00933/fraud-demo/) · [Расшифровка аудио](https://morty00933.github.io/Morty00933/speech-demo/)

Резюме в PDF · [Python Backend](docs/Albert-Salmanov-backend.pdf) · [Fullstack](docs/Albert-Salmanov-fullstack.pdf) · [Прогнозирование](docs/Albert-Salmanov-data.pdf) · [Системы планирования](docs/Albert-Salmanov-planning.pdf)

| Подборки в портфолио | Пример работы | Как проверить |
| --- | --- | --- |
| [Python Backend](https://morty00933.github.io/Morty00933/?role=backend) | Вынес индексацию документов в очередь Celery. API возвращает номер задачи или сообщает о сбое. | [Сбои очереди](https://morty00933.github.io/Morty00933/?role=backend#indexing) · [Обработчик FastAPI](https://github.com/Morty00933/rag_chatbot_2/blob/main/backend/server/api/routers/ingest.py) · [Тесты](https://github.com/Morty00933/rag_chatbot_2/blob/main/backend/tests/test_jobs.py) |
| [Fullstack](https://morty00933.github.io/Morty00933/?role=fullstack) | Сделал редактор на React и TypeScript. При конфликте правок сохраняется черновик. | [Две вкладки и один план](https://morty00933.github.io/Morty00933/?role=fullstack#versions) · [Код](https://github.com/Morty00933/forecaster/tree/main/review) |
| [Прогнозирование спроса](https://morty00933.github.io/Morty00933/?role=data) | Сравнил прогнозы на 39 624 парах «товар и неделя». Для общего плана выбрал модель с меньшим смещением. | [Сравнить модели](https://morty00933.github.io/Morty00933/?role=data#accuracy) · [Методика](https://github.com/Morty00933/forecaster/blob/main/docs/choice.md) |
| [Анализ систем планирования](https://morty00933.github.io/Morty00933/?role=planning) | Описал правила автозаказа и выпуска, проверил перенос остатков и округление до партии. | [Сравнить расписания](https://morty00933.github.io/Morty00933/?role=planning#schedule) · [Требования и приёмка](planning.md) · [Рассчитать выпуск](https://morty00933.github.io/Morty00933/?role=planning#batches) |

[**Серебряная медаль Kaggle**](docs/kaggle-march-mania-2026.png) · [March Machine Learning Mania 2026](https://github.com/Morty00933/march-ml-mania-2026) · 60-е место из 3 462 команд (топ-1,73%).

## Избранные проекты

### [Forecaster](https://github.com/Morty00933/forecaster) — планирование заказов и выпуска

В учебном плане прогнозист выбирает основу из семи моделей и уточняет заказы по дням. В отдельном годовом сравнении доступны по 39 вариантов для заказов и продаж. По этому плану можно распределить объём между клиентами и рассчитать выпуск с учётом остатков и размера партии.

Демо работает на 762 вымышленных товарах. В тестах проверяю, что при распределении по дням сохраняется недельная сумма, а изменение будущего факта не влияет на прогноз.

[Видео, 24 секунды](https://github.com/Morty00933/forecaster/blob/main/docs/tour.mp4) · [Расчёт прогноза](https://github.com/Morty00933/forecaster/blob/main/bakery/workspace.py) · [Проверки](https://github.com/Morty00933/forecaster/blob/main/tests/test_workspace.py) · [Интерфейс](https://github.com/Morty00933/forecaster/blob/main/preview.png)

| Компонент Forecaster | Что можно посмотреть |
| --- | --- |
| [forecast-math](https://github.com/Morty00933/forecast-math) | Сезонность, перенос акций и расчёт потребности по сроку производства |
| [forecast-ml](https://github.com/Morty00933/forecast-ml) | LightGBM, CatBoost, ансамбли и отдельные эксперименты с NHITS, AutoGluon и Chronos |
| [forecast-evaluation](https://github.com/Morty00933/forecast-evaluation) | Ошибки на пиках, полнота прогноза и сравнение с прошлым годом |

[Рассчитать пополнение](https://morty00933.github.io/forecaster/#supply) · [Сравнить прогнозы](https://morty00933.github.io/forecaster/#lab)

### [RAG Chatbot](https://github.com/Morty00933/rag_chatbot_2) — поиск по документам

В браузерном демо можно проверить цитаты через лексический поиск и дополнительно загрузить Qwen для выбора отрывка. В локальной серверной версии API возвращает номер задачи при фоновой загрузке. Обработчик Celery разбивает текст на фрагменты и записывает их в Qdrant. Статус можно запросить отдельно.

[Схема и запуск](https://github.com/Morty00933/rag_chatbot_2#readme) · [Обработка документа](https://github.com/Morty00933/rag_chatbot_2/blob/main/backend/server/services/documents.py)

### [PPE Review](https://github.com/Morty00933/ppe-review) — контроль СИЗ на видео

Локальная модель Qwen3-VL проверяет, как надеты маска и шапочка. Приложение объединяет повторные сигналы в эпизоды. Оператор переходит к нужной секунде записи и отмечает, подтвердилось ли нарушение.

[Обработка видео](https://github.com/Morty00933/ppe-review/blob/main/site/analysis.js) · [Сервер и модель](https://github.com/Morty00933/ppe-review/blob/main/server.py) · [Тест на учебной записи](https://github.com/Morty00933/ppe-review/blob/main/tests/recognition.cjs)

### [Demand Lab](https://github.com/Morty00933/demand-lab) — эксперименты с прогнозами и запасами

На небольших примерах разбираю, когда LightGBM выигрывает у сглаживания, как оценить прогноз при пропусках в истории и на сколько дней хватит запаса с учётом производственного цикла. Для каждого расчёта приведены исходные данные и ожидаемый результат.

[Методика](https://github.com/Morty00933/demand-lab/blob/main/docs/methods.md) · [Прогноз на 14 дней](https://github.com/Morty00933/demand-lab/blob/main/lab/short_term.py) · [Годовая проверка](https://github.com/Morty00933/demand-lab/blob/main/lab/annual.py)

## Другие работы

| Проект | Что реализовано |
| --- | --- |
| [Speech-to-Text](https://github.com/Morty00933/speech-to-text) | Расшифровка аудио с Faster-Whisper. Фоновая обработка в Celery, отслеживание прогресса и опциональное разделение по говорящим. |
| [Kafka Fraud Detection](https://github.com/Morty00933/Kafka-Fraud-Detection) | Поиск аномальных транзакций в потоке событий Redpanda. Isolation Forest переобучается на скользящем окне. |
| [LLM Support Agent](https://github.com/Morty00933/llm-support-agent) | Оператор читает историю обращения и запрашивает черновик ответа у локальной модели. FastAPI, React и TypeScript. |
| [Churn Radar](https://github.com/Morty00933/E-Comm-Churn-Radar) | Прогноз оттока клиентов интернет-магазина. Подготовка признаков, обучение моделей и запись экспериментов в MLflow. |
| [Что дома](https://github.com/Morty00933/chto-doma-demo) | [Подбор 18 рецептов](https://morty00933.github.io/chto-doma-demo/) по запасам и технике. Общая корзина, пересчёт порций, согласование изменений между вкладками. |

## Образование и системное программирование

Выпускник ИВМиИТ-ВМК и Школы 21. Из проектов на C++ — [просмотрщик 3D-моделей на Qt и OpenGL](https://github.com/Morty00933/3DViewer2) и [реализация контейнеров стандартной библиотеки](https://github.com/Morty00933/containers).
