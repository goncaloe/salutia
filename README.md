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

## Destaques técnicos

- **Modelo de dados relacional** cobrindo o domínio de um CRM de planos de saúde (`clients`, `users`, `cards`, `client_payments`, `client_recurrents`, `companies`, `documents`, `definitions`), com tabela de dados de referência (`definitions`) já populada.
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

## Estado atual

Projeto em desenvolvimento ativo. Já implementado: base do backend (camadas, migrations, endpoints de leitura e edição de clientes) e a área de Clientes no frontend — listagem paginada e filtrável, ficha de detalhe com edição de contrato, notas, morada e beneficiários. Próximos passos: CRUD completo das restantes entidades do domínio, autenticação e testes automatizados no frontend.
