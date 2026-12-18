# Network — интерактивная система управления личными и деловыми связями

Self-hosted веб-приложение для визуализации, хранения и управления личными и деловыми связями. Центральный элемент — интерактивный граф (Cytoscape.js), где узлы — люди, а рёбра — отношения между ними. Каждый человек имеет подробное Markdown-досье, хранящееся в PostgreSQL.

## Стек

- **Frontend:** Next.js (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui-стиль компонентов, Cytoscape.js, Vitest + React Testing Library, Playwright (E2E).
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy 2.0, Alembic.
- **Database:** PostgreSQL (все структурированные данные и Markdown-документы), файлы вложений в persistent volume.
- **Infrastructure:** Docker, Docker Compose (сервисы `frontend`, `backend`, `postgres`), Nginx не требуется — запросы проксируются через Next.js rewrites.

## Структура репозитория

```
/ (монорепозиторий)
├── frontend/               # Next.js приложение (feature-based архитектура)
├── backend/                # FastAPI приложение (слои API / сервис / репозиторий / модель)
├── infrastructure/         # Скрипты бэкапа и восстановления
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
└── SPEC.md
```

## Требования

- Docker и Docker Compose.
- Не менее 2 ГБ оперативной памяти для контейнеров.

## Переменные окружения

Скопируйте `.env.example` в `.env` и при необходимости измените значения:

```
POSTGRES_USER=network
POSTGRES_PASSWORD=change-me
POSTGRES_DB=network
FRONTEND_PORT=3000
BACKEND_PORT=8000
API_AUTH_TOKEN=             # опциональный bearer-токен доступа к API
CORS_ORIGINS=http://localhost:3000
```

Секреты не хранятся в Git.

## Запуск

1. Клонируйте репозиторий и скопируйте настройки:

   ```bash
   cp .env.example .env
   # при необходимости отредактируйте .env
   ```

2. Соберите и запустите все сервисы:

   ```bash
   docker compose up -d --build
   ```

3. Откройте приложение: **http://localhost:3000**
   API backend доступно на **http://localhost:8000** (документация OpenAPI — http://localhost:8000/api/docs).

После первого запуска Alembic автоматически применяет миграции базы данных.

### Адреса после запуска

| Сервис | Адрес |
|--------|-------|
| Фронтенд | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| OpenAPI документация | http://localhost:8000/api/docs |
| PostgreSQL | только внутренняя сеть compose (порт не公開) |

## Управление

Посмотреть логи:

```bash
docker compose logs -f
```

Остановить:

```bash
docker compose stop
```

Полная остановка с удалением контейнеров (данные в volumeх сохранятся):

```bash
docker compose down
```

Обновить и пересобрать:

```bash
docker compose up -d --build
```

## Бэкап и восстановление

База данных хранится в volume `pgdata`. Бэкап делается дампом PostgreSQL из работающего контейнера:

```bash
# Linux / macOS / Git Bash
./infrastructure/backup.sh

# Windows (PowerShell)
.\infrastructure\backup.ps1
```

Восстановление:

```bash
# Linux / macOS / Git Bash
./infrastructure/restore.sh ./backups/network-<дата>.sql

# Windows (PowerShell)
.\infrastructure\restore.ps1 .\backups\network-<дата>.sql
```

При восстановлении через `docker compose` убедитесь, что сервисы запущены.

## Тестирование

### Backend (pytest)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate  # Linux/macOS
pip install -r requirements.txt
pytest
```

### Frontend (Vitest + React Testing Library)

```bash
cd frontend
npm install
npm test
```

### E2E (Playwright)

Требует запущенного окружения (`docker compose up -d`):

```bash
cd frontend
npm run e2e
```

## Архитектура

Backend следует слоистой архитектуре: API-роуты (FastAPI) → сервисный слой (бизнес-логика, транзакции) → репозиторий (SQLAlchemy, изоляция работы с БД) → ORM-модели. Все изменения схемы через Alembic-миграции. Операции записи транзакционны.

Frontend использует feature-based архитектуру: `features/people`, `features/relationships`, `features/groups`, `features/network`, `features/search`, `features/analysis`, `features/settings`; общие UI-компоненты в `components/ui`, API-клиент в `shared/api`.

## Безопасность

- База данных не публикуется в интернет (порт PostgreSQL не пробрасывается на хост).
- Секреты только в `.env` (не в Git).
- Опциональный bearer-токен доступа к API (`API_AUTH_TOKEN`).
- CORS ограничивается указанными источниками.
- Markdown рендерится через `rehype-sanitize` — произвольный HTML/JS не исполняется.
- Загрузка аватаров ограничена по типам (PNG, JPEG, WebP) и размеру (по умолчанию 5 МБ).
- UUID-идентификаторы, внешние ключи с каскадным удалением, нормализация пары участников связи (отсутствуют случайные дубликаты связей).

## Документация по спецификации

См. `SPEC.md` — архитектурная спецификация и описание API.
