-- Idempotent local sample data for business: testautobusiness (3224a8dc-c8b7-4635-94b4-e89743e3a1c0)
-- Run with: pnpm exec wrangler d1 execute bhogal-saas-dev --local --file=seed-local.sql

PRAGMA foreign_keys = ON;

-- 1. Categories
INSERT OR IGNORE INTO categories (id, business_id, name) VALUES
  ('cat-engine', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Engine Parts'),
  ('cat-brakes', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Brakes & Suspension'),
  ('cat-electrical', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Electrical'),
  ('cat-fluids', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Lubricants & Filters');

-- 2. Suppliers
INSERT OR IGNORE INTO suppliers (id, business_id, name, contact_person, phone, email, city, gst_number) VALUES
  ('sup-bharat', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Bharat Auto Distributors', 'Rohan Mehta', '9876543210', 'orders@bharatauto.example', 'Ludhiana', '03AABCU9603R1ZM'),
  ('sup-precision', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Precision Spares India', 'Harpreet Gill', '9811223344', 'sales@precisionspares.example', 'New Delhi', '07AABCP1234F1Z5'),
  ('sup-castrol', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Castrol Regional Depot', 'Neha Kapoor', '9988776655', 'depot@castrol.example', 'Chandigarh', '04AACCC5678G1Z9');

-- 3. Products (amounts in minor units: paise, e.g., 45000 = ₹450.00)
INSERT OR IGNORE INTO products (
  id, business_id, name, description, category_id, supplier_id, sku, part_number,
  cost_price_minor, selling_price_minor, stock_quantity, low_stock_threshold, is_universal
) VALUES
  ('prod-oil-10w40', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Engine Oil 10W-40 (1L)', 'Semi-synthetic 4-stroke motorcycle engine oil', 'cat-fluids', 'sup-castrol', 'OIL-10W40-1L', 'CST-1040-1', 32000, 45000, 28, 8, 1),
  ('prod-oil-filter', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Oil Filter Element', 'OEM-grade paper oil filter element', 'cat-fluids', 'sup-bharat', 'FLT-OIL-01', 'BH-OF-102', 6500, 12000, 35, 10, 0),
  ('prod-air-filter', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Air Filter Foam', 'High-flow washable air filter', 'cat-fluids', 'sup-bharat', 'FLT-AIR-02', 'BH-AF-204', 9000, 16500, 4, 6, 0),
  ('prod-brake-pad-f', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Front Disc Brake Pad Set', 'Ceramic composite front brake pads', 'cat-brakes', 'sup-precision', 'BRK-PAD-F01', 'PS-BP-301', 18000, 32000, 16, 5, 0),
  ('prod-brake-shoe-r', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Rear Brake Shoe Kit', 'Asbestos-free rear drum brake shoe set', 'cat-brakes', 'sup-precision', 'BRK-SHOE-R01', 'PS-BS-305', 14000, 24000, 3, 6, 0),
  ('prod-spark-plug', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Iridium Spark Plug', 'Long-life iridium tip spark plug', 'cat-electrical', 'sup-bharat', 'ELC-SPK-01', 'BH-SP-401', 21000, 35000, 22, 5, 1),
  ('prod-battery-5ah', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', '12V 5Ah MF Battery', 'Sealed maintenance-free two-wheeler battery', 'cat-electrical', 'sup-precision', 'ELC-BAT-5AH', 'PS-BT-501', 95000, 135000, 7, 3, 1),
  ('prod-chain-kit', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Chain & Sprocket Kit', 'Heavy-duty O-ring chain and sprocket set', 'cat-engine', 'sup-precision', 'ENG-CHN-KIT', 'PS-CK-601', 115000, 165000, 9, 4, 0),
  ('prod-clutch-plate', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Clutch Plate Set (5 pc)', 'Friction clutch plate assembly', 'cat-engine', 'sup-bharat', 'ENG-CLT-05', 'BH-CP-702', 42000, 68000, 11, 4, 0),
  ('prod-headlight-led', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'LED Headlight Bulb H4', '35W bright white LED headlight conversion', 'cat-electrical', 'sup-bharat', 'ELC-LED-H4', 'BH-HL-801', 38000, 62000, 14, 5, 1);

-- 4. Barcodes
INSERT OR IGNORE INTO product_barcodes (id, business_id, product_id, barcode, symbology) VALUES
  ('bc-oil-10w40', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-oil-10w40', '8901234560012', 'EAN-13'),
  ('bc-oil-filter', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-oil-filter', '8901234560029', 'EAN-13'),
  ('bc-brake-pad-f', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-brake-pad-f', '8901234560036', 'EAN-13'),
  ('bc-spark-plug', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-spark-plug', '8901234560043', 'EAN-13'),
  ('bc-chain-kit', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-chain-kit', '8901234560050', 'EAN-13');

-- 5. Customers
INSERT OR IGNORE INTO customers (id, business_id, name, phone, email, address) VALUES
  ('cust-rajesh', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Rajesh Sharma', '9876500001', 'rajesh@example.com', 'Model Town, Ludhiana'),
  ('cust-vikram', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Vikram Singh', '9876500002', 'vikram@example.com', 'Sarabha Nagar, Ludhiana'),
  ('cust-anita', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Anita Patel', '9876500003', 'anita@example.com', 'Civil Lines, Ludhiana'),
  ('cust-suresh', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Suresh Kumar', '9876500004', 'suresh@example.com', 'BRS Nagar, Ludhiana');

-- 6. Sales
INSERT OR IGNORE INTO sales (id, business_id, user_id, customer_id, total_amount_minor, status, idempotency_key, created_at) VALUES
  ('sale-001', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-rajesh', 89000, 'completed', 'seed-sale-001', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 days')),
  ('sale-002', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-vikram', 200000, 'completed', 'seed-sale-002', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 days')),
  ('sale-003', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-anita', 135000, 'completed', 'seed-sale-003', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 days')),
  ('sale-004', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-suresh', 97000, 'completed', 'seed-sale-004', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- 7. Sale Items
INSERT OR IGNORE INTO sale_items (id, business_id, sale_id, product_id, quantity, unit_price_minor, subtotal_minor) VALUES
  ('si-001', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-001', 'prod-oil-10w40', 1, 45000, 45000),
  ('si-002', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-001', 'prod-oil-filter', 1, 12000, 12000),
  ('si-003', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-001', 'prod-brake-pad-f', 1, 32000, 32000),
  ('si-004', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-002', 'prod-chain-kit', 1, 165000, 165000),
  ('si-005', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-002', 'prod-spark-plug', 1, 35000, 35000),
  ('si-006', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-003', 'prod-battery-5ah', 1, 135000, 135000),
  ('si-007', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-004', 'prod-spark-plug', 1, 35000, 35000),
  ('si-008', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-004', 'prod-headlight-led', 1, 62000, 62000);

-- 8. Stock Movements
INSERT OR IGNORE INTO stock_movements (id, business_id, product_id, type, quantity, reference_id, notes, user_id, idempotency_key) VALUES
  ('mov-001', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-oil-10w40', 'initial', 29, NULL, 'Initial seed stock', 'local-dev-user', 'seed-mov-001'),
  ('mov-002', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-oil-10w40', 'sale', -1, 'sale-001', 'Sample sale #1', 'local-dev-user', 'seed-mov-002'),
  ('mov-003', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-chain-kit', 'initial', 10, NULL, 'Initial seed stock', 'local-dev-user', 'seed-mov-003'),
  ('mov-004', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-chain-kit', 'sale', -1, 'sale-002', 'Sample sale #2', 'local-dev-user', 'seed-mov-004'),
  ('mov-005', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-battery-5ah', 'initial', 8, NULL, 'Initial seed stock', 'local-dev-user', 'seed-mov-005'),
  ('mov-006', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-battery-5ah', 'sale', -1, 'sale-003', 'Sample sale #3', 'local-dev-user', 'seed-mov-006');

-- 9. Workshop Jobs
INSERT OR IGNORE INTO workshop_jobs (id, business_id, customer_id, sale_id, status, notes, scheduled_at) VALUES
  ('job-001', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-rajesh', 'sale-001', 'completed', 'Periodic oil change and front brake pad replacement', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 days')),
  ('job-002', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-vikram', 'sale-002', 'in_progress', 'Chain & sprocket kit installation and spark plug check', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('job-003', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-anita', NULL, 'pending', 'Electrical checkup and battery voltage test', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+1 days'));

-- ============================================================
-- Extended sample data batch (idempotent)
-- ============================================================

-- 10. Extra Categories
INSERT OR IGNORE INTO categories (id, business_id, name) VALUES
  ('cat-transmission', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Transmission & Cables'),
  ('cat-body', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Body & Accessories');

-- 11. Extra Suppliers
INSERT OR IGNORE INTO suppliers (id, business_id, name, contact_person, phone, email, city, gst_number) VALUES
  ('sup-endurance', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Endurance Auto Parts', 'Aman Verma', '9815500112', 'supply@endurance.example', 'Aurangabad', '27AABCE4321K1Z2'),
  ('sup-bosch', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Bosch Automotive Zone', 'Priya Nair', '9820011223', 'orders@boschzone.example', 'Bengaluru', '29AABCB9876M1Z8');

-- 12. Extra Products
INSERT OR IGNORE INTO products (
  id, business_id, name, description, category_id, supplier_id, sku, part_number,
  cost_price_minor, selling_price_minor, stock_quantity, low_stock_threshold, is_universal
) VALUES
  ('prod-clutch-cable', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Clutch Cable Assembly', 'Teflon-lined smooth clutch cable', 'cat-transmission', 'sup-endurance', 'TRN-CLC-01', 'EN-CC-110', 11000, 19500, 18, 6, 0),
  ('prod-throttle-cable', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Throttle Cable', 'Braided steel accelerator cable', 'cat-transmission', 'sup-endurance', 'TRN-THR-01', 'EN-TC-115', 9500, 17000, 2, 5, 0),
  ('prod-fork-oil', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Front Fork Oil (350ml)', 'Hydraulic suspension fork oil', 'cat-fluids', 'sup-castrol', 'OIL-FRK-350', 'CST-FO-350', 13500, 22000, 19, 5, 1),
  ('prod-coolant-1l', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Engine Coolant (1L)', 'Pre-mixed anti-boil radiator coolant', 'cat-fluids', 'sup-castrol', 'CLN-RAD-1L', 'CST-CL-100', 18000, 28000, 15, 5, 1),
  ('prod-chain-lube', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Chain Lube Spray (250ml)', 'Synthetic O-ring safe chain lubricant', 'cat-fluids', 'sup-castrol', 'LUB-CHN-250', 'CST-LU-250', 16000, 26000, 24, 6, 1),
  ('prod-mirror-set', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Side Rearview Mirror Pair', 'Wide-angle black alloy mirror set', 'cat-body', 'sup-bharat', 'BDY-MIR-PR', 'BH-MR-210', 22000, 38000, 10, 4, 1),
  ('prod-grip-set', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Handlebar Rubber Grips', 'Anti-vibration ribbed handlebar grips', 'cat-body', 'sup-bharat', 'BDY-GRP-01', 'BH-GR-215', 7500, 14000, 3, 6, 1),
  ('prod-horn-12v', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Dual-Tone Horn 12V', 'Waterproof loud dual-tone motorcycle horn', 'cat-electrical', 'sup-bosch', 'ELC-HRN-12V', 'BS-HN-310', 28000, 46000, 0, 4, 1),
  ('prod-indicator-led', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'LED Turn Indicator Set (4 pc)', 'Flexible amber LED blinkers', 'cat-electrical', 'sup-bosch', 'ELC-IND-04', 'BS-IN-315', 24000, 42000, 13, 4, 1),
  ('prod-brake-fluid', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'DOT-4 Brake Fluid (250ml)', 'High-boiling-point hydraulic brake fluid', 'cat-brakes', 'sup-bosch', 'BRK-FLD-250', 'BS-BF-401', 12000, 21000, 17, 5, 1);

-- 13. Extra Barcodes
INSERT OR IGNORE INTO product_barcodes (id, business_id, product_id, barcode, symbology) VALUES
  ('bc-clutch-cable', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-clutch-cable', '8901234560067', 'EAN-13'),
  ('bc-fork-oil', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-fork-oil', '8901234560074', 'EAN-13'),
  ('bc-chain-lube', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-chain-lube', '8901234560081', 'EAN-13'),
  ('bc-mirror-set', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-mirror-set', '8901234560098', 'EAN-13'),
  ('bc-brake-fluid', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'prod-brake-fluid', '8901234560104', 'EAN-13');

-- 14. Extra Customers
INSERT OR IGNORE INTO customers (id, business_id, name, phone, email, address) VALUES
  ('cust-deepak', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Deepak Joshi', '9876500005', 'deepak@example.com', 'Dugri Phase 1, Ludhiana'),
  ('cust-meera', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Meera Gupta', '9876500006', 'meera@example.com', 'Ferozepur Road, Ludhiana'),
  ('cust-karan', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Karan Malhotra', '9876500007', 'karan@example.com', 'Rajguru Nagar, Ludhiana'),
  ('cust-pooja', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Pooja Bhatia', '9876500008', 'pooja@example.com', 'Kitchlu Nagar, Ludhiana'),
  ('cust-arjun', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Arjun Rao', '9876500009', 'arjun@example.com', 'Haibowal, Ludhiana'),
  ('cust-simran', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'Simran Kaur', '9876500010', 'simran@example.com', 'Pakhowal Road, Ludhiana');

-- 15. Extra Sales (spread across the last 30 days)
INSERT OR IGNORE INTO sales (id, business_id, user_id, customer_id, total_amount_minor, status, idempotency_key, created_at) VALUES
  ('sale-005', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-deepak', 71000, 'completed', 'seed-sale-005', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-25 days')),
  ('sale-006', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-meera', 80000, 'completed', 'seed-sale-006', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-20 days')),
  ('sale-007', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-karan', 110000, 'completed', 'seed-sale-007', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-14 days')),
  ('sale-008', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-pooja', 52000, 'completed', 'seed-sale-008', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-10 days')),
  ('sale-009', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-arjun', 147000, 'completed', 'seed-sale-009', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days')),
  ('sale-010', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-simran', 64000, 'completed', 'seed-sale-010', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 days')),
  ('sale-011', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-rajesh', 49000, 'completed', 'seed-sale-011', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 days')),
  ('sale-012', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-deepak', 184500, 'completed', 'seed-sale-012', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 days'));

-- 16. Extra Sale Items
INSERT OR IGNORE INTO sale_items (id, business_id, sale_id, product_id, quantity, unit_price_minor, subtotal_minor) VALUES
  ('si-009', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-005', 'prod-oil-10w40', 1, 45000, 45000),
  ('si-010', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-005', 'prod-chain-lube', 1, 26000, 26000),
  ('si-011', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-006', 'prod-mirror-set', 1, 38000, 38000),
  ('si-012', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-006', 'prod-indicator-led', 1, 42000, 42000),
  ('si-013', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-007', 'prod-clutch-plate', 1, 68000, 68000),
  ('si-014', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-007', 'prod-indicator-led', 1, 42000, 42000),
  ('si-015', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-008', 'prod-chain-lube', 2, 26000, 52000),
  ('si-016', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-009', 'prod-clutch-plate', 1, 68000, 68000),
  ('si-017', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-009', 'prod-brake-fluid', 1, 21000, 21000),
  ('si-018', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-009', 'prod-fork-oil', 1, 22000, 22000),
  ('si-019', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-009', 'prod-air-filter', 1, 16500, 16500),
  ('si-020', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-009', 'prod-clutch-cable', 1, 19500, 19500),
  ('si-021', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-010', 'prod-coolant-1l', 1, 28000, 28000),
  ('si-022', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-010', 'prod-fork-oil', 1, 22000, 22000),
  ('si-023', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-010', 'prod-grip-set', 1, 14000, 14000),
  ('si-024', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-011', 'prod-coolant-1l', 1, 28000, 28000),
  ('si-025', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-011', 'prod-brake-fluid', 1, 21000, 21000),
  ('si-026', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-012', 'prod-chain-kit', 1, 165000, 165000),
  ('si-027', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-012', 'prod-clutch-cable', 1, 19500, 19500);

-- 17. Extra Workshop Jobs
INSERT OR IGNORE INTO workshop_jobs (id, business_id, customer_id, sale_id, status, notes, scheduled_at) VALUES
  ('job-004', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-karan', 'sale-007', 'completed', 'Clutch plate replacement and LED blinker fitment', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-14 days')),
  ('job-005', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-arjun', 'sale-009', 'completed', 'Full fork seal service, brake fluid bleed, air filter swap', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days')),
  ('job-006', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-simran', 'sale-010', 'in_progress', 'Coolant flush and handlebar grip replacement', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('job-007', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'cust-pooja', NULL, 'pending', 'Routine 10,000 km service inspection', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+2 days'));

-- 18. Today's hourly sales (for a realistic "Today's sales" curve from 9 AM to Now)
INSERT OR IGNORE INTO sales (id, business_id, user_id, customer_id, total_amount_minor, status, idempotency_key, created_at) VALUES
  ('sale-t01', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-rajesh', 57000, 'completed', 'seed-sale-t01', strftime('%Y-%m-%dT04:15:00.000Z', 'now')),
  ('sale-t02', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-meera', 74000, 'completed', 'seed-sale-t02', strftime('%Y-%m-%dT06:00:00.000Z', 'now')),
  ('sale-t03', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-vikram', 110000, 'completed', 'seed-sale-t03', strftime('%Y-%m-%dT07:45:00.000Z', 'now')),
  ('sale-t04', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-pooja', 45000, 'completed', 'seed-sale-t04', strftime('%Y-%m-%dT09:30:00.000Z', 'now')),
  ('sale-t05', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-karan', 165000, 'completed', 'seed-sale-t05', strftime('%Y-%m-%dT11:15:00.000Z', 'now')),
  ('sale-t06', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'local-dev-user', 'cust-simran', 83000, 'completed', 'seed-sale-t06', strftime('%Y-%m-%dT12:45:00.000Z', 'now'));

INSERT OR IGNORE INTO sale_items (id, business_id, sale_id, product_id, quantity, unit_price_minor, subtotal_minor) VALUES
  ('si-t01', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t01', 'prod-oil-10w40', 1, 45000, 45000),
  ('si-t02', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t01', 'prod-oil-filter', 1, 12000, 12000),
  ('si-t03', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t02', 'prod-brake-pad-f', 1, 32000, 32000),
  ('si-t04', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t02', 'prod-indicator-led', 1, 42000, 42000),
  ('si-t05', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t03', 'prod-clutch-plate', 1, 68000, 68000),
  ('si-t06', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t03', 'prod-indicator-led', 1, 42000, 42000),
  ('si-t07', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t04', 'prod-oil-10w40', 1, 45000, 45000),
  ('si-t08', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t05', 'prod-chain-kit', 1, 165000, 165000),
  ('si-t09', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t06', 'prod-headlight-led', 1, 62000, 62000),
  ('si-t10', '3224a8dc-c8b7-4635-94b4-e89743e3a1c0', 'sale-t06', 'prod-brake-fluid', 1, 21000, 21000);
