CREATE TABLE statuses (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('open', 'active', 'done', 'archived')),
  position REAL NOT NULL
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL
);

CREATE TABLE tags (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  color TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY NOT NULL,
  number INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status_id TEXT NOT NULL REFERENCES statuses (id),
  priority TEXT NOT NULL DEFAULT 'none' CHECK (priority IN ('urgent', 'high', 'medium', 'low', 'none')),
  project_id TEXT REFERENCES projects (id) ON DELETE SET NULL,
  due_date TEXT,
  position REAL NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('manual', 'orca', 'linear')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX tasks_status_position ON tasks (status_id, position) WHERE deleted_at IS NULL;

CREATE TABLE task_tags (
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
  PRIMARY KEY (task_id, tag_id)
) WITHOUT ROWID;

CREATE TABLE subtasks (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  is_done INTEGER NOT NULL DEFAULT 0,
  position REAL NOT NULL
);

CREATE INDEX subtasks_task ON subtasks (task_id, position);

CREATE TABLE resources (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  external_id TEXT,
  title TEXT NOT NULL,
  uri TEXT NOT NULL,
  external_status TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  missed_polls INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX resources_task ON resources (task_id, created_at);
CREATE UNIQUE INDEX resources_external ON resources (provider, external_id) WHERE external_id IS NOT NULL;

CREATE TABLE activity (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  actor TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX activity_task ON activity (task_id, created_at DESC);

CREATE TABLE saved_views (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  config TEXT NOT NULL,
  position REAL NOT NULL
);

CREATE TABLE integrations (
  provider TEXT PRIMARY KEY NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 0,
  settings TEXT NOT NULL,
  last_synced_at TEXT,
  last_error TEXT
);

CREATE TABLE external_statuses (
  provider TEXT NOT NULL,
  scope TEXT NOT NULL,
  external_id TEXT NOT NULL,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT '',
  color TEXT,
  position REAL NOT NULL,
  PRIMARY KEY (provider, scope, external_id)
) WITHOUT ROWID;

CREATE TABLE status_mappings (
  provider TEXT NOT NULL,
  external_status TEXT NOT NULL,
  examples TEXT NOT NULL DEFAULT '',
  status_id TEXT REFERENCES statuses (id) ON DELETE SET NULL,
  PRIMARY KEY (provider, external_status)
) WITHOUT ROWID;

CREATE TABLE outbox (
  resource_id TEXT PRIMARY KEY NOT NULL REFERENCES resources (id) ON DELETE CASCADE,
  target_status TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL,
  last_error TEXT
);

CREATE TABLE automations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  definition TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE automation_runs (
  id TEXT PRIMARY KEY NOT NULL,
  automation_id TEXT NOT NULL REFERENCES automations (id) ON DELETE CASCADE,
  task_title TEXT NOT NULL,
  is_success INTEGER NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX automation_runs_recent ON automation_runs (automation_id, created_at DESC);

CREATE TABLE preferences (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

INSERT INTO statuses (id, name, color, category, position) VALUES
  ('todo', 'To do', 'slate', 'open', 1),
  ('in-progress', 'In progress', 'amber', 'active', 2),
  ('needs-review', 'Needs review', 'violet', 'active', 3),
  ('waiting', 'Waiting', 'sky', 'active', 4),
  ('done', 'Done', 'emerald', 'done', 5),
  ('archived', 'Archived', 'zinc', 'archived', 6);
