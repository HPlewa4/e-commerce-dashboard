INSERT INTO customers (email, password_hash, full_name) VALUES
('john.doe@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'John Doe'),          -- password
('jane.smith@example.com', 'e10adc3949ba59abbe56e057f20f883e', 'Jane Smith'),        -- 123456
('alice.williams@example.com', 'd8578edf8458ce06fbc5bb76a58c5ca4', 'Alice Williams'), -- qwerty
('bob.brown@example.com', '098f6bcd4621d373cade4e832627b4f6', 'Bob Brown'),           -- test
('charlie.davis@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'Charlie Davis'),  -- password
('diana.miller@example.com', '21232f297a57a5a743894a0e4a801fc3', 'Diana Miller'),     -- admin
('edward.wilson@example.com', 'e10adc3949ba59abbe56e057f20f883e', 'Edward Wilson'),   -- 123456
('fiona.moore@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'Fiona Moore'),      -- password
('george.taylor@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'George Taylor'),  -- password
('hannah.anderson@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'Hannah Anderson'), -- password
('ian.thomas@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'Ian Thomas'),        -- password
('julia.jackson@example.com', 'e10adc3949ba59abbe56e057f20f883e', 'Julia Jackson'),   -- 123456
('kevin.white@example.com', '098f6bcd4621d373cade4e832627b4f6', 'Kevin White'),       -- test
('lisa.harris@example.com', 'd8578edf8458ce06fbc5bb76a58c5ca4', 'Lisa Harris'),       -- qwerty
('michael.martin@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'Michael Martin'), -- password
('natalie.thompson@example.com', '21232f297a57a5a743894a0e4a801fc3', 'Natalie Thompson'), -- admin
('oliver.garcia@example.com', '5f4dcc3b5aa765d61d8327deb882cf99', 'Oliver Garcia'),   -- password
('patricia.robinson@example.com', 'e10adc3949ba59abbe56e057f20f883e', 'Patricia Robinson'), -- 123456
('quentin.lewis@example.com', '098f6bcd4621d373cade4e832627b4f6', 'Quentin Lewis'),   -- test
('rachel.walker@example.com', 'd8578edf8458ce06fbc5bb76a58c5ca4', 'Rachel Walker');   -- qwerty

INSERT INTO products (sku, name, price, stock_quantity) VALUES
('TECH-001', 'High-End Laptop', 1200.00, 15),
('TECH-002', 'Wireless Mouse', 25.50, 100),
('TECH-003', 'Mechanical Keyboard', 85.00, 50),
('TECH-004', '27-inch 4K Monitor', 350.00, 20),
('TECH-005', 'USB-C Hub', 45.00, 75),
('HOME-001', 'Smart Coffee Maker', 150.00, 10),
('HOME-002', 'Robot Vacuum', 299.99, 5),
('HOME-003', 'LED Desk Lamp', 35.00, 40),
('BOOK-001', 'Database Design 101', 49.99, 100),
('BOOK-002', 'Advanced SQL Guide', 55.00, 80);

INSERT INTO orders (customer_id, status, total_amount) VALUES
(1, 'SHIPPED', 1225.50),
(2, 'NEW', 85.00),
(3, 'DELIVERED', 395.00),
(4, 'NEW', 299.99),
(5, 'SHIPPED', 55.00),
(1, 'NEW', 150.00),
(2, 'CANCELLED', 35.00),
(6, 'DELIVERED', 1200.00),
(7, 'SHIPPED', 100.00),
(8, 'NEW', 70.00);

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 1, 1200.00),
(1, 2, 1, 25.50),

(2, 3, 1, 85.00),

(3, 4, 1, 350.00),
(3, 5, 1, 45.00),

(4, 7, 1, 299.99),

(5, 10, 1, 55.00),

(6, 6, 1, 150.00),

(7, 8, 1, 35.00),

(8, 1, 1, 1200.00),

(9, 10, 2, 50.00),

(10, 8, 2, 35.00),


(1, 5, 1, 45.00),
(3, 2, 1, 25.50),
(5, 9, 1, 49.99);