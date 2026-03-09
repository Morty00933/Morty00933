<h1 align="center">Привет, я Albert </h1>

<p align="center">
  ML / Data Engineer · MLOps · Backend (Python)
</p>

<p align="center">
  Выпускник ИВМиИТ-ВМК и Школы 21 · Kazan
</p>

<p align="center">
  <a href="https://t.me/MortySA">Telegram</a> · <a href="mailto:albertsa00933@gmail.com">Email</a>
</p>

---

##  Кратко обо мне

- Делаю **production-подобные ML-системы**: от сырых логов и feature store до мониторинга и алёртов.  
- Работал с задачами от классического ML (**churn, fraud**) до **RAG-чатботов и диффузионных генераторов изображений**.  
- Люблю проекты, где сочетаются **данные, инфраструктура и бэкенд**: Kafka, Docker, MLflow, Qdrant, Prometheus, Grafana и т.д.
- Есть сильный фундамент в **C / C++ и системном программировании** (School 21): парсеры, калькуляторы, 3D-визуализация, Linux-скрипты.
- Пишу читаемый код, добавляю **документацию, Makefile-ы, Docker и мониторинг**, чтобы проект можно было поднять одной командой.

---

##  Стек и интересы

**Языки**

`Python` · `C` · `C++` · `TypeScript` · `C#` · `Bash` · `SQL`

**ML / Data / MLOps**

`scikit-learn` · `LightGBM` · `XGBoost` · `Optuna` · `MLflow` · `Feast` · `PyTorch` · `Pandas` · `NumPy`

**LLM / RAG / Vector Search**

`LangChain` · `Qdrant` · `SentenceTransformers` · `Ollama`

**Backend / Data Services**

`FastAPI` · `Streamlit` · `REST API` · `Kafka / Redpanda` · `Postgres` · `Redis` · `MinIO (S3)`

**Инфраструктура и мониторинг**

`Docker` · `Docker Compose` · `Airflow` / `Prefect` · `Prometheus` · `Grafana` · `Loki` · `nginx`

**Системное и desktop-разработка**

`Linux` · `Bash` · `Qt` · `OpenGL` · `Makefile` · `GitHub Actions`

---

##  Выбранные проекты

### 1. E-Comm Churn Radar — отток пользователей e-commerce

**Репозиторий:** [E-Comm-Churn-Radar](https://github.com/Morty00933/E-Comm-Churn-Radar)  

**Что это:**  
End-to-end система **предсказания оттока** пользователей интернет-магазина по событиям (просмотры, клики, покупки) с полноценным ML-циклом.

**Ключевые моменты:**

- Пайплайн: сырые event-логи → агрегированные пользовательские фичи → обучение моделей.  
- Несколько моделей (LightGBM / XGBoost / Logistic Regression) с выбором лучшей по метрикам.
- Метрики: ROC-AUC, PR-AUC, F1 + подбор оптимального threshold.
- Интерпретация: Feature Importances + SHAP, отчёты и дашборд на Streamlit.
- REST API на FastAPI для online-предсказаний (в т.ч. с объяснениями SHAP/LIME).
- Интеграция с MLflow и **Feature Store на Feast**.

---

### 2. Kafka Fraud Detection — real-time детекция мошенничества

**Репозиторий:** [Kafka-Fraud-Detection](https://github.com/Morty00933/Kafka-Fraud-Detection)  

**Что это:**  
Учебный real-time pipeline по **онлайн-детекции подозрительных транзакций** на Kafka / Redpanda.

**Ключевые моменты:**

- Producer, генерирующий транзакции и пишущий их в Kafka (`transactions.v1`).
- Detector-сервис (FastAPI + aiokafka + scikit-learn) с Isolation Forest и доп. эвристиками.
- Сохранение алёртов в Redis и Postgres, API для `/alerts` и `/health`.
- Метрики в Prometheus (`:9000/metrics`) и идея дальнейшей интеграции с Grafana.
- Docker Compose-оркестрация всех сервисов.

---

### 3. RAG Chatbot — full-stack RAG-ассистент поверх своих документов

**Репозиторий:** [rag_chatbot_2](https://github.com/Morty00933/rag_chatbot_2)  

**Что это:**  
Полнофункциональный **Retrieval-Augmented Generation стек**: FastAPI-бэкенд с Celery-воркером и Qdrant, фронтенд на React/Vite и docker-compose окружение с Ollama, Redis и стеком наблюдаемости (Prometheus + Grafana + Loki). Можно использовать как основу для внутренних ассистентов и чат-ботов по корпоративным данным.

**Ключевые моменты:**

- Бэкенд FastAPI + Celery: ingestion документов, чат, гибридный ретривер, промпты и отдельный воркер для тяжёлых задач.
- Цепочка RAG: Markdown-осведомлённый сплиттер, docstore на диске, эмбеддинги на SentenceTransformers и векторка в Qdrant.
- Фронтенд на React/Vite: вкладки Chat/Upload, история диалогов (localStorage), прогресс-бар загрузки.
- Docker-compose окружение: API, воркер, фронтенд, Redis, Qdrant, Ollama, Prometheus, Grafana и Loki поднимаются одной командой.
- Готово к продакшену: CORS, метрики Prometheus, логирование через Loki, заготовки под JWT и административные эндпоинты.

---

### 4. InstantDiff Generator — диффузионные модели и дистилляция

**Репозиторий:** [generator / InstantDiff Generator](https://github.com/Morty00933/generator/tree/main)  

**Что это:**  
Фреймворк для **обучения, дистилляции и генерации изображений** на основе диффузионных моделей: teacher/student-подходы, ускорение инференса и эксперименты с multi-step / single-step генерацией.

**Ключевые моменты:**

- Полный пайплайн обучения **teacher-модели** и дистилляции в компактные **tiny-student**-модели.
- Поддержка step-distillation, multi-step и single-step генераторов, consistency-training.
- Скрипты для генерации с разными конфигурациями моделей и числами шагов.
- Тестирование SD-пайплайна и удобная структура `instantdiff/` + `scripts/`.
- Поддержка Docker для воспроизводимого окружения, PyTorch + CUDA для обучения.

---

### 5. 3DViewer v2 — просмотрщик 3D-моделей на C++ / Qt / OpenGL

**Репозиторий:** [3DViewer2](https://github.com/Morty00933/3DViewer2)  

**Что это:**  
Desktop-приложение для **визуализации каркасных 3D-моделей** в формате `.obj`.

**Ключевые моменты:**

- C++17 + Qt для GUI и OpenGL для рендеринга.
- Поддержка аффинных преобразований (перемещение, вращение, масштаб).
- Настройка проекции, стиля рёбер и вершин, цвета фона.
- Отображение числа вершин и граней, сохранение настроек между запусками.
- Архитектура по паттерну MVC, аккуратная организация кода.

---

### 6. SmartCalc — «умный» калькулятор и финансовые расчёты

**Репозиторий:** [SmartCalc](https://github.com/Morty00933/SmartCalc)  

**Что это:**  
Проект на C/C для вычисления **произвольных математических выражений**, построения графиков и расчёта кредита/депозита.

**Ключевые моменты:**

- Парсер выражений со скобками, унарными операциями и функциями (`sin`, `cos`, `tan`, `sqrt`, `ln`, `log` и т.д.).
- График функции по переменной `x`.
- Кредитный калькулятор (аннуитет / дифференцированный) и депозитный калькулятор.
- Google C++ Style Guide (адаптирован под C), unit-тесты на `Check`, Makefile с целями вроде `test` и `gcov_report`.

---

### 7. Linux-Monitoring и SimpleDocker — Linux, Bash и Docker

**Репозитории:**  
- [Linux-Monitoring](https://github.com/Morty00933/Linux-Monitoring)  
- [SimpleDocker](https://github.com/Morty00933/SimpleDocker)

**Что это:**

- Набор Bash-скриптов для анализа файловой системы, логов и мониторинга Linux-сервера, интеграция с Prometheus/Grafana.
- Практика с Docker: nginx, собственный mini-web-server на C через FastCGI, свой Docker-образ, проверка Dockle и деплой через Docker Compose.

**Ключевые моменты:**

- Скрипты для анализа структуры файлов и директорий, логов, мониторинга CPU/RAM и диска.
- Генерация нагрузки и визуализация метрик в Grafana.
- Настройка nginx, сборка и hardening собственного Docker-образа, проверка Dockle.
- Запуск нескольких контейнеров через `docker-compose`.

---

##  Другие учебные проекты (School 21)

В репозиториях есть и более низкоуровневые задания:

- Реализации **матриц, decimal-типа и bash-утилит** на C (`C6_s21_matrix`, `C5_s21_decimal`, `C3_SimpleBashUtils` и др.).  
- CLI-утилиты и работа с Linux-экосистемой.  
- Тестовые задания на C# (например, `Playnera-test`, `-Cifkor`).

Эти проекты хороши для демонстрации навыков:

- Понимание алгоритмов и структур данных.  
- Аккуратный C/C++-код, Makefile-ы, юнит-тесты.  
- Умение разбираться с требованиями и реализовывать их «по ТЗ».

---

##  Чем я сейчас интересуюсь

- Построение **end-to-end ML-платформ**: от ingestion до мониторинга.  
- **Real-time ML** (Kafka / Redpanda, стриминг, online-скоринг).  
- **LLM / RAG**-системы для работы с внутренними документами.  
- **Генеративные модели**: диффузионные модели, дистилляция и ускорение инференса.  
- Инфраструктура вокруг ML: Docker, оркестрация, observability.

Если вам интересны подобные проекты или вы ищете ML / Data / MLOps инженера — буду рад пообщаться 🙂
