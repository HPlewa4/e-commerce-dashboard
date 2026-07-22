# Proof for implementing indexing

After first running:
```
INSERT INTO orders (customer_id, status, total_amount)
SELECT 1, 'NEW', 50.00 FROM generate_series(1, 2000);
```
to increase the size of the database and make the engine decide to use indexing, we ran:
```
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 2;
```
and received this as a result:
```
                                                           QUERY PLAN                                                           
--------------------------------------------------------------------------------------------------------------------------------
 Index Scan using idx_orders_customer_id on orders  (cost=0.28..8.41 rows=2 width=25) (actual time=0.008..0.015 rows=2 loops=1)
   Index Cond: (customer_id = 2)
 Planning Time: 0.186 ms
 Execution Time: 0.044 ms
(4 rows)

```

For the other indexes:
```
INSERT INTO products (sku, name, price, stock_quantity)
SELECT 'JUNK-' || i, 'Junk Product', 1.00, 100
FROM generate_series(1, 2000) AS i;

ANALYZE products;
```
```
EXPLAIN ANALYZE SELECT * FROM products WHERE sku = 'TECH-001';
```
```
                                                         QUERY PLAN                                                         
----------------------------------------------------------------------------------------------------------------------------
 Index Scan using idx_products_sku on products  (cost=0.28..8.29 rows=1 width=35) (actual time=0.020..0.025 rows=1 loops=1)
   Index Cond: ((sku)::text = 'TECH-001'::text)
 Planning Time: 0.066 ms
 Execution Time: 0.044 ms
(4 rows)
```
and 
```
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT 99, 1, 1, 10.00
FROM generate_series(1, 2000);
```
```
EXPLAIN ANALYZE SELECT * FROM order_items WHERE order_id = 12;
```
```
                                                              QUERY PLAN                                                               
---------------------------------------------------------------------------------------------------------------------------------------
 Index Scan using idx_order_items_order_id on order_items  (cost=0.28..8.29 rows=1 width=21) (actual time=0.021..0.023 rows=0 loops=1)
   Index Cond: (order_id = 12)
 Planning Time: 0.080 ms
 Execution Time: 0.042 ms
(4 rows)

```