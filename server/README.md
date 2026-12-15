# Backend

Go (стандартный `net/http`) + PostgreSQL. Таблицы создаются автоматически при старте (`schema.sql`).

## Запуск

Только БД в Docker, API локально:

    docker compose up -d db
    cd backend
    go mod tidy            # один раз: создаст go.sum
    cp .env.example .env   # и экспортируйте переменные, либо задайте их в shell
    go run .

Всё в Docker:

    docker compose up --build

Админ создаётся при первом старте из `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

## API

| Метод | Путь | Доступ |
|---|---|---|
| POST | `/api/auth/register` | все |
| POST | `/api/auth/login` | все |
| GET | `/api/auth/me` | токен |
| POST | `/api/orders` | все (гость или пользователь) |
| GET | `/api/orders/my` | токен |
| GET | `/api/admin/users` | admin |
| GET | `/api/admin/orders` | admin |
| PATCH | `/api/admin/orders/{id}/status` | admin |

Цены в заказе пересчитываются на сервере по данным DummyJSON, цена из клиента не используется.
