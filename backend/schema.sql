-- Sprint Oracle — Database schema (PostgreSQL / MariaDB compatible)
-- Run with: psql -f schema.sql  (or via mysql client for MariaDB)

CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  username        VARCHAR(64)  NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS developers (
  id                          SERIAL PRIMARY KEY,
  name                        VARCHAR(120) NOT NULL,
  seniority                   VARCHAR(20)  NOT NULL CHECK (seniority IN ('Junior','Mid','Senior','Staff')),
  current_workload_percentage NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (current_workload_percentage BETWEEN 0 AND 100),
  historical_avg_hours        NUMERIC(6,2) NOT NULL DEFAULT 8.0,
  created_at                  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id                    SERIAL PRIMARY KEY,
  title                 VARCHAR(200) NOT NULL,
  description           TEXT         NOT NULL,
  developer_id          INTEGER      REFERENCES developers(id) ON DELETE SET NULL,
  initial_estimate      NUMERIC(6,2),       -- hours estimated by engine
  actual_time_spent     NUMERIC(6,2),       -- hours logged on completion
  estimated_story_points INTEGER,
  confidence_score      NUMERIC(5,2),       -- 0..100
  status                VARCHAR(20) NOT NULL DEFAULT 'Backlog'
                        CHECK (status IN ('Backlog','In Progress','Review','Done')),
  created_at            TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tasks_developer ON tasks(developer_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status    ON tasks(status);

-- Seed data
INSERT INTO developers (name, seniority, current_workload_percentage, historical_avg_hours) VALUES
  ('Ada Okafor',  'Staff',  82, 6.2),
  ('Liam Tanaka', 'Senior', 55, 7.4),
  ('Maya Rivera', 'Mid',    38, 9.1),
  ('Noah Patel',  'Junior', 21, 12.5);
