-- Jal Access database schema and seed data

DROP DATABASE IF EXISTS jal_access;
CREATE DATABASE jal_access CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jal_access;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin','TubewellOwner','Farmer') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE tubewells (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(255) NOT NULL,
  capacity_liters INT NOT NULL,
  status ENUM('active','maintenance') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tubewell_status (status)
);

CREATE TABLE farmers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(120) NOT NULL,
  last_name VARCHAR(120) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  village VARCHAR(150) NOT NULL,
  tubewell_id INT NULL,
  status ENUM('active','blocked') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (tubewell_id) REFERENCES tubewells(id) ON DELETE SET NULL,
  INDEX idx_farmer_status (status),
  INDEX idx_farmer_tubewell (tubewell_id)
);

CREATE TABLE water_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tubewell_id INT NOT NULL,
  farmer_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  notes VARCHAR(300),
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tubewell_id) REFERENCES tubewells(id) ON DELETE CASCADE,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_schedule_tubewell (tubewell_id),
  INDEX idx_schedule_farmer (farmer_id),
  INDEX idx_schedule_window (start_time, end_time)
);

CREATE TABLE access_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  tubewell_id INT NOT NULL,
  requested_date DATE NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  owner_notes VARCHAR(300),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
  FOREIGN KEY (tubewell_id) REFERENCES tubewells(id) ON DELETE CASCADE,
  INDEX idx_request_status (status),
  INDEX idx_request_farmer (farmer_id)
);

CREATE TABLE usage_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  tubewell_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  liters_consumed DECIMAL(10,2) NOT NULL,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
  FOREIGN KEY (tubewell_id) REFERENCES tubewells(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_usage_farmer (farmer_id),
  INDEX idx_usage_tubewell (tubewell_id)
);

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  status ENUM('pending','paid','overdue') NOT NULL DEFAULT 'pending',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_payment_status (status),
  INDEX idx_payment_farmer (farmer_id)
);

CREATE TABLE disputes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  issue_type ENUM('billing','access','usage','schedule') NOT NULL,
  description TEXT NOT NULL,
  status ENUM('open','resolved','rejected') NOT NULL DEFAULT 'open',
  resolution_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
  INDEX idx_dispute_status (status)
);

CREATE TABLE audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action_type VARCHAR(120) NOT NULL,
  action_details TEXT NOT NULL,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_audit_user (user_id)
);

CREATE VIEW view_daily_usage_summary AS
SELECT
  DATE(start_time) AS usage_date,
  COUNT(*) AS sessions,
  SUM(liters_consumed) AS total_liters
FROM usage_logs
GROUP BY DATE(start_time);

CREATE VIEW view_farmer_usage_summary AS
SELECT
  f.id AS farmer_id,
  f.first_name,
  f.last_name,
  COUNT(u.id) AS sessions,
  SUM(u.liters_consumed) AS total_liters
FROM farmers f
LEFT JOIN usage_logs u ON u.farmer_id = f.id
GROUP BY f.id;

CREATE VIEW view_pending_requests AS
SELECT
  r.id,
  f.first_name,
  f.last_name,
  t.name AS tubewell_name,
  r.requested_date,
  r.status
FROM access_requests r
JOIN farmers f ON r.farmer_id = f.id
JOIN tubewells t ON r.tubewell_id = t.id
WHERE r.status = 'pending';

DELIMITER $$
CREATE PROCEDURE sp_block_unblock_farmer(IN p_farmer_id INT, IN p_status VARCHAR(20))
BEGIN
  UPDATE farmers SET status = p_status WHERE id = p_farmer_id;
  INSERT INTO audit_log (user_id, action_type, action_details)
  VALUES (NULL, 'block_unblock_farmer', CONCAT('Farmer ', p_farmer_id, ' status updated to ', p_status));
END$$

CREATE PROCEDURE sp_generate_monthly_billing(IN p_month DATE)
BEGIN
  INSERT INTO payments (farmer_id, amount, payment_date, status, created_by)
  SELECT
    f.id,
    COALESCE(SUM(u.liters_consumed) * 1.5, 0),
    LAST_DAY(p_month),
    CASE WHEN COALESCE(SUM(u.liters_consumed), 0) = 0 THEN 'paid' ELSE 'pending' END,
    NULL
  FROM farmers f
  LEFT JOIN usage_logs u ON u.farmer_id = f.id AND DATE(u.start_time) BETWEEN p_month AND LAST_DAY(p_month)
  GROUP BY f.id;
END$$
DELIMITER ;

INSERT INTO users (name, email, password, role) VALUES
('System Admin', 'admin@jalaccess.local', '$2b$12$FJfB73YWoEoMzYt7t1pKX.rY9KpNLNTIoJB4l1Q8JjkW5v4ukwYIi', 'Admin'),
('Owner One', 'owner@jalaccess.local', '$2b$12$FJfB73YWoEoMzYt7t1pKX.rY9KpNLNTIoJB4l1Q8JjkW5v4ukwYIi', 'TubewellOwner');

INSERT INTO tubewells (name, location, capacity_liters, status) VALUES
('Riverbend Tube', 'North Village', 12000, 'active'),
('Greenfield Well', 'East Hamlet', 16000, 'maintenance');

INSERT INTO farmers (first_name, last_name, email, phone, village, tubewell_id, status) VALUES
('Arjun', 'Patel', 'arjun@farm.local', '9876500012', 'North Village', 1, 'active'),
('Sita', 'Devi', 'sita@farm.local', '9876500023', 'East Hamlet', 1, 'active'),
('Raju', 'Kumar', 'raju@farm.local', '9876500034', 'East Hamlet', 2, 'blocked');

INSERT INTO water_schedules (tubewell_id, farmer_id, start_time, end_time, notes, created_by) VALUES
(1, 1, '2026-06-01 06:00:00', '2026-06-01 08:00:00', 'Morning irrigation', 2),
(1, 2, '2026-06-01 08:30:00', '2026-06-01 10:30:00', 'Second shift', 2);

INSERT INTO access_requests (farmer_id, tubewell_id, requested_date, status, owner_notes) VALUES
(1, 1, '2026-06-05', 'approved', 'OK for scheduled slot'),
(3, 2, '2026-06-06', 'pending', NULL);

INSERT INTO usage_logs (farmer_id, tubewell_id, start_time, end_time, liters_consumed, created_by) VALUES
(1, 1, '2026-05-28 06:10:00', '2026-05-28 07:45:00', 1250.50, 2),
(2, 1, '2026-05-28 08:30:00', '2026-05-28 10:00:00', 1420.75, 2);

INSERT INTO payments (farmer_id, amount, payment_date, status, created_by) VALUES
(1, 1875.75, '2026-05-30', 'paid', 1),
(2, 2131.13, '2026-05-30', 'pending', 1);

INSERT INTO disputes (farmer_id, issue_type, description, status, resolution_notes) VALUES
(2, 'billing', 'Charged incorrect fee for last month.', 'open', NULL);
