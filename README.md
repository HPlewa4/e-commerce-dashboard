# Retail Order & Inventory Manager

**A full-stack retail order and inventory manager for customers and store administrators.**

The application combines a React storefront with an administration dashboard and a FastAPI/PostgreSQL API. Customers can search the catalog, build a cart, place orders, and review their purchase history. Administrators can manage customers and products, create orders, and move orders through their fulfillment lifecycle.

> This is an educational project. Its current authentication and authorization approach is not suitable for a production deployment; see [Security notes](#security-notes).

## Features

### Customer workspace

- Sign in with a customer account
- Browse and search the product catalog
- Add products to a cart and adjust quantities
- Place multi-item orders with live totals
- View order history, status, and line-item details

### Administration workspace

- Create and delete customer accounts
- Reset customer passwords
- Create, edit, and delete catalog products
- Track stock levels by SKU
- Create quick orders for customers
- Update orders through `NEW`, `SHIPPED`, `DELIVERED`, and `CANCELLED`
- Delete orders and return their quantities to inventory

### Data layer

- Transactional order creation and inventory updates
- PostgreSQL constraints for prices, quantities, unique emails/SKUs, and order statuses
- A normalized order-item bridge table for the orders-to-products relationship
- An order-details SQL view and indexes for common lookups

## Screenshots

| Customer catalog and search | Customer cart |
| --- | --- |
| ![Customer product search](docs/ui/customer_search.png) | ![Customer shopping cart](docs/ui/customer_cart.png) |

| Product administration | Order administration |
| --- | --- |
| ![Admin product management](docs/ui/admin_products.png) | ![Admin order management](docs/ui/admin_orders.png) |

More interface captures are available in [`docs/ui`](docs/ui).

## Tech stack

- **Frontend:** React 18, TypeScript, React Router, Create React App
- **API:** FastAPI, Pydantic, SQLAlchemy
- **Database:** PostgreSQL (the included configuration expects an SSL-enabled database such as Supabase)

## Project structure

```text
.
├── app/
│   ├── backend/          # FastAPI routes, request models, and database session
│   └── frontend/         # React customer and admin interfaces
├── diagrams/             # ERD and UML diagrams
├── docs/                 # Project brief, design notes, and UI captures
└── sql/                  # Schema, seed data, views, and indexes
```

## Getting started

### Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer and npm
- An SSL-enabled PostgreSQL database

### 1. Create the database

Run the scripts in this order against an empty PostgreSQL database:

```text
sql/schema.sql
sql/seed.sql
sql/views.sql
sql/indexes.sql
```

`schema.sql` drops and recreates the application's four tables, so do not run it against a database containing data you need to keep.

### 2. Configure the API

Create `app/backend/.env` with the following values:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-password
```

The administrator is configured through these environment variables rather than stored in the `customers` table.

### 3. Start the backend

From the repository root:

```bash
cd app/backend
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

On Windows PowerShell, activate the environment with `venv\Scripts\Activate.ps1`.

The API runs at `http://localhost:8000`. Interactive API documentation is available at `http://localhost:8000/docs`.

### 4. Start the frontend

In a second terminal, from the repository root:

```bash
cd app/frontend
npm install
npm start
```

Open `http://localhost:3000` and sign in with either the administrator credentials from `.env` or a seeded customer account. For example, the seed data includes `john.doe@example.com` with password `password`.

## API overview

| Area | Endpoints |
| --- | --- |
| Authentication | `POST /login/`, `POST /register/` |
| Customers | `GET /users/`, `PUT /users/{id}/password`, `DELETE /users/{id}` |
| Products | `GET/POST /products/`, `PUT/DELETE /products/{id}` |
| Orders | `GET/POST /orders/`, `PUT /orders/{id}/status`, `DELETE /orders/{id}` |
| Order history | `GET /users/{id}/orders`, `GET /orders/{id}/items` |

## Data model

A customer has many orders, and each order has one or more line items. `order_items` resolves the many-to-many relationship between orders and products while preserving the quantity and price recorded at purchase time.

See the [entity-relationship diagram](diagrams/ERD.png), [UML diagram](diagrams/UML.png), and [project brief](docs/BRIEF.md) for more detail.

## Useful commands

```bash
# Build the frontend for production
cd app/frontend && npm run build

# Run the frontend test runner
cd app/frontend && npm test
```

## Security notes

The project currently hashes customer passwords with MD5, keeps the signed-in user in browser local storage, and does not enforce role-based authorization on API endpoints. Before any real-world use, replace MD5 with a password hashing algorithm such as Argon2 or bcrypt, add server-issued sessions or tokens, protect admin routes in the API, validate ownership of customer resources, and move configurable frontend URLs into environment variables.
