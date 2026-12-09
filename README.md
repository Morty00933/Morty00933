# Альберт Сальманов

[English](README.en.md) · [Портфолио](https://morty00933.github.io/Morty00933/) · [Forecaster](https://morty00933.github.io/forecaster/#lab) · [PPE Review](https://morty00933.github.io/ppe-review/#archive) · [Demand Lab](https://morty00933.github.io/demand-lab/)

**Python-разработчик · Backend и Fullstack · Прогнозирование спроса**

Казань · [Telegram](https://t.me/MortySA) · [Электронная почта](mailto:albertsa00933@gmail.com)

Делаю сервисы для планирования заказов и анализа данных. В Forecaster можно пройти весь путь от сравнения прогнозов до правки конкретной недели. В RAG Chatbot показываю, как вынести обработку документов из HTTP-запроса в очередь.

[**Серебряная медаль Kaggle**](docs/kaggle-march-mania-2026.png) · March Machine Learning Mania 2026 · 60-е место из 3 462 команд (топ-1,73%).

| Направление | Пример работы |
| --- | --- |
| Python Backend | [Фоновая индексация документов](https://github.com/Morty00933/rag_chatbot_2/blob/main/backend/server/api/routers/ingest.py) и [проверки очереди](https://github.com/Morty00933/rag_chatbot_2/blob/main/backend/tests/test_jobs.py) |
| Fullstack | [Как две вкладки редактируют один план](https://github.com/Morty00933/forecaster/tree/main/review) · React, TypeScript, FastAPI и SQLite |
| Прогнозирование | [Почему я выбрал модель с точностью 91,18% при наличии 92,01%](https://github.com/Morty00933/forecaster/blob/main/docs/choice.md) · 52 недели на синтетических данных |

## Избранные проекты

### [Forecaster](https://github.com/Morty00933/forecaster) — планирование заказов и выпуска

В рабочем плане прогнозист выбирает основу из семи моделей и уточняет заказы по дням. В отдельном годовом сравнении доступны по 39 вариантов для заказов и продаж. По этому плану можно распределить объём между клиентами и рассчитать выпуск с учётом остатков и размера партии.

Демо работает на 762 вымышленных товарах. В тестах проверяю, что при распределении по дням сохраняется недельная сумма, а изменение будущего факта не влияет на прогноз.

[Видео, 15 секунд](https://github.com/Morty00933/forecaster/blob/main/docs/tour.mp4) · [Расчёт прогноза](https://github.com/Morty00933/forecaster/blob/main/bakery/workspace.py) · [Проверки](https://github.com/Morty00933/forecaster/blob/main/tests/test_workspace.py) · [Интерфейс](https://github.com/Morty00933/forecaster/blob/main/preview.png)

| Компонент Forecaster | Что можно посмотреть |
| --- | --- |
| [forecast-math](https://github.com/Morty00933/forecast-math) | Сезонность, перенос акций и расчёт потребности по сроку производства |
| [forecast-ml](https://github.com/Morty00933/forecast-ml) | LightGBM, CatBoost, ансамбли и отдельные эксперименты с NHITS, AutoGluon и Chronos |
| [forecast-evaluation](https://github.com/Morty00933/forecast-evaluation) | Ошибки на пиках, полнота прогноза и сравнение с прошлым годом |

[Рассчитать пополнение](https://morty00933.github.io/forecaster/#supply) · [Сравнить прогнозы](https://morty00933.github.io/forecaster/#lab)

### [RAG Chatbot](https://github.com/Morty00933/rag_chatbot_2) — поиск по документам

Пользователь задаёт вопрос и видит фрагменты, на которые опирается ответ. Для загрузки нескольких документов API возвращает номер задачи. Обработчик Celery разбивает текст на фрагменты и записывает их в Qdrant. Статус можно запросить отдельно.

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
| [LLM Support Agent](https://github.com/Morty00933/llm-support-agent) | Работа с обращениями и перепиской операторов. Сервер на FastAPI, обмен сообщениями через WebSocket, интерфейс на React и TypeScript. |
| [Churn Radar](https://github.com/Morty00933/E-Comm-Churn-Radar) | Прогноз оттока клиентов интернет-магазина. Подготовка признаков, обучение моделей и запись экспериментов в MLflow. |

## Образование и системное программирование

Выпускник ИВМиИТ-ВМК и Школы 21. Из проектов на C++ — [просмотрщик 3D-моделей на Qt и OpenGL](https://github.com/Morty00933/3DViewer2) и [реализация контейнеров стандартной библиотеки](https://github.com/Morty00933/containers).
