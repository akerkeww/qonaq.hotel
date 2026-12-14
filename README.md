# Hotel Booking — Production-grade Cloud Infrastructure (Yandex Cloud)

Итоговый проект, тема №11 **«Бронирование отелей»**: 3 микросервиса (Отели/Номера, Бронь, Отзывы гостей),
AI-сценарий — автоперевод отзывов иностранных туристов через **Yandex Translate API** (ru / en / kk).

```
.
├── services/            hotel-service · booking-service · review-service (FastAPI, Dockerfile multi-stage, pytest)
├── functions/           Cloud Function translate_review (триггер Object Storage -> Translate API -> PostgreSQL)
├── k8s/                 Deployment, Service, ConfigMap, Secret(template), HPA, Ingress(ALB + TLS), kustomization
├── terraform/
│   ├── modules/         vpc · iam · k8s · db · storage · registry · certificate · functions · monitoring
│   └── environments/    dev (минимум) · prod (отказоустойчивая)
├── .github/workflows/   CI/CD: Test&Lint -> Build&Push -> Deploy (Rolling Update)
├── scripts/             bootstrap.sh · build-function.sh · create-k8s-secret.sh · deploy.sh
├── loadtest/            k6.js · smoke.sh
└── docs/                ARCHITECTURE · DEMO_SCRIPT · FINOPS · MONITORING · AI_DECLARATION
```

## 1. Быстрый старт локально (VS Code)

Нужны Docker Desktop и VS Code (расширения подтянутся из `.vscode/extensions.json`).

```bash
docker compose up --build            # PostgreSQL + MinIO + 3 сервиса + сайт + демо-данные
```
**Сайт Qonaq: http://localhost:8080** (поиск, отели, бронь, «Мои брони», отзывы на ru/en/kk).
Первый запуск занимает 1–2 минуты; сервис `seed` сам добавит демо-брони и отзывы (в локальном режиме переводы
отзывов — заглушка `[mock xx]`, настоящий перевод даёт Yandex Translate в облаке).
Остановить: `Ctrl+C`, затем `docker compose down -v` (с `-v` база очищается).

```bash
./loadtest/smoke.sh                  # отель -> бронь -> отзыв (проверка API из консоли)
```
Swagger: http://localhost:8001/api/hotels/docs · :8002/api/bookings/docs · :8003/api/reviews/docs.
Запросы также в `requests.http` (расширение REST Client). Тесты: `Terminal -> Run Task -> Тесты: все сервисы`
или `cd services/hotel-service && pip install -r requirements-dev.txt && pytest`.

### Сайт (каталог `frontend/`)
Статический сайт без сборки (HTML + CSS + JS-модули) на nginx. В облаке `/` отдаёт Deployment `frontend`,
а `/api/*` ALB Ingress направляет на микросервисы — сайт и API на одном домене, CORS не нужен.
Подробности и как поменять бренд, цвета, язык — `frontend/README.md`.
Новое в API для сайта: фильтры `GET /api/hotels` (город, звёзды, цена, гости, удобства, сортировка),
`GET /api/hotels/cities`, `GET /api/bookings/busy-rooms` (занятые номера на даты), `GET /api/reviews/summaries`.
Демо-данные в облаке: `HOTEL_URL=https://$DOMAIN BOOKING_URL=https://$DOMAIN REVIEW_URL=https://$DOMAIN python3 scripts/seed_demo.py`.

## 2. Развёртывание в Yandex Cloud

Предварительно: `yc` CLI (`yc init`), Terraform ≥ 1.6, kubectl, домен (для TLS), Docker.

```bash
# 0. Один раз: sa-terraform + бакет под state (единственное действие вне Terraform)
./scripts/bootstrap.sh <уникальное-имя-бакета-state>
#    выполните export-команды, которые напечатает скрипт

# 1. Собрать Cloud Function
./scripts/build-function.sh

# 2. Инфраструктура
cd terraform/environments/dev
cp terraform.tfvars.example terraform.tfvars    # cloud_id, folder_id, domain, bucket_prefix
cp backend.hcl.example backend.hcl              # имя бакета state
terraform init -backend-config=backend.hcl
terraform plan && terraform apply
terraform output dns_challenge                  # добавьте CNAME у регистратора -> сертификат станет ISSUED

# 3. Доступ к кластеру и Secret (пароли не хранятся в git)
yc managed-kubernetes cluster get-credentials --id $(terraform output -raw k8s_cluster_id) --external
cd ../../.. && ./scripts/create-k8s-secret.sh dev

# 4. ALB Ingress Controller (один раз, Helm-чарт из документации Yandex Cloud; SA: sa-alb-ingress)
# 5. Образы + деплой (или просто git push — это сделает CI)
export DOMAIN=hotels.example.kz && ./scripts/deploy.sh dev latest
```

Переменные GitHub Actions (**Settings → Secrets and variables**): secret `YC_SA_KEY_JSON`;
variables `YC_REGISTRY_ID`, `YC_K8S_CLUSTER_ID`, `YC_FOLDER_ID`, `DB_HOST`, `RAW_BUCKET`, `PROCESSED_BUCKET`
(все значения — из `terraform output`).

## 3. Как проект закрывает ТЗ

| Требование | Где |
|---|---|
| IaC, модули, dev/prod, state в S3 | `terraform/modules/*`, `terraform/environments/{dev,prod}`, backend `s3` |
| VPC: public/private в разных зонах, NAT, SG | `modules/vpc` |
| Ingress только ALB + TLS из Certificate Manager | `modules/certificate`, `k8s/ingress/ingress.tpl.yaml` |
| Отдельные Service Accounts, Least Privilege | `modules/iam` (7 SA, роли на папку) |
| 3 микросервиса, REST между ними | hotel ← booking ← review (`HotelClient`, `BookingClient`) |
| Multi-stage Dockerfile, Container Registry | `services/*/Dockerfile`, `modules/registry` |
| Deployment (requests/limits, probes), Service, ConfigMap, Secret, HPA 2→5 при CPU>60% | `k8s/` |
| PostgreSQL HA Master+Replica, backup | `modules/db` (prod: 2 хоста в разных зонах) |
| 2 бакета, ACL private, Presigned URL, Lifecycle | `modules/storage`, `review-service` (`/upload-url`, `/export-url`) |
| Cloud Function по триггеру + AI API → БД | `functions/translate_review`, `modules/functions` |
| CI/CD: Test&Lint → Build&Push → Deploy | `.github/workflows/ci-cd.yml` |
| Monitoring, Logging, FinOps | `modules/monitoring`, `docs/MONITORING.md`, `docs/FINOPS.md` |
| Live-сценарии защиты | `docs/DEMO_SCRIPT.md`, `loadtest/k6.js` |

## 4. Роли в команде (фиксируйте в коммитах и отчёте)

| Роль | Зона в репозитории |
|---|---|
| 1. Cloud Architect & IaC (FinOps) | `terraform/`, `docs/FINOPS.md`, Budget Alert |
| 2. Backend & Serverless (AI) | `services/`, `functions/` |
| 3. DevOps & SRE | `k8s/`, `.github/`, `scripts/`, `loadtest/`, `docs/MONITORING.md` |

Коммитьте каждый из своей зоны (`git commit` под своим именем) — вклад оценивается по истории Git.

## 5. Что обязательно проверить самим (честно о границах)

* Код сервисов, тесты (12 шт.), линтер и YAML **проверены локально**. Terraform приведён к `fmt` и разобран парсером, но
  `terraform validate/plan` в облаке **не запускался** — версии провайдера и имена полей могли измениться.
  Первым делом выполните `terraform init && terraform validate`, поправьте замечания.
* **Алерты** Yandex Monitoring в Terraform-провайдере не поддерживаются (есть только дашборд) — см. `docs/MONITORING.md`.
  Имена метрик в `dashboard.tf` проверьте в Metric Explorer. В документации Yandex уже появляются упоминания смены
  названия сервиса (Monium) — сверьтесь с актуальным интерфейсом.
* **Budget Alert** и расчёт в калькуляторе — вручную по `docs/FINOPS.md` (цены я не подставлял, чтобы не выдумывать).
* Функция подключается к БД из сети VPC, а правила SG разрешают 5432 из приватных подсетей — убедитесь, что функция
  получила адрес из приватной подсети (иначе добавьте подсеть в правило `sg-db`).
* Если `registry.terraform.io` недоступен из вашей сети — используйте зеркало Yandex (`.terraformrc`, раздел
  `provider_installation` в документации Yandex Cloud).
* `DEBUG_ENDPOINTS=true` включает `/api/stress` и `/api/debug/error` для демо — в реальном продакшене выключить.
* Секрет `app-secrets` и `terraform.tfvars` в git не коммитятся (`.gitignore`).
* Декларация об использовании ИИ — `docs/AI_DECLARATION.md`: заполните своими данными (ПМУА 007-26).
