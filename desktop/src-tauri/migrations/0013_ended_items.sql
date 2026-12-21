ALTER TABLE resources ADD COLUMN ended_at TEXT;

INSERT INTO resources (id, task_id, provider, title, uri, created_at, ended_at)
SELECT lower(hex(randomblob(16))), task_id, 'orca', substr(message, 9), '', created_at, created_at
FROM (
  SELECT activity.task_id, activity.message, activity.created_at, ROW_NUMBER() OVER (
    PARTITION BY activity.task_id ORDER BY activity.created_at DESC, activity.id DESC
  ) AS place
  FROM activity
  JOIN tasks ON tasks.id = activity.task_id
  WHERE activity.actor = 'Orca'
    AND activity.message LIKE 'removed %'
    AND activity.message NOT LIKE '%, which belongs to the previous branch of %'
    AND tasks.deleted_at IS NULL
    AND tasks.completed_at IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM resources WHERE resources.task_id = tasks.id AND resources.provider = 'orca'
    )
) AS removed
WHERE place = 1;

INSERT INTO preferences (key, value)
SELECT 'finished_review', 'pending'
WHERE EXISTS (SELECT 1 FROM resources WHERE ended_at IS NOT NULL);
