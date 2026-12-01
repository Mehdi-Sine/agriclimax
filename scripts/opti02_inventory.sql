-- Private export, compatible with scripts/opti01_objects.py.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '10s';
SELECT json_build_object(
  'key', name, 'bytes', (metadata->>'size')::bigint,
  'etag', metadata->>'eTag', 'content_type', metadata->>'mimetype',
  'created_at', created_at, 'updated_at', updated_at
)
FROM storage.objects
WHERE bucket_id = 'pra-climate-archives'
ORDER BY name;
COMMIT;
