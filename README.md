# Salutia

CRM de planos de saúde com **Java Spring Boot** no backend e **Angular** no frontend.

Projeto pessoal, onde demonstro os meus conhecimentos de programação em Java e Angular — desde a modelação de dados e arquitetura backend até à construção da interface.

## Stack

**Backend**
- Java 21 · Spring Boot 3.5
- Spring Data JPA + PostgreSQL 17
- Flyway (migrations versionadas)
- MapStruct + Lombok
- Testcontainers + JUnit 5

**Frontend**
- Angular 21 (standalone components, signals)
- Spartan UI (componentes estilo shadcn) + Tailwind CSS 4

**Infra**
- Docker Compose (PostgreSQL local)

## Arquitetura

Backend em camadas, separação clara de responsabilidades:

```
Controller --> Service --> Repository --> PostgreSQL
              |     ^
              v     |
            Mapper <--> DTO
```

```
backend/src/main/java/com/salutia/
├── config/       # configuração Spring (CORS, beans)
├── controller/    # endpoints REST
├── service/       # regras de negócio
├── repository/    # Spring Data JPA
├── domain/        # entidades JPA
├── dto/           # objetos expostos pela API
├── mapper/        # entidade <-> DTO (MapStruct)
├── exception/     # tratamento de erros global
└── devtools/      # gerador de dados fake (dev)
```

## Destaques técnicos

- **Modelo de dados relacional** cobrindo o domínio de um CRM de planos de saúde (`clients`, `users`, `cards`, `client_payments`, `client_recurrents`, `companies`, `documents`, `definitions`), com tabela de dados de referência (`definitions`) já populada.
- **Migrations versionadas com Flyway**, aplicadas automaticamente no arranque.
- **Gerador de dados fake para desenvolvimento**: perfil Spring dedicado (`seed`) que popula `users`/`clients` com dados realistas em formato português (nomes, NIF com checksum válido, telefone, código postal) via DataFaker — repetível, sem afetar o arranque normal da aplicação.
- **Testcontainers** configurado para testes de integração contra PostgreSQL real.

## Como correr localmente

```bash
# 1. Base de dados
docker compose up -d

# 2. Backend (http://localhost:8080)
cd backend
mvn spring-boot:run

# (opcional) popular a BD com dados fake
mvn spring-boot:run -Dspring-boot.run.profiles=seed -Dspring-boot.run.arguments=--seed.count=50

# 3. Frontend (http://localhost:4200)
cd frontend
npm install
npm start
```

## Estado atual

Projeto em desenvolvimento ativo. Já implementado: base do backend (camadas, migrations, `GET /api/clients`) e da interface (layout, sidebar, páginas iniciais). Próximos passos: CRUD completo de clientes, autenticação e as restantes entidades do domínio.
