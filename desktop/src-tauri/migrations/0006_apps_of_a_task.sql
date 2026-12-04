UPDATE saved_views SET config = json_set(
  json_remove(config, '$.filters.sources'),
  '$.filters.apps',
  json(replace(json_extract(config, '$.filters.sources'), '"manual"', '"none"'))
) WHERE json_type(config, '$.filters.sources') = 'array';

UPDATE automations SET definition = replace(
  replace(
    definition,
    '{"kind":"sourceIs","value":"manual"}',
    '{"kind":"appIs","value":"none"}'
  ),
  '"kind":"sourceIs"',
  '"kind":"appIs"'
);
