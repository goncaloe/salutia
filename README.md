# Salutia

CRM de planos de saúde com **Java Spring Boot** no backend e **Angular** no frontend.

Projeto pessoal, onde demonstro os meus conhecimentos de programação em Java e Angular — desde a modelação de dados e arquitetura backend até à construção da interface.

## Stack

**Backend**
- Java 21 · Spring Boot 4.1
- Spring Data JPA + PostgreSQL 17
- Flyway (migrations versionadas)
- Lombok
- Testcontainers + JUnit 5

**Frontend**
- Angular 21 (standalone components, signals, `httpResource`)
- Angular Material + CDK, com um design system próprio (tokens de cor/tipografia/espaçamento de um protótipo estático, mapeados para o sistema de temas do Material)

**Infra**
- Docker Compose (PostgreSQL local)

## Arquitetura

### Backend

Camadas, separação clara de responsabilidades:

```
Controller --> Service --> Repository --> PostgreSQL
                  |
                  v
                 DTO
```

```
backend/src/main/java/com/salutia/
├── config/       # configuração Spring (CORS, beans)
├── controller/    # endpoints REST
├── service/       # regras de negócio + mapeamento entidade -> DTO
├── repository/    # Spring Data JPA, com Specifications para filtros dinâmicos
├── domain/        # entidades JPA
├── dto/           # objetos expostos pela API
├── exception/     # tratamento de erros global (@RestControllerAdvice)
└── devtools/      # gerador de dados fake (dev)
```

### Frontend

Standalone components e signals de ponta a ponta, sem `NgModule`:

```
frontend/src/app/
├── features/     # uma pasta por rota/domínio — clients é o caso completo, com sub-rotas de detalhe
├── layout/       # shell da aplicação (sidenav, topbar, breadcrumbs)
├── services/     # um serviço por domínio de API — httpResource() para leitura, HttpClient para escrita
├── shared/       # pipes/funções reutilizáveis + componentes de apresentação testados
└── styles/       # design system: tokens CSS ligados ao sistema de temas do Angular Material
```

## Regras de negócio: preço dos contratos

O preço de um contrato não é escrito à mão — é **derivado** do plano contratado e do agregado familiar, e recalculado sempre que uma dessas dependências muda.

### Tarifário (`card_prices`)

Cada cartão (plano) tem escalões de preço definidos por número mínimo de pessoas:

| coluna | tipo | significado |
|---|---|---|
| `card_id` | FK → `cards` | plano a que o escalão pertence |
| `min_persons` | `INTEGER`, `CHECK (>= 1)` | nº mínimo de pagantes para o escalão se aplicar |
| `price` | `NUMERIC(11, 3)` | preço **por cada** elemento pagante ativo |

`UNIQUE (card_id, min_persons)` impede escalões duplicados no mesmo plano.

Exemplo, para o cartão `ESS`: `1 → 9,900`, `3 → 8,500`, `5 → 7,250`. Um contrato com 4 pagantes cai no escalão de `min_persons = 3` e paga `8,500 × 4 = 34,00 €`.

### Cálculo

```
pagantes = client_persons do cliente com is_paying = true AND status = 1
escalão  = card_prices do cartão com o maior min_persons <= pagantes
preço    = escalão.price × pagantes        (arredondado a 2 casas, HALF_UP)
```

Sem pagantes ativos — ou com um cartão sem tarifário definido — o preço é `0`.

O mesmo recálculo mantém coerentes os contadores desnormalizados `clients.total_persons` e `clients.total_paying`, que deixam de poder divergir das linhas de `client_persons`.

### Mudança de plano

`PUT /api/clients/{id}/card` atribui a todos os beneficiários um novo número na sequência do cartão de destino (titular primeiro, portanto com o número mais baixo) e recalcula o preço com o novo tarifário. É idempotente: pedir o cartão que o cliente já tem não consome números da sequência.

### Decisões arquiteturais

- **Preço derivado, não editável.** O campo saiu do payload de edição de contrato. Uma única fonte de verdade — tarifário × pagantes — evita que o valor gravado divirja do que as regras produzem.
- **`clients.card_id` obrigatório** (`NOT NULL`). Sem cartão não há tarifário aplicável, logo não haveria preço definível.
- **Escalões em tabela, não em código.** Alterar preços é um `INSERT`/`UPDATE`, não um deploy.
- **3 casas decimais no tarifário, 2 no total.** O preço unitário admite escalões finos sem perder precisão; o total é arredondado `HALF_UP` a 2 casas, alinhado com as restantes colunas monetárias do schema (`NUMERIC(11, 2)`) e com o valor efetivamente cobrado.
- **Sequência de números de cartão na base de dados**, não em Java: `UPDATE cards SET card_number = card_number + 1 WHERE id = ? RETURNING card_number - 1` toma lock de linha até ao commit, serializando pedidos concorrentes sem lock aplicacional. A unicidade é garantida por `UNIQUE (card_id, card_number)`, que permite o mesmo número em planos diferentes.
- **Recálculo explícito no serviço**, não em triggers de base de dados nem em listeners JPA (`@PostPersist` e afins). Fica visível e testável no ponto exato onde a alteração acontece, em vez de num efeito lateral implícito.

## Destaques técnicos

- **Modelo de dados relacional** cobrindo o domínio de um CRM de planos de saúde (`clients`, `client_persons`, `users`, `cards`, `card_prices`, `client_payments`, `client_recurrents`, `companies`, `documents`, `definitions`), com tabela de dados de referência (`definitions`) já populada.
- **Preço de contrato derivado** a partir de um tarifário por escalões e do número de elementos pagantes ativos, recalculado em cada alteração das suas dependências — ver [Regras de negócio](#regras-de-negócio-preço-dos-contratos).
- **Migrations versionadas com Flyway**, aplicadas automaticamente no arranque.
- **Filtros dinâmicos com JPA Specifications** — pesquisa e filtragem de clientes compostas em runtime a partir dos parâmetros pedidos, sem uma query fixa por combinação de filtro.
- **Gerador de dados fake para desenvolvimento**: perfil Spring dedicado (`seed`) que popula `users`/`clients` com dados realistas em formato português (nomes, NIF com checksum válido, telefone, código postal) via DataFaker — repetível, sem afetar o arranque normal da aplicação.
- **Testcontainers** configurado para testes de integração contra PostgreSQL real, não mocks nem H2.
- **Frontend orientado a signals**: estado do lado do cliente com `signal`/`computed`, dados remotos com `httpResource()`, e as poucas pontes RxJS necessárias (debounce da pesquisa, eventos do router) isoladas via `toSignal`/`toObservable` em vez de espalhadas pela aplicação.
- **Design system com ponte de tokens**: tokens de um protótipo estático (cor, tipografia, espaçamento) são mapeados para os tokens `--mat-sys-*` do Angular Material, permitindo usar componentes Material prontos (diálogos, tabelas, formulários) com a identidade visual original, sem reescrever CSS componente a componente.
- **Componentes partilhados acessíveis e testados** — por exemplo a paginação (`Pager`), com navegação por teclado, `aria-current`/`aria-live` e testes unitários dedicados à lógica de truncagem de páginas.

## Como correr localmente

```bash
# 1. Base de dados
docker compose up -d

# 2. Backend (http://localhost:8080)
cd backend
mvn spring-boot:run

# (opcional) popular a BD com dados fake
# nota: no Prompt de Comando / PowerShell do Windows, os argumentos -D têm de estar entre aspas,
# caso contrário o mvn.cmd interpreta mal os pontos e dá "Unknown lifecycle phase"
mvn spring-boot:run "-Dspring-boot.run.profiles=seed" "-Dspring-boot.run.arguments=--seed.count=50"

# 3. Frontend (http://localhost:4200)
cd frontend
npm install
npm start
```

As portas 8080 e 4200 são as deste checkout. Numa worktree criada pelo `git-wt` o
backend e o frontend arrancam nas portas do `.env.local` gerado na raiz da worktree,
para que várias worktrees possam correr ao mesmo tempo sem disputarem as mesmas
portas. Os comandos acima não mudam: cada um lê a sua porta.

### Hooks de git

O repositório traz um hook `commit-msg` em `.githooks/` que valida a mensagem contra
as regras de `AGENTS.md`. O git não ativa hooks versionados sozinho, por isso num
clone novo é preciso ligá-lo uma vez (fica válido para todas as worktrees):

```bash
git config core.hooksPath .githooks
```

### Em alternativa ao Docker: base de dados num host externo (perfil `dev`)

O perfil `dev` aponta o backend para um PostgreSQL alojado num host externo em vez do
contentor local, dispensando o passo 1. As credenciais ficam em `backend/.env`,
que está no `.gitignore` e nunca é versionado:

```bash
cd backend
cp .env.example .env      # preencher com os dados de conexão ao PostgreSQL  
mvn spring-boot:run "-Dspring-boot.run.profiles=dev"

# com dados fake, acumulando os dois perfis
mvn spring-boot:run "-Dspring-boot.run.profiles=dev,seed" "-Dspring-boot.run.arguments=--seed.count=50"
```

As migrations do Flyway são aplicadas ao PostgreSQL externo no arranque, tal como acontece
com o Postgres local. Os testes de integração continuam a usar Testcontainers e
não são afetados por este perfil.

## Estado atual

Projeto em desenvolvimento ativo. Já implementado: base do backend (camadas, migrations, endpoints de leitura e edição de clientes), o motor de preços descrito acima, e a área de Clientes no frontend — listagem paginada e filtrável, ficha de detalhe com edição de contrato, notas, morada, beneficiários e mudança de plano.

Em falta no motor de preços: gestão do tarifário pela aplicação (hoje os escalões de `card_prices` são semeados pela migration e alteram-se em SQL) e, com ela, a repropagação em massa dos preços aos contratos existentes quando um escalão muda — atualmente o recálculo só é disparado por alterações no próprio cliente.

Próximos passos: CRUD completo das restantes entidades do domínio, autenticação e testes automatizados no frontend.
