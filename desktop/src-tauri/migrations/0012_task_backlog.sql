ALTER TABLE statuses ADD COLUMN stage TEXT NOT NULL DEFAULT 'open'
  CHECK (stage IN ('backlog', 'open', 'active', 'done', 'canceled'));
UPDATE statuses SET stage = CASE category WHEN 'archived' THEN 'canceled' ELSE category END;
ALTER TABLE statuses DROP COLUMN category;
ALTER TABLE statuses RENAME COLUMN stage TO category;

ALTER TABLE tasks ADD COLUMN completed_at TEXT;
UPDATE tasks SET completed_at = COALESCE(
  (SELECT MAX(activity.created_at) FROM activity
   WHERE activity.task_id = tasks.id
     AND activity.message = 'moved the task to ' ||
       (SELECT name FROM statuses WHERE statuses.id = tasks.status_id)),
  updated_at
)
WHERE status_id IN (SELECT id FROM statuses WHERE category IN ('done', 'canceled'));

UPDATE statuses SET name = 'Canceled' WHERE category = 'canceled' AND name = 'Archived';

UPDATE statuses SET category = 'backlog' WHERE id = (
  SELECT id FROM statuses
  WHERE category = 'open' AND name = 'Backlog' COLLATE NOCASE
  ORDER BY position LIMIT 1
);

INSERT INTO statuses (id, name, color, category, position)
SELECT CASE WHEN id IN (SELECT id FROM statuses) THEN 'default-' || id ELSE id END,
       name, color, category, 1
FROM (
  SELECT 'backlog' AS id, 'Backlog' AS name, 'zinc' AS color, 'backlog' AS category
  UNION ALL SELECT 'todo', 'To do', 'slate', 'open'
  UNION ALL SELECT 'in-progress', 'In progress', 'amber', 'active'
  UNION ALL SELECT 'done', 'Done', 'emerald', 'done'
  UNION ALL SELECT 'archived', 'Canceled', 'zinc', 'canceled'
) AS standard
WHERE category NOT IN (SELECT category FROM statuses);

UPDATE statuses SET position = ranked.place
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY category ORDER BY position, id) AS place
  FROM statuses
) AS ranked
WHERE statuses.id = ranked.id;

CREATE VIEW status_order AS
SELECT id AS status_id, ROW_NUMBER() OVER (
  ORDER BY CASE category
    WHEN 'backlog' THEN 1
    WHEN 'open' THEN 2
    WHEN 'active' THEN 3
    WHEN 'done' THEN 4
    ELSE 5
  END, position, id
) AS place
FROM statuses;
