# Project Brief: Retail Order System

## 1. Domain Overview
**Domain:** Retail Orders (Variant 2 - with Authentication)
**Goal:** To design and implement a backend that allows users to browse products and place orders. The system manages inventory, tracks orders and keeps a history of purchases.

The system will resolve the Many-to-Many relationship between Orders and Products using a transactional bridge table (Order Items).

## 2. User Stories
The system is designed to support the following key interactions:

### Customer (User)
* As a **Customer**, I want to browse the list of available products so that I can decide what to buy.
* As a **Customer**, I want to create a new order containing multiple products so that I can purchase them in a single transaction.
* As a **Customer**, I want to view my past orders (history) to track my spending and status.

### Administrator
* As an **Admin**, I want to create, update, or delete products to manage the catalog and prices.
* As an **Admin**, I want to view a summary of all orders to fulfill them (change status from 'NEW' to 'SHIPPED').

## 3. Entities & Attributes

| Entity | Description | Key Attributes |
| :--- | :--- | :--- |
| **Customer** | Represents a registered user of the system. | `id` (PK), `email` (Unique), `password_hash`, `full_name`, `created_at` |
| **Product** | An item available for sale. | `id` (PK), `sku` (Unique), `name`, `price`, `stock_quantity` |
| **Order** | A transaction header placed by a customer. | `id` (PK), `customer_id` (FK), `order_date`, `status`, `total_amount` |
| **Order_Item** | A specific line item within an order. | `id` (PK), `order_id` (FK), `product_id` (FK), `quantity`, `unit_price` |

## 4. Business Rules & Constraints

### Cardinality & Relationships
1.  **Customer to Order ($1:N$):**
    * A single **Customer** may place zero, one, or many **Orders**.
    * An **Order** must belong to exactly one **Customer**.
    
2.  **Order to Order_Item ($1:N$):**
    * An **Order** is composed of one or many **Order_Items**. (An order cannot exist without items).
    * An **Order_Item** belongs to exactly one **Order**.

3.  **Product to Order_Item ($1:N$):**
    * A **Product** may appear in zero, one, or many **Order_Items** (across different orders).
    * An **Order_Item** must reference exactly one **Product**.

*(Note: The relationship between Orders and Products is M:N, resolved by the Order_Item bridge table)*.

### Data Constraints
1.  **Identity:** `Customer.email` and `Product.sku` must be unique across the system.
2.  **Financials:** `Product.price` and `Order_Item.unit_price` must be non-negative.
3.  **Inventory:** `Product.stock_quantity` cannot be negative.
4.  **Integrity:** When an Order is deleted (if allowed), its associated `Order_Items` should be automatically removed (Cascade Delete) to prevent orphan records.
5.  **Status Workflow:** An Order `status` is restricted to specific values (e.g., 'NEW', 'DELIVERED', 'SHIPPED', 'CANCELLED').