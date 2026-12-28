ALTER TABLE statuses ADD COLUMN stage TEXT NOT NULL DEFAULT 'open'
  CHECK (stage IN ('inactive', 'backlog', 'open', 'active', 'done', 'canceled'));
UPDATE statuses SET stage = category;
DROP VIEW status_order;
ALTER TABLE statuses DROP COLUMN category;
ALTER TABLE statuses RENAME COLUMN stage TO category;

UPDATE statuses SET category = 'inactive', position = 1 WHERE id = (
  SELECT id FROM statuses AS named
  WHERE name = 'Inactive' COLLATE NOCASE
    AND category IN ('backlog', 'open', 'active')
    AND EXISTS (
      SELECT 1 FROM statuses AS other
      WHERE other.category = named.category AND other.id <> named.id
    )
  ORDER BY position, id LIMIT 1
);

INSERT INTO statuses (id, name, color, category, position)
SELECT CASE WHEN EXISTS (SELECT 1 FROM statuses WHERE id = 'inactive')
         THEN 'default-inactive' ELSE 'inactive' END,
       'Inactive', 'zinc', 'inactive', 1
WHERE NOT EXISTS (SELECT 1 FROM statuses WHERE category = 'inactive');

CREATE VIEW status_order AS
SELECT id AS status_id, ROW_NUMBER() OVER (
  ORDER BY CASE category
    WHEN 'inactive' THEN 1
    WHEN 'backlog' THEN 2
    WHEN 'open' THEN 3
    WHEN 'active' THEN 4
    WHEN 'done' THEN 5
    ELSE 6
  END, position, id
) AS place
FROM statuses;
