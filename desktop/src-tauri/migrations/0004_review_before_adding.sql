ALTER TABLE integrations ADD COLUMN waiting_items TEXT;

UPDATE integrations SET settings = json_set(settings, '$.createTasks', json('false'));
