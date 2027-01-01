-- ألف باء — قاعدة D1 learn-arabic (مطبقة 2027-01-01)
CREATE TABLE IF NOT EXISTS parents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,          -- PBKDF2، كلمة سر 6 أرقام
  recovery_hash TEXT NOT NULL,          -- رمز استرجاع يظهر مرة عند التسجيل
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  policy_version TEXT NOT NULL,
  google_sub TEXT UNIQUE,               -- يُملأ عند تفعيل Google OAuth
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  parent_id TEXT NOT NULL REFERENCES parents(id),
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  parent_id TEXT REFERENCES parents(id),
  kind TEXT NOT NULL,                   -- hope | end_questions | free | support
  answers TEXT NOT NULL,                -- JSON
  status TEXT NOT NULL DEFAULT 'new',   -- new | read | done (هجرة 2027-01-01)
  note TEXT,                            -- ملاحظة رد المدير، لا تُرسل للوالد
  updated_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS usage_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_id TEXT REFERENCES parents(id),
  event TEXT NOT NULL,                  -- setup_done | lesson_start | lesson_done | return_day
  day TEXT NOT NULL,                    -- YYYY-MM-DD فقط، بلا محتوى طفل
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_usage_day ON usage_events(day, event);
CREATE TABLE IF NOT EXISTS rate_limits (
  key_hash TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_parents_google_sub ON parents(google_sub);
