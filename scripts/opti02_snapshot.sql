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
