#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
name="agriclimax-t36-ledger-$$"
image='postgres:17@sha256:ff87138949ad9a46f32ff23bd6852b52ce024a13dffe9b4087be98292cdd3b4f'
docker_local() { env -u DOCKER_HOST -u DOCKER_CONTEXT -u DOCKER_TLS -u DOCKER_TLS_VERIFY -u DOCKER_CERT_PATH docker --host=unix:///var/run/docker.sock "$@"; }
docker_local run --detach --name "$name" -e POSTGRES_PASSWORD=local_test "$image" >/dev/null
trap 'docker_local rm --force --volumes "$name" >/dev/null' EXIT
ready=false
for i in {1..150}; do
  if docker_local exec "$name" sh -c 'test "$(cat /proc/1/comm)" = postgres && pg_isready -U postgres' >/dev/null 2>&1; then ready=true; break; fi
  sleep .2
done
if [ "$ready" != true ]; then echo 'Disposable PostgreSQL startup timeout' >&2; exit 1; fi
docker_local exec "$name" psql -U postgres -v ON_ERROR_STOP=1 -c 'create role anon; create role authenticated; create role service_role bypassrls; create schema agriclimax_private;'
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261109085400_operational_ai_journal.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261109111202_editorial_personal_review.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/ledger.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/review.sql"
python "$root/tests/task36/concurrency.py" "$name"

docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261109152744_editorial_operational_attempts.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/operational.sql"
python "$root/tests/task36/concurrency.py" "$name" operational

docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261109173659_editorial_consultable_watchdog.sql"

docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261110111915_ops02_reliable_daily_journal.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/ops02.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/watchdog.sql"
python "$root/tests/task36/stage_concurrency.py" "$name"

docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261111083258_ops03_journal_recovery.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/ops03.sql"
# Recheck simultaneous freezing and paid-call admission after the recovery migration.
python "$root/tests/task36/ops03_concurrency.py" "$name"

docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261113120438_ops07_factual_fallback_ledger.sql"
# The production storage schema is managed by Supabase. Mirror the metadata
# fields needed by the read-only publication timestamp lookup in this fixture.
docker_local exec "$name" psql -U postgres -v ON_ERROR_STOP=1 -c 'create schema storage; create table storage.objects(bucket_id text, name text, created_at timestamptz); grant usage on schema storage to service_role; grant select on storage.objects to service_role;'
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261119055621_ops08_admin_report.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/ops08.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261119073437_ops08b_journal_operations.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/ops08b.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261119164136_ops08c_gmail_smtp.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/ops08c.sql"
python "$root/tests/task36/ops08c_concurrency.py" "$name"

docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261205120000_edit11_editorial_memory.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/supabase/migrations/20261205120100_edit11_local_recovery.sql"
docker_local exec -i "$name" psql -U postgres -v ON_ERROR_STOP=1 < "$root/tests/task36/edit11.sql"
