insert into orders (id, order_date, customer, state) values
 ('BC-2406', '2026-11-24', 'Atelier Safran', 'CONFIRMED'),
 ('BC-2405', '2026-11-24', 'Maison Rive', 'PENDING'),
 ('BC-2304', '2026-11-23', 'Studio Dune', 'CONFIRMED'),
 ('BC-2303', '2026-11-23', 'Dar Indigo', 'PENDING'),
 ('BC-2202', '2026-11-22', 'Maison Rive', 'CONFIRMED'),
 ('BC-2101', '2026-11-21', 'Atelier Safran', 'CANCELED');

insert into product_item (id, order_id, product_id, quantity, price) values
 (1, 'BC-2406', 'AT-101', 4, 85), (2, 'BC-2406', 'AT-102', 2, 120), (3, 'BC-2406', 'AT-103', 1, 160),
 (4, 'BC-2405', 'AT-104', 2, 295), (5, 'BC-2304', 'AT-105', 3, 240),
 (6, 'BC-2303', 'AT-106', 1, 380), (7, 'BC-2202', 'AT-102', 6, 120), (8, 'BC-2101', 'AT-101', 2, 85);
