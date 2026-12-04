CREATE TABLE project_links (
  provider TEXT NOT NULL,
  external_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('repository', 'project', 'team')),
  name TEXT NOT NULL,
  repository TEXT,
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  is_primary INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (provider, external_id)
);

CREATE UNIQUE INDEX project_links_primary ON project_links (project_id) WHERE is_primary = 1;

ALTER TABLE projects ADD COLUMN has_own_name INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN has_own_project INTEGER NOT NULL DEFAULT 0;

UPDATE resources SET metadata = json_set(metadata, '$.containers', json_array(
  CASE provider
    WHEN 'orca' THEN substr(external_id, 1, instr(external_id, '::') - 1)
    WHEN 'github' THEN substr(external_id, 1, instr(external_id, '#') - 1)
    ELSE substr(external_id, 1, instr(external_id, '-') - 1)
  END
))
WHERE (provider = 'orca' AND instr(external_id, '::') > 1)
   OR (provider = 'github' AND instr(external_id, '#') > 1)
   OR (provider = 'linear' AND instr(external_id, '-') > 1);

INSERT OR IGNORE INTO project_links (provider, external_id, kind, name, repository, project_id)
SELECT resources.provider,
       json_extract(metadata, '$.containers[0]'),
       'repository',
       project_sources.name,
       CASE resources.provider WHEN 'github' THEN json_extract(metadata, '$.containers[0]') END,
       project_sources.project_id
FROM resources
JOIN project_sources ON project_sources.name = json_extract(metadata, '$.repository')
WHERE resources.provider IN ('orca', 'github')
  AND project_sources.project_id IS NOT NULL
  AND json_extract(metadata, '$.containers[0]') IS NOT NULL
ORDER BY resources.created_at;

UPDATE project_links SET is_primary = 1 WHERE rowid IN (
  SELECT id FROM (
    SELECT project_links.rowid AS id, row_number() OVER (
      PARTITION BY project_id
      ORDER BY provider <> 'orca', project_links.name <> projects.name, project_links.rowid
    ) AS place
    FROM project_links JOIN projects ON projects.id = project_id
  ) WHERE place = 1
);

UPDATE projects SET has_own_name = 1 WHERE EXISTS (
  SELECT 1 FROM project_links
  WHERE project_id = projects.id AND is_primary = 1 AND project_links.name <> projects.name
);

CREATE VIEW source_projects AS
SELECT tasks.id AS task_id, (
  SELECT project_links.project_id
  FROM resources
  JOIN json_each(resources.metadata, '$.containers') AS container
  JOIN project_links ON project_links.provider = resources.provider
                    AND project_links.external_id = container.value
  WHERE resources.task_id = tasks.id
  ORDER BY project_links.kind = 'team', project_links.kind = 'project',
           project_links.provider <> 'orca', resources.created_at, resources.id
  LIMIT 1
) AS project_id
FROM tasks;

UPDATE tasks SET has_own_project = 1
WHERE project_id IS NOT (SELECT project_id FROM source_projects WHERE task_id = tasks.id);

DROP TABLE project_sources;

UPDATE integrations SET
  waiting_items = NULL,
  chosen_groups = (
    SELECT json_group_array(DISTINCT json_extract(metadata, '$.containers[0]'))
    FROM resources
    WHERE resources.provider = integrations.provider
      AND json_extract(metadata, '$.containers[0]') IS NOT NULL
      AND json_extract(metadata, '$.repository') IN (SELECT value FROM json_each(chosen_groups))
  )
WHERE provider IN ('orca', 'github') AND chosen_groups <> '[]';

UPDATE integrations SET settings = json_remove(settings, '$.assignProject');
