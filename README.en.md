# Albert Salmanov

[Русский](README.md) · [Portfolio](https://morty00933.github.io/Morty00933/en.html) · Kazan, Russia · [Email](mailto:albertsa00933@gmail.com)

I build Python services and React applications for planners. My work covers demand forecasting, manual order adjustments, replenishment and production scheduling.

[Python backend](https://morty00933.github.io/Morty00933/en.html?role=backend) · [Full-stack](https://morty00933.github.io/Morty00933/en.html?role=fullstack) · [Demand forecasting](https://morty00933.github.io/Morty00933/en.html?role=data) · [Planning systems](https://morty00933.github.io/Morty00933/en.html?role=planning)

**[Forecasting experiments](https://morty00933.github.io/Morty00933/en.html?role=data)**

I compared 52-week order and sales forecasts separately on 762 synthetic products. Each target has 33 mathematical variants and six ML approaches.

- [ML](https://github.com/Morty00933/forecast-ml) includes CatBoost, LightGBM, Ridge, a blend with last year, category allocation and activity-based routing. A separate eight-series experiment covers AutoGluon, Chronos and NHITS.
- [Mathematical models](https://github.com/Morty00933/forecast-math) cover weekday medians, trends, seasonal profiles, shifted promotions and per-store sales.
- [Model selection](experiments/) illustrates a trade-off. A calendar model reached 92.01% accuracy but underestimated orders by 6.51%. I chose a LightGBM blend with 91.17% accuracy and −1.01% bias for annual planning. Peak error rose from 12.44% to 21.44%. The comparison uses the selection period and needs validation on new data.

**Engineering case studies** · [Forecasting](https://morty00933.github.io/Morty00933/cases/forecaster-en.html) · [Production scheduling](https://morty00933.github.io/Morty00933/cases/production-en.html) · [Document indexing](https://morty00933.github.io/Morty00933/cases/rag-en.html) · [PPE review](https://morty00933.github.io/Morty00933/cases/ppe-en.html)

**[Production Planning · interactive Gantt chart](https://morty00933.github.io/Morty00933/production-planning.html)**

The browser uses a heuristic to schedule batches across 2–4 chambers over 7–120 days. On the 28-day example, running short batches first raises utilisation from 93% to 99% and shortages from 90 to 230 packs. The separate [five-day example](https://morty00933.github.io/Morty00933/production-planning.html#weekly) compares short jobs first with a [CP-SAT schedule](planning/schedule.py) across 396 synthetic scenarios.

**Interactive demos** · [Model Lab](https://morty00933.github.io/forecaster/#lab) · [Kaggle calibration](https://morty00933.github.io/Morty00933/kaggle.html) · [Document search](https://morty00933.github.io/Morty00933/rag-demo/) · [Fraud monitor](https://morty00933.github.io/Morty00933/fraud-demo/) · [Speech studio](https://morty00933.github.io/Morty00933/speech-demo/)

English résumés (PDF) · [Python Backend](docs/Albert-Salmanov-backend-en.pdf) · [Fullstack](docs/Albert-Salmanov-fullstack-en.pdf) · [Demand forecasting](docs/Albert-Salmanov-data-en.pdf) · [Planning systems](docs/Albert-Salmanov-planning-en.pdf)

| Portfolio | Example | Evidence |
| --- | --- | --- |
| [Python backend](https://morty00933.github.io/Morty00933/en.html?role=backend) | Queue document indexing jobs with FastAPI, Celery and Redis. | [Queue failures](https://morty00933.github.io/Morty00933/en.html?role=backend#indexing) · [API failure tests](https://github.com/Morty00933/rag_chatbot_2/blob/main/backend/tests/test_jobs.py) |
| [Full-stack development](https://morty00933.github.io/Morty00933/en.html?role=fullstack) | Keep a user's draft when another planner saves a conflicting edit. | [Conflicting edits](https://morty00933.github.io/Morty00933/en.html?role=fullstack#versions) · [React and TypeScript editor](https://github.com/Morty00933/forecaster/tree/main/review) |
| [Demand forecasting](https://morty00933.github.io/Morty00933/en.html?role=data) | Compare forecast bias and peak errors across 39,624 synthetic product-weeks. | [Compare peaks](https://morty00933.github.io/Morty00933/en.html?role=data#accuracy) · [Model selection](https://github.com/Morty00933/forecaster/blob/main/docs/choice.md) |
| [Planning systems analysis](https://morty00933.github.io/Morty00933/en.html?role=planning) | Specify batch rounding, stock carryover and replenishment constraints. | [Schedule comparison](https://morty00933.github.io/Morty00933/en.html?role=planning#schedule) · [Acceptance criteria](planning.md) · [Batch calculator](https://morty00933.github.io/Morty00933/?role=planning#batches) |

[**Kaggle silver medal**](docs/kaggle-march-mania-2026.png) · [March Machine Learning Mania 2026](https://github.com/Morty00933/march-ml-mania-2026) · 60th out of 3,462 teams (top 1.73%).

| Project | Try it | Implementation |
| --- | --- | --- |
| Forecaster | [Compare weekly forecasts](https://morty00933.github.io/forecaster/#lab) | [Planning and replenishment](https://github.com/Morty00933/forecaster) |
| Demand Lab | [Explore promotion days](https://morty00933.github.io/demand-lab/) | [Small forecasting examples](https://github.com/Morty00933/demand-lab) |
| PPE Review | [Review a video](https://morty00933.github.io/ppe-review/#archive) | [Local inference and review](https://github.com/Morty00933/ppe-review) |
| What’s at home? | [Plan meals with 18 recipes (RU)](https://morty00933.github.io/chto-doma-demo/) | [Shared ingredients and browser storage](https://github.com/Morty00933/chto-doma-demo) |

The forecasting stack includes [calendar and event models](https://github.com/Morty00933/forecast-math), [machine learning](https://github.com/Morty00933/forecast-ml) and [backtesting](https://github.com/Morty00933/forecast-evaluation). The demonstrations use synthetic data.
