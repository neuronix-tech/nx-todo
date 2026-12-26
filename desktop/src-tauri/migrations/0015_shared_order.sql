UPDATE tasks SET position = ranked.place
FROM (
  SELECT tasks.id, ROW_NUMBER() OVER (
    ORDER BY CASE statuses.category
      WHEN 'active' THEN 1
      WHEN 'open' THEN 2
      WHEN 'backlog' THEN 3
      WHEN 'done' THEN 5
      WHEN 'canceled' THEN 6
      ELSE 4
    END, statuses.position, statuses.id, tasks.position, tasks.id
  ) AS place
  FROM tasks JOIN statuses ON statuses.id = tasks.status_id
) AS ranked
WHERE tasks.id = ranked.id;

DROP INDEX tasks_status_position;
CREATE INDEX tasks_position ON tasks (position, id);
