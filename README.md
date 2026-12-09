# Альберт Сальманов

[English](README.en.md) · [Forecaster](https://morty00933.github.io/forecaster/#lab) · [PPE Review](https://morty00933.github.io/ppe-review/#archive) · [Demand Lab](https://morty00933.github.io/demand-lab/)

**Fullstack-разработчик · Python и машинное обучение**

Казань · [Telegram](https://t.me/MortySA) · [Электронная почта](mailto:albertsa00933@gmail.com)

Разрабатываю приложения для прогнозирования спроса, планирования выпуска и видеоаналитики. Веду задачу от подготовки данных и проверки модели до API и интерфейса. В работе с прогнозами мне важно, чтобы пользователь мог разобраться в расчёте и увидеть, как его правка повлияет на план.

## Избранные проекты

### [Forecaster](https://github.com/Morty00933/forecaster) — планирование заказов и выпуска

В рабочем плане прогнозист выбирает основу из семи моделей и уточняет заказы по дням. В отдельном годовом сравнении доступны по 39 вариантов для заказов и продаж. По этому плану можно распределить объём между клиентами и рассчитать выпуск с учётом остатков и размера партии.

Демо работает на 762 вымышленных товарах. В тестах проверяю, что при распределении по дням сохраняется недельная сумма, а изменение будущего факта не влияет на прогноз.

[Расчёт прогноза](https://github.com/Morty00933/forecaster/blob/main/bakery/workspace.py) · [Проверки](https://github.com/Morty00933/forecaster/blob/main/tests/test_workspace.py) · [Интерфейс](https://github.com/Morty00933/forecaster/blob/main/preview.png)

| Компонент Forecaster | Что можно посмотреть |
| --- | --- |
| [forecast-math](https://github.com/Morty00933/forecast-math) | Сезонность, перенос акций и расчёт потребности по сроку производства |
| [forecast-ml](https://github.com/Morty00933/forecast-ml) | LightGBM, CatBoost, ансамбли и отдельные эксперименты с NHITS, AutoGluon и Chronos |
| [forecast-evaluation](https://github.com/Morty00933/forecast-evaluation) | Ошибки на пиках, полнота прогноза и сравнение с прошлым годом |

[Рассчитать пополнение](https://morty00933.github.io/forecaster/#supply) · [Сравнить прогнозы](https://morty00933.github.io/forecaster/#lab)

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
| [RAG Chatbot](https://github.com/Morty00933/rag_chatbot_2) | Поиск фрагментов в загруженных документах и подготовка контекста для ответа языковой модели. |
| [Churn Radar](https://github.com/Morty00933/E-Comm-Churn-Radar) | Прогноз оттока клиентов интернет-магазина. Подготовка признаков, обучение моделей и запись экспериментов в MLflow. |

## Образование и системное программирование

Выпускник ИВМиИТ-ВМК и Школы 21. Из проектов на C++ — [просмотрщик 3D-моделей на Qt и OpenGL](https://github.com/Morty00933/3DViewer2) и [реализация контейнеров стандартной библиотеки](https://github.com/Morty00933/containers).
