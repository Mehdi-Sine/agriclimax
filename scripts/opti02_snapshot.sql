-- Run with psql -X -qAt -v ON_ERROR_STOP=1 against the audited project.
BEGIN READ ONLY;
SET LOCAL statement_timeout = '10s';
WITH storage_totals AS (
  SELECT count(*) AS objects,
         coalesce(sum((metadata->>'size')::bigint), 0) AS bytes,
         count(*) FILTER (WHERE metadata->>'size' IS NULL) AS missing_sizes,
         count(*) FILTER (WHERE name LIKE 'journal/v1/%/index.json') AS journal_indexes,
         coalesce(sum((metadata->>'size')::bigint) FILTER (WHERE name LIKE 'journal/v1/%'), 0) AS journal_bytes
  FROM storage.objects
  WHERE bucket_id = 'pra-climate-archives'
)
SELECT json_build_object(
  'observed_at', now(),
  'database_bytes', pg_database_size(current_database()),
  'storage', (SELECT row_to_json(storage_totals) FROM storage_totals),
  'retention_review', (
    SELECT coalesce(json_agg(row_to_json(candidate) ORDER BY candidate.prefix), '[]'::json)
    FROM (
      SELECT CASE
               WHEN name LIKE 'forecast-native/v1/%'
                 THEN split_part(name, '/', 1) || '/' || split_part(name, '/', 2) || '/' || split_part(name, '/', 3) || '/'
               ELSE name
             END AS prefix,
             max(updated_at) AS last_updated,
             sum((metadata->>'size')::bigint) AS bytes,
             count(*) AS objects
      FROM storage.objects
      WHERE bucket_id = 'pra-climate-archives'
        AND (name LIKE 'forecast-native/v1/%/%' OR name LIKE 'candidates/%')
      GROUP BY 1
      HAVING count(*) FILTER (WHERE metadata->>'size' IS NULL) = 0
    ) candidate
  ),
  'editorial_7d', (
    SELECT json_build_object(
      'known_cost_eur', sum(actual_eur),
      'unknown_cost_count', count(*) FILTER (WHERE actual_eur IS NULL),
      'runs', count(*)
    )
    FROM agriclimax_private.editorial_runs
    WHERE edition_date > (now() AT TIME ZONE 'Europe/Paris')::date - 7
      AND edition_date <= (now() AT TIME ZONE 'Europe/Paris')::date
  )
);
COMMIT;
