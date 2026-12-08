CREATE TABLE alarms (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  time TEXT NOT NULL,
  date TEXT,
  repeat_days INTEGER NOT NULL DEFAULT 0,
  is_on INTEGER NOT NULL DEFAULT 1,
  rings_at TEXT,
  is_snoozed INTEGER NOT NULL DEFAULT 0,
  ringing_since TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX alarms_task ON alarms (task_id, created_at);
CREATE INDEX alarms_rings_at ON alarms (rings_at) WHERE is_on = 1;
