-- Requires superuser privileges. Fine for Testcontainers and local docker compose
-- (both run as the image's default superuser); revisit if targeting managed Postgres.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE users (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username       VARCHAR(128) NOT NULL,
    email          VARCHAR(128) NOT NULL DEFAULT '',
    name           VARCHAR(255) NOT NULL DEFAULT '',
    password_hash  VARCHAR(255) NOT NULL DEFAULT '',
    auth_key       VARCHAR(32)  NOT NULL DEFAULT '',
    owner_id       BIGINT REFERENCES users (id),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    status         SMALLINT     NOT NULL DEFAULT 0,
    UNIQUE (username)
);

CREATE INDEX ON users (email);
CREATE INDEX ON users (status);

CREATE TABLE cards (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name              VARCHAR(255) NOT NULL DEFAULT '',
    code              VARCHAR(3)   NOT NULL DEFAULT '',
    activation_price  NUMERIC(11, 2) NOT NULL DEFAULT 0,
    -- 0 = inactivo, 1 = activo
    status            SMALLINT     NOT NULL DEFAULT 0
);

CREATE INDEX ON cards (code);
CREATE INDEX ON cards (status);

INSERT INTO cards (name, code, activation_price, status) VALUES
    ('Cartão Essencial', 'ESS', 0.00, 1),
    ('Cartão Família', 'FAM', 15.00, 1),
    ('Cartão Premium', 'PRM', 25.00, 1),
    ('Cartão Sénior', 'SEN', 10.00, 1),
    ('Cartão Saúde Total', 'TOT', 35.00, 1),
    ('Cartão Estudante', 'EST', 0.00, 1),
    ('Cartão Empresarial', 'EMP', 20.00, 1),
    ('Cartão Clássico', 'CLA', 12.50, 0);

CREATE TABLE clients (
    id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    agent_id               BIGINT REFERENCES users (id),
    start_at               TIMESTAMPTZ,
    end_at                 TIMESTAMPTZ,
    bank_holder            VARCHAR(64) NOT NULL DEFAULT '',
    bank_name              VARCHAR(64) NOT NULL DEFAULT '',
    bank_branch            VARCHAR(64) NOT NULL DEFAULT '',
    nib                    VARCHAR(64) NOT NULL DEFAULT '',
    civil_status           SMALLINT    NOT NULL DEFAULT 0,
    job                    VARCHAR(24) NOT NULL DEFAULT '',
    payment_interval       VARCHAR(2)  NOT NULL DEFAULT '',
    total_clients          SMALLINT    NOT NULL DEFAULT 0,
    total_paying           SMALLINT    NOT NULL DEFAULT 0,
    price                  NUMERIC(11, 2) NOT NULL DEFAULT 0,
    has_card               BOOLEAN     NOT NULL DEFAULT false,
    card_id                BIGINT REFERENCES cards (id),
    card_sent              BOOLEAN     NOT NULL DEFAULT false,
    auto_renew             BOOLEAN     NOT NULL DEFAULT false,
    notes                  TEXT        NOT NULL DEFAULT '',
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    status                 SMALLINT    NOT NULL DEFAULT 0
);

CREATE INDEX ON clients (start_at, end_at);
CREATE INDEX ON clients (card_id);
CREATE INDEX ON clients (status);
CREATE INDEX ON clients (created_at);

CREATE TABLE client_persons (
    id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_id              BIGINT      NOT NULL REFERENCES clients (id),
    is_main                BOOLEAN     NOT NULL DEFAULT false,
    name                   VARCHAR(255) NOT NULL DEFAULT '',
    email                  VARCHAR(128) NOT NULL DEFAULT '',
    card_number            BIGINT,
    zipcode                VARCHAR(8)  NOT NULL DEFAULT '',
    zipcode2               VARCHAR(32) NOT NULL DEFAULT '',
    street                 VARCHAR(128) NOT NULL DEFAULT '',
    house                  VARCHAR(32) NOT NULL DEFAULT '',
    location               VARCHAR(64) NOT NULL DEFAULT '',
    city                   VARCHAR(64) NOT NULL DEFAULT '',
    district               VARCHAR(64) NOT NULL DEFAULT '',
    gender                 VARCHAR(1)  NOT NULL DEFAULT '',
    birth_date             DATE,
    ident_type             SMALLINT    NOT NULL DEFAULT 0,
    ident_number           VARCHAR(32) NOT NULL DEFAULT '',
    nif                    VARCHAR(10) NOT NULL DEFAULT '',
    phone                  VARCHAR(24) NOT NULL DEFAULT '',
    is_paying              BOOLEAN     NOT NULL DEFAULT false,
    status                 SMALLINT    NOT NULL DEFAULT 0,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (card_number)
);

CREATE INDEX ON client_persons (client_id);
CREATE INDEX ON client_persons (status);
-- garante no máximo 1 beneficiário principal por client
CREATE UNIQUE INDEX ON client_persons (client_id) WHERE is_main = true;

CREATE TABLE client_recurrents (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_id   BIGINT NOT NULL REFERENCES clients (id),
    "interval"  VARCHAR(2) NOT NULL,
    recurrent   NUMERIC(11, 2) NOT NULL,
    activation  NUMERIC(11, 2) NOT NULL,
    total       NUMERIC(11, 2) NOT NULL,
    paid        NUMERIC(11, 2) NOT NULL DEFAULT 0,
    invoiced    NUMERIC(11, 2) NOT NULL DEFAULT 0,
    credit      NUMERIC(11, 2) NOT NULL DEFAULT 0,
    start_at    TIMESTAMPTZ NOT NULL,
    is_first    BOOLEAN     NOT NULL DEFAULT false
);

CREATE INDEX ON client_recurrents (client_id);
CREATE INDEX ON client_recurrents (start_at);
CREATE INDEX ON client_recurrents (is_first);

CREATE TABLE client_payments (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_id     BIGINT NOT NULL REFERENCES clients (id),
    recurrent_id  BIGINT NOT NULL REFERENCES client_recurrents (id),
    method        VARCHAR(32) NOT NULL,
    amount        NUMERIC(11, 2) NOT NULL DEFAULT 0,
    paid_at       TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    error         SMALLINT NOT NULL DEFAULT 0,
    status        SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX ON client_payments (client_id);
CREATE INDEX ON client_payments (recurrent_id);
CREATE INDEX ON client_payments (created_at);
CREATE INDEX ON client_payments (status);

CREATE TABLE companies (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id           BIGINT NOT NULL REFERENCES users (id),
    start_at          TIMESTAMPTZ,
    end_at            TIMESTAMPTZ,
    auto_renew        BOOLEAN NOT NULL DEFAULT false,
    nif               VARCHAR(10)  NOT NULL DEFAULT '',
    zipcode           VARCHAR(8)   NOT NULL DEFAULT '',
    zipcode2          VARCHAR(32)  NOT NULL DEFAULT '',
    street            VARCHAR(128) NOT NULL DEFAULT '',
    house             VARCHAR(32)  NOT NULL DEFAULT '',
    location           VARCHAR(64)  NOT NULL DEFAULT '',
    phone             VARCHAR(24)  NOT NULL DEFAULT '',
    district_id       INTEGER NOT NULL DEFAULT 0,
    city_id           INTEGER NOT NULL DEFAULT 0,
    total_providers   SMALLINT NOT NULL DEFAULT 0,
    notes             TEXT NOT NULL DEFAULT '',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    status            SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX ON companies (user_id);
CREATE INDEX ON companies (start_at, end_at);
CREATE INDEX ON companies (status);
CREATE INDEX ON companies (district_id);
CREATE INDEX ON companies (city_id);

CREATE TABLE documents (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    filename     VARCHAR(255) NOT NULL DEFAULT '',
    path         VARCHAR(255) NOT NULL DEFAULT '',
    description  VARCHAR(255) NOT NULL DEFAULT '',
    item_type    VARCHAR(24)  NOT NULL DEFAULT '',
    item_id      BIGINT       NOT NULL DEFAULT 0,
    owner_id     BIGINT REFERENCES users (id),
    user_view    BOOLEAN      NOT NULL DEFAULT false,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX ON documents (item_type, item_id);
CREATE INDEX ON documents (owner_id);
CREATE INDEX ON documents (user_view);
