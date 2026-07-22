# M2: Conceptual Modeling Notes

## 1. Domain & Scope
**Domain:** Retail Orders (Variant 2 - with Authentication)

## 2. Entity Selection Rationale
We selected four core entities to satisfy the requirements while maintaining a normalized structure:

* **Customer:** Represents the user of the system.
    * *Design Decision:* We merged "User" and "Customer" into one to satisfy the authentication requirement without complexity.
* **Product:** Represents the inventory items available.
* **Order:** The transactional header containing who bought the items and when.
* **Order_Item:** The transactional line items. This entity is needed to resolve the Many-to-Many relationship between Orders and Products.

## 3. Relationship Modeling
### The Bridge Table (Resolving M:N)
There is a logical Many-to-Many relationship between **Orders** and **Products**:
* One Order contains multiple Products.
* One Product appears in multiple Orders.

To resolve this in a relational database, we introduced the Bridge Table **`Order_Item`**.
* It holds Foreign Keys to both parents (`order_id`, `product_id`).
* It stores intersection-specific attributes: `quantity` and `unit_price`.

### Cardinalities (Crow's Foot Notation)
* **Customer `||--o{` Order:**
    * A Customer is required for an Order to exist (Mandatory One).
    * A Customer may exist without any Orders (Optional Many).
* **Order `||--|{` Order_Item:**
    * An Order must contain at least one item to be valid (Mandatory Many).
* **Product `||--o{` Order_Item:**
    * A Product can be sold many times (Optional Many), but a sold item must link to a valid Product (Mandatory One).

## 4. Normalization
The schema adheres to Third Normal Form:
* All attributes are atomic (no lists of products in the Order table).
* All non-key attributes in `Order_Item` (like `quantity`) depend on the full composite key (Order + Product), not just part of it.
* There are no transitive dependencies. For example, `customer_address` (if it existed) would be stored in the `Customer` table, not repeated in the `Order` table.

## 5. Diagramming Decisions
* **ERD (Conceptual):** The Entity Relationship Diagram (`diagrams/ERD.png`) focuses purely on entities and relationships. We omitted implementation-specific data types to maintain a high-level view.
* **UML (Logical):** The Class Diagram (`diagrams/UML.png`) includes logical data types (Integer, Decimal) and methods (e.g., `calculateTotal()`) to serve as a blueprint for the application layer (Python/Appsmith) implementation.