create function public.agriclimax_editorial_memory(p_action text, p_payload jsonb)
returns jsonb language sql stable security invoker
set search_path = '' set statement_timeout = '8s' as $$
  with boundary as (select (p_payload->>'edition_date')::date as d),
  recent as (
    select distinct on (a.edition_date) a.edition_date, a.id, a.checksum, a.body
    from boundary b
    join agriclimax_private.editorial_archives a
      on a.edition_date between b.d - 28 and b.d - 1
      and a.created_at < (b.d::timestamp at time zone 'Europe/Paris')
    left join agriclimax_private.editorial_publications p
      on p.archive_id = a.id and p.published_at < (b.d::timestamp at time zone 'Europe/Paris')
    where p_action = 'recent' and a.body->>'mode' in ('live', 'fallback')
      and a.body->>'status' in ('validated_automatically', 'needs_editorial_review', 'published', 'approved')
    order by a.edition_date desc, (p.archive_id is not null) desc,
      (a.body->>'mode' = 'live') desc, a.created_at desc, a.id
    limit 14
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'date', a.edition_date, 'edition_id', a.id, 'checksum', a.checksum,
    'angle', left(a.body#>>'{draft,headline,text}', 180), 'topic_key', c.value->>'topic_key',
    'regions', coalesce(c.value->'regions', '[]'),
    'productions', coalesce((select jsonb_agg(p.value->>'production_id')
      from jsonb_array_elements(a.body#>'{draft,productions}') p), '[]'),
    'seasonal_ids', coalesce((select jsonb_agg(distinct s.value)
      from jsonb_array_elements(a.body#>'{draft,article}') block
      cross join lateral jsonb_array_elements(block.value->'seasonal_ids') s), '[]'),
    'facts', coalesce((select jsonb_agg(jsonb_build_object(
      'id', f.value->'id', 'value', f.value->'value', 'unit', f.value->'unit',
      'period', f.value->'period', 'source', f.value->'source') order by f.position)
      from jsonb_array_elements(a.body#>'{briefing,national,facts}') with ordinality f(value, position)
      where c.value->'evidence_ids' ? (f.value->>'id')), '[]')
  ) order by a.edition_date desc), '[]')
  from recent a
  left join lateral (
    select value from jsonb_array_elements(a.body#>'{briefing,candidates}')
    where value->>'id' = a.body#>>'{draft,main_candidate_id}' limit 1
  ) c on true;
$$;

revoke all on function public.agriclimax_editorial_memory(text, jsonb) from public, anon, authenticated;
grant execute on function public.agriclimax_editorial_memory(text, jsonb) to service_role;
