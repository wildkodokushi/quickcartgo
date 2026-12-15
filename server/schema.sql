CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL PRIMARY KEY,
    firstname     TEXT        NOT NULL,
    lastname      TEXT        NOT NULL DEFAULT '',
    username      TEXT        NOT NULL,
    password_hash TEXT        NOT NULL,
    role          TEXT        NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (lower(username));

CREATE TABLE IF NOT EXISTS orders (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT      REFERENCES users (id) ON DELETE SET NULL,
    status        TEXT        NOT NULL DEFAULT 'new'
                  CHECK (status IN ('new', 'processing', 'delivering', 'done', 'cancelled')),
    total_cents   BIGINT      NOT NULL,
    contact_name  TEXT        NOT NULL,
    contact_phone TEXT        NOT NULL,
    city          TEXT        NOT NULL,
    street        TEXT        NOT NULL,
    apartment     TEXT        NOT NULL DEFAULT '',
    floor         TEXT        NOT NULL DEFAULT '',
    entrance      TEXT        NOT NULL DEFAULT '',
    intercom      TEXT        NOT NULL DEFAULT '',
    comment       TEXT        NOT NULL DEFAULT '',
    lat           DOUBLE PRECISION,
    lon           DOUBLE PRECISION,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
    id          BIGSERIAL PRIMARY KEY,
    order_id    BIGINT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id  BIGINT NOT NULL,
    title       TEXT   NOT NULL,
    image       TEXT   NOT NULL DEFAULT '',
    price_cents BIGINT NOT NULL,
    quantity    INT    NOT NULL CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);
