ALTER TABLE tasks ADD COLUMN origin TEXT NOT NULL DEFAULT 'manual';
UPDATE tasks SET origin = source;
ALTER TABLE tasks DROP COLUMN source;
ALTER TABLE tasks RENAME COLUMN origin TO source;

ALTER TABLE status_mappings ADD COLUMN label TEXT NOT NULL DEFAULT '';

CREATE TABLE ignored_items (
  provider TEXT NOT NULL,
  external_id TEXT NOT NULL,
  PRIMARY KEY (provider, external_id)
) WITHOUT ROWID;

CREATE TABLE project_sources (
  name TEXT PRIMARY KEY NOT NULL COLLATE NOCASE,
  project_id TEXT REFERENCES projects (id) ON DELETE SET NULL
) WITHOUT ROWID;

INSERT INTO project_sources (name, project_id) SELECT name, id FROM projects;

CREATE TABLE task_dependencies (
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  blocker_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  PRIMARY KEY (task_id, blocker_id),
  CHECK (task_id <> blocker_id)
) WITHOUT ROWID;
