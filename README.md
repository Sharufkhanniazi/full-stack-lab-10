# ShopEase

ShopEase is a static storefront with a NestJS API in `src/`.

## Run the API

Requires Node.js 20 or newer.

```sh
npm install
npm run start:dev
```

## Start PostgreSQL with Docker

Copy `.env.example` to `.env`, choose a local `POSTGRES_PASSWORD`, and set the same password in `DATABASE_URL`. Then start PostgreSQL and the API:

```sh
docker compose up -d db
npm run start:dev
```

The API reads `.env` and connects using `DATABASE_URL`. On startup it creates the `users` table if it does not exist. Signup stores users in PostgreSQL; login reads them from PostgreSQL. Passwords are stored as salted scrypt hashes. Accounts persist in the `postgres_data` Docker volume across container restarts.

The database is available to tools on your computer at `localhost:${POSTGRES_PORT:-5432}`. Sessions and orders still live in API memory, and products are sample data. To stop PostgreSQL while keeping its data, run `docker compose stop db`. To remove the container and its stored data, run `docker compose down -v`.

The API listens on `http://localhost:3000` and uses the `/api` prefix. Set `PORT` to change the port. `STORE_ORIGIN` can be a comma-separated list of allowed storefront origins; when omitted, CORS is open for local development.

## Request pipeline

Requests pass through request-context middleware (request ID and completion log), the global authentication guard, route guards, Nest's parameter binding and global validation pipe, controller/service handlers, the response interceptor, and the exception filter for failures. Successful responses use `{ success, data, meta }`; errors use `{ success: false, error, meta }`. Both include a request ID and timestamp.

The global validation pipe transforms DTOs, strips no unexpected fields silently, and rejects unknown properties. The role guard and `@CurrentUser()` decorator demonstrate authorization and authenticated request context.

## Endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Health status |
| POST | `/api/auth/register` | Public | Create an account and session |
| POST | `/api/auth/login` | Public | Sign in and create a session |
| GET | `/api/products` | Public | Store catalog |
| GET | `/api/products/:id` | Public | Product details |
| GET | `/api/products/admin/inventory` | Admin | Inventory example |
| POST | `/api/orders` | Public | Validate and create a guest order |
| GET | `/api/orders/admin` | Admin | List orders in memory |

The login and signup pages call the auth endpoints and save the returned session token in browser local storage. The storefront navigation shows the signed-in customer and offers logout. Checkout pre-fills account contact details and remembers checkout fields in that browser for the next visit. Accounts and sessions are currently held in memory, so they are cleared when the API restarts. Orders are also in memory and products are sample data; connect a database and a production session strategy before deployment.

Example order request:

```sh
curl -X POST http://localhost:3000/api/orders \
  -H 'Content-Type: application/json' \
  -d '{"customerName":"Sam","email":"sam@example.com","shippingAddress":"1 Market Street","items":[{"productId":"tee","quantity":2}]}'
```
