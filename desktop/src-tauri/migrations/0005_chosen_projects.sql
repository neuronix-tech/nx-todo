ALTER TABLE integrations ADD COLUMN chosen_groups TEXT NOT NULL DEFAULT '[]';

UPDATE integrations SET waiting_items = NULL,
                        settings = json_set(settings, '$.assignProject', json('false'));
