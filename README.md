# E-Commerce Dashboard Project

A full-stack e-commerce application featuring a React frontend, FastAPI backend, and a cloud-hosted PostgreSQL database (Supabase). The system allows customers to browse products, search, place orders, and view their detailed order history and admin can modify the customer, product and order lists.


## Tech Stack
* **Frontend:** React, TypeScript, React Router
* **Backend:** Python, FastAPI, SQLAlchemy
* **Database:** PostgreSQL (Hosted on Supabase)

## Setup & Installation

### 1. Database Setup
The database is hosted online via Supabase.
* The schema and data were initialized using the scripts in the `sql/` folder.
* **Note:** No local PostgreSQL installation is required.

### 2. Environment Variables
1. Navigate to the `app/backend/` folder.
2. Create a new file named `.env`.
3. Copy the contents from `.env.local` into your new `.env` file.
4. Paste the specific environment variables (DB credentials) provided via email after the `=` signs.

### 3. Backend (FastAPI)
Open a terminal in the app folder and run:

```bash
cd app/backend # app\backend on windows
python3 -m venv venv
source venv/bin/activate #or venv\Scripts\activate on windows
pip install -r requirements.txt
uvicorn main:app --reload
```

### 4. Frontend (React)
Open a new terminal window and run:

```bash
cd app/frontend # app\frontend on windows
npm install
npm start
```
* **Note:** in setup we assume that the user has installed: python pip Node.js and npm
## Key Features

* User Authentication: Secure login and registration.
* Product Search: Real-time filtering of available products.
* Shopping Cart: Add items and place dynamic orders.
* Order History: View past orders with status tracking.
* Order Details: "View Items" feature using SQL Views (1:N relationships).
* Performance: Optimized with database indexes for scalability.

