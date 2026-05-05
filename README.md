# ECOMMERCE-SIMPLE

# 🚀 Project: Ecommerce API with Redis Cache

**Developers**: Ivan Ospino , Darcy Escalante , William Leal , Santiago Capacho  
**Stack**: Node.js · Express · PostgreSQL · Redis · Docker  
**Created**: 28-April-2026 🗓️  
**Pattern**: Cache Aside ⚡

---

## Description

This project is a backend API built with **Express** for managing products and categories in an online store. It uses **PostgreSQL** as the primary database and **Redis** as a caching layer, implementing the **Cache Aside** pattern to optimize read performance.

The API checks Redis before querying the database. On a cache hit, data is returned instantly with the measured response time. On a miss, PostgreSQL is queried, the result is stored in Redis with a TTL, and the data is returned to the client.

The entire stack (Node.js app + PostgreSQL + Redis) runs via **Docker Compose** — no local installation of Postgres or Redis required.

---

## Project Structure

```
ecommerce-simple/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── redis.js
│   │   ├── controllers/
│   │   │   ├── product.controller.js
│   │   │   └── category.controller.js
│   │   ├── middlewares/
│   │   │   └── error.middleware.js
│   │   ├── routes/
│   │   │   ├── product.routes.js
│   │   │   └── category.routes.js
│   │   ├── services/
│   │   │   ├── product.service.js
│   │   │   └── category.service.js
│   │   └── utils/
│   │       └── cacheKeys.js
│   ├── public/                  ← Static frontend served by Express
│   ├── init.sql                 ← DB schema + seed data 
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── app.js
│   ├── server.js
│   └── package.json
└── README.md
```

---

## Module Reference

### `src/config/`
**Purpose**: Database and cache connection configuration.

- `db.js` — PostgreSQL connection pool using `pg`. Connects on startup and logs the result.
- `redis.js` — Redis client using `ioredis` with exponential backoff retry strategy (max 3 attempts).

---

### `src/controllers/`
**Purpose**: Handle HTTP requests, validate input, and send responses.

- `product.controller.js` — Full CRUD for products. Validates `id`, `price`, and `image_url` format before calling the service layer.
- `category.controller.js` — Full CRUD for categories. Prevents deletion of categories that still have products assigned (returns HTTP 409).

---

### `src/middlewares/`
**Purpose**: Centralized Express middleware.

- `error.middleware.js` — Catches all errors forwarded via `next(error)` and returns a consistent JSON error response. Stack trace is included only in `development` mode.

---

### `src/routes/`
**Purpose**: Route definitions — no business logic.

- `product.routes.js` — Maps product endpoints to their controller handlers.
- `category.routes.js` — Maps category endpoints to their controller handlers.

---

### `src/services/`
**Purpose**: Business logic and Cache Aside implementation.

- `product.service.js` — Implements Cache Aside for all product operations. Measures and returns query duration (`time` field) for both Redis hits and PostgreSQL misses. Invalidates relevant cache keys on write operations.
- `category.service.js` — Same pattern for categories. Also checks product references before deleting a category.

---

### `src/utils/`
**Purpose**: Shared utilities and constants.

- `cacheKeys.js` — Centralized Redis key definitions to avoid magic strings across the codebase.

---

### Root Files

| File | Description |
|------|-------------|
| `app.js` | Express setup — CORS, body parsers, request logger, static files, routes, error handler |
| `server.js` | Entry point — eagerly loads DB/Redis connections, starts HTTP server |
| `init.sql` | Creates `categories` and `products` tables, adds FK via `ALTER TABLE`, seeds sample data |
| `Dockerfile` | Builds the Node.js app image using `node:20-alpine` |
| `docker-compose.yml` | Orchestrates `postgres`, `redis`, and `app` services with healthchecks |
| `.dockerignore` | Excludes `node_modules` and `.env` from the Docker build context |

---

## API Endpoints

### Products — `/products`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | Get all products (with `category_name`, `source`, `time`) |
| GET | `/products/:id` | Get product by ID |
| GET | `/products/category/:categoryId` | Get products by category |
| POST | `/products` | Create a new product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |

### Categories — `/categories`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | Get all categories |
| GET | `/categories/:id` | Get category by ID |
| POST | `/categories` | Create a new category |
| PUT | `/categories/:id` | Update a category |
| DELETE | `/categories/:id` | Delete a category (fails if products assigned) |

### Other

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check — returns `{ status: 'ok' }` |

---

## Requirements

- **Docker Desktop** (includes Docker Compose)
- **Node.js 18+** _(only needed for local development without Docker)_

---

## Installation & Running with Docker

### 1. Clone the Repository

```bash
git clone https://github.com/your-user/ecommerce-simple.git
cd ecommerce-simple/backend
```

### 2. Start Everything

```bash
docker compose up --build
```

This will:
1. Build the Node.js app image
2. Start PostgreSQL and wait until healthy
3. Start Redis and wait until healthy
4. Run `init.sql` automatically (creates tables + seeds data on first boot)
5. Start the Express app on `http://localhost:3000`

### 3. Verify

```bash
# Check all containers are running
docker ps

# Health check
curl http://localhost:3000/health
```

### Useful Commands

```bash
# Run in background
docker compose up --build -d

# View app logs
docker compose logs -f app

# Stop all containers
docker compose down

# Stop and delete volumes (full reset — re-runs init.sql on next boot)
docker compose down -v
```

---

## Local Development (without Docker app container)

If you want to run Node.js locally while keeping Postgres and Redis in Docker:

### 1. Start only the infrastructure

```bash
docker compose up postgres redis -d
```

### 2. Create a `.env` file

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_db
DB_USER=postgres
DB_PASSWORD=your_password

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

CACHE_TTL=60
```

### 3. Install dependencies and start

```bash
npm install
npm run dev
```

> **Note**: When running fully inside Docker, `DB_HOST` and `REDIS_HOST` are automatically set to the service names (`postgres` and `redis`) via `docker-compose.yml` — the `.env` file is only used for local development.

---

## Database Inspection

### PostgreSQL

```bash
# Connect to the database
docker exec -it store_postgres psql -U postgres -d store_db

# List tables
\dt

# View table structure
\d products
\d categories

# Query data
SELECT * FROM products;
SELECT * FROM categories;

# Products with their category name
SELECT p.*, c.name AS category_name
FROM products p
LEFT JOIN categories c ON p.category_id = c.id;

# Exit
\q
```

### Redis

```bash
# Connect to Redis CLI
docker exec -it store_redis redis-cli

# View all keys
KEYS *

# Cache — all products (String)
GET products:all

# Cache — single product (String)
GET products:1

# Cache — products by category (String)
GET categories:1

# Cache — all categories (String)
GET categories:all

# Check TTL of a key
TTL products:all

# Exit
exit
```

---
