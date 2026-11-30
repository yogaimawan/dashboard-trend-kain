-- Skema Dashboard Tren Kain — MySQL / MariaDB
-- Database: supplie3_kain_trends

CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_date DATE NOT NULL UNIQUE,
  period_label VARCHAR(255) NULL,
  sample_main INT NULL,
  sample_raya INT NULL,
  driver_title VARCHAR(255) NULL,
  driver_note TEXT NULL,
  limitations TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fabrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  rank_no INT NOT NULL,
  fabric_name VARCHAR(255) NOT NULL,
  mentions INT NULL,
  total_sample INT NULL,
  status VARCHAR(32) NULL,
  variants TEXT NULL,
  notes TEXT NULL,
  CONSTRAINT fk_fabrics_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_fabrics_report (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS platforms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  platform VARCHAR(32) NOT NULL,
  top_items TEXT NULL,
  highlights TEXT NULL,
  character_note TEXT NULL,
  CONSTRAINT fk_platforms_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_platforms_report (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS geos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  city VARCHAR(255) NOT NULL,
  mentions INT NULL,
  notes TEXT NULL,
  CONSTRAINT fk_geos_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_geos_report (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS geo_fabrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  city VARCHAR(255) NOT NULL,
  posts_mentioning INT NULL,
  is_thin TINYINT(1) NOT NULL DEFAULT 0,
  fabric_name VARCHAR(255) NOT NULL,
  mentions INT NULL,
  CONSTRAINT fk_geofabrics_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_geofabrics_report (report_id),
  INDEX idx_geofabrics_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fabric_platforms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  fabric_name VARCHAR(255) NOT NULL,
  instagram INT NULL,
  threads INT NULL,
  facebook INT NULL,
  CONSTRAINT fk_fabricplatforms_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_fabricplatforms_report (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
