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
    -- próximo número de cartão a atribuir a um beneficiário deste card (sequência por card)
    card_number  BIGINT       NOT NULL DEFAULT 1,
    -- 0 = inactivo, 1 = activo
    status            SMALLINT     NOT NULL DEFAULT 0
);

CREATE INDEX ON cards (code);
CREATE INDEX ON cards (status);

INSERT INTO cards (name, code, activation_price, card_number, status) VALUES
    ('Essencial', 'ESS', 0.00, 100000, 1),
    ('Família', 'FAM', 15.00, 200000, 1),
    ('Premium', 'PRM', 25.00, 300000, 1),
    ('Sénior', 'SEN', 10.00, 400000, 1),
    ('Saúde Total', 'TOT', 35.00, 500000, 1),
    ('Estudante', 'EST', 0.00, 600000, 1),
    ('Empresarial', 'EMP', 20.00, 700000, 1),
    ('Clássico', 'CLA', 12.50, 800000, 0);

-- Tarifário por cartão: preço por elemento pagante ativo, em escalões por nº mínimo de
-- pagantes. O escalão aplicável a um cliente é o de maior min_persons <= nº de pagantes ativos.
CREATE TABLE card_prices (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    card_id      BIGINT   NOT NULL REFERENCES cards (id),
    -- nº mínimo de elementos pagantes ativos a partir do qual este escalão se aplica
    min_persons  INTEGER  NOT NULL CHECK (min_persons >= 1),
    -- preço por cada elemento pagante ativo
    price        NUMERIC(11, 3) NOT NULL DEFAULT 0,
    UNIQUE (card_id, min_persons)
);

-- Sem CREATE INDEX ON card_prices (card_id): o índice do UNIQUE acima já tem card_id como
-- coluna inicial e serve as pesquisas por cartão.

-- Seed dos escalões para os 8 cartões acima. Os ids de cards são GENERATED ALWAYS AS IDENTITY,
-- por isso a ligação é feita por code, nunca assumindo ids literais.
INSERT INTO card_prices (card_id, min_persons, price)
SELECT c.id, v.min_persons, v.price
FROM cards c
JOIN (VALUES
    ('ESS', 1, 9.900), ('ESS', 2, 9.200), ('ESS', 3, 8.500), ('ESS', 4, 7.850), ('ESS', 5, 7.250),
    ('FAM', 1, 14.500), ('FAM', 2, 13.250), ('FAM', 3, 12.000), ('FAM', 4, 10.850), ('FAM', 5, 9.750),
    ('PRM', 1, 24.900), ('PRM', 2, 23.200), ('PRM', 3, 21.500), ('PRM', 4, 19.850), ('PRM', 5, 18.250),
    ('SEN', 1, 12.500), ('SEN', 2, 11.600), ('SEN', 3, 10.750), ('SEN', 4, 9.850), ('SEN', 5, 9.000),
    ('TOT', 1, 34.900), ('TOT', 2, 32.400), ('TOT', 3, 30.000), ('TOT', 4, 28.200), ('TOT', 5, 26.500),
    ('EST', 1, 6.500),
    ('EMP', 1, 18.900), ('EMP', 2, 18.350), ('EMP', 3, 17.800), ('EMP', 4, 17.050), ('EMP', 5, 16.250),
    ('EMP', 6, 15.700), ('EMP', 7, 15.150), ('EMP', 8, 14.600), ('EMP', 9, 14.050), ('EMP', 10, 13.500),
    ('CLA', 1, 11.250)
) AS v (code, min_persons, price) ON v.code = c.code;

CREATE TABLE clients (
    id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    agent_id               BIGINT REFERENCES users (id),
    start_at               TIMESTAMPTZ,
    end_at                 TIMESTAMPTZ,
    bank_holder            VARCHAR(64) NOT NULL DEFAULT '',
    bank_name              VARCHAR(64) NOT NULL DEFAULT '',
    nib                    VARCHAR(64) NOT NULL DEFAULT '',
    zipcode                VARCHAR(8)  NOT NULL DEFAULT '',
    zipcode2               VARCHAR(32) NOT NULL DEFAULT '',
    street                 VARCHAR(128) NOT NULL DEFAULT '',
    house                  VARCHAR(32) NOT NULL DEFAULT '',
    location               VARCHAR(64) NOT NULL DEFAULT '',
    city                   VARCHAR(64) NOT NULL DEFAULT '',
    district               VARCHAR(64) NOT NULL DEFAULT '',
    total_persons          SMALLINT    NOT NULL DEFAULT 0,
    total_paying           SMALLINT    NOT NULL DEFAULT 0,
    price                  NUMERIC(11, 2) NOT NULL DEFAULT 0,
    card_id                BIGINT NOT NULL REFERENCES cards (id),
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
    card_id                BIGINT REFERENCES cards (id),
    card_number            BIGINT,
    gender                 VARCHAR(1)  NOT NULL DEFAULT '',
    birth_date             DATE,
    ident_type             SMALLINT    NOT NULL DEFAULT 0,
    ident_number           VARCHAR(32) NOT NULL DEFAULT '',
    nif                    VARCHAR(10) NOT NULL DEFAULT '',
    phone                  VARCHAR(24) NOT NULL DEFAULT '',
    is_paying              BOOLEAN     NOT NULL DEFAULT false,
    status                 SMALLINT    NOT NULL DEFAULT 0,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (card_id, card_number)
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
    content_type VARCHAR(128) NOT NULL DEFAULT '',
    size_bytes   BIGINT       NOT NULL DEFAULT 0,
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
