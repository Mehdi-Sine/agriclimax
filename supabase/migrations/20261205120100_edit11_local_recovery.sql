-- Store a reviewed, deletion-only revision of one rejected editorial archive.
create function public.agriclimax_edit11_recover(p_action text, p_payload jsonb)
returns jsonb language plpgsql security invoker
set search_path = '' set statement_timeout = '8s' as $$
declare
  d date := (p_payload->>'edition_date')::date;
  source_id text := p_payload->>'source_id';
  item jsonb := p_payload->'archive';
  previous jsonb;
  candidate jsonb;
  path text[];
  removed jsonb;
  lead_suffix constant text := ' Ces prévisions décrivent un seuil météorologique, pas un dommage agricole.';
  audit_id text;
  serialized text := p_payload->>'archive_json';
  checksum_tail text;
begin
  if p_action is distinct from 'edit11_stage' or d is null
    or d not between date '2026-12-02' and date '2026-12-05'
    or jsonb_typeof(p_payload->'paths') is distinct from 'array'
    or jsonb_array_length(p_payload->'paths') not between 1 and 20 then
    raise exception 'EDIT11_RECOVERY_INPUT';
  end if;
  if exists (
    select 1 from jsonb_array_elements_text(p_payload->'paths') p(value)
    where value is null or value !~ '^(article|limitations)/(0|[1-9][0-9]?)$|^(productions|regions)/(0|[1-9][0-9]?)/blocks/(0|[1-9][0-9]?)$'
  ) or (select count(distinct value) from jsonb_array_elements_text(p_payload->'paths'))
       <> jsonb_array_length(p_payload->'paths') then
    raise exception 'EDIT11_RECOVERY_PATH';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('editorial-attempt-'||d::text,0));
  if (select emergency_stop from agriclimax_private.editorial_control where singleton)
    or exists(select 1 from agriclimax_private.editorial_publications where edition_date=d) then
    raise exception 'EDIT11_RECOVERY_CLOSED';
  end if;
  select a.body into previous from agriclimax_private.editorial_archives a
    join agriclimax_private.editorial_runs r on r.id = a.id and r.edition_date = d
    where a.id = source_id and a.edition_date = d and a.checksum = p_payload->>'source_checksum';
  if previous is null or previous->>'mode' is distinct from 'live'
    or previous->>'status' is distinct from 'rejected' or item is null
    or serialized::jsonb is distinct from item
    or coalesce(item->>'edition_id','') !~ '^[a-f0-9]{64}$'
    or coalesce(item->>'checksum','') !~ '^[a-f0-9]{64}$'
    or item->>'supersedes' is distinct from source_id
    or (item->>'revision')::int is distinct from (previous->>'revision')::int + 1
    or item->>'status' is distinct from 'needs_editorial_review'
    or item#>>'{validation,status}' is distinct from item->>'status'
    or item#>'{validation,errors}' is distinct from '[]'::jsonb
    or item - array['draft','revision','supersedes','edition_id','checksum','status','validation']
       is distinct from previous - array['draft','revision','supersedes','edition_id','checksum','status','validation']
  then
    raise exception 'EDIT11_RECOVERY_ARCHIVE';
  end if;

  candidate := previous->'draft';
  for path in
    select string_to_array(value, '/') from jsonb_array_elements_text(p_payload->'paths')
      order by split_part(value,'/',1), split_part(value,'/',2)::int desc,
        nullif(split_part(value,'/',4),'')::int desc
  loop
    removed := candidate #> path;
    if removed is null or jsonb_array_length(removed->'evidence_ids') = 0 or exists (
      select 1 from jsonb_array_elements_text(removed->'evidence_ids') fact
      where not exists (
        select 1 from jsonb_array_elements(previous#>'{briefing,agronomic_selection,situations}') s
        where s.value->>'weatherFactId' = fact.value
      )
    ) then
      raise exception 'EDIT11_RECOVERY_EVIDENCE';
    end if;
    candidate := candidate #- path;
  end loop;
  candidate := jsonb_set(candidate, '{productions}', coalesce((
    select jsonb_agg(value order by position)
    from jsonb_array_elements(candidate->'productions') with ordinality p(value,position)
    where jsonb_array_length(value->'blocks') > 0), '[]'));
  candidate := jsonb_set(candidate, '{regions}', coalesce((
    select jsonb_agg(value order by position)
    from jsonb_array_elements(candidate->'regions') with ordinality r(value,position)
    where jsonb_array_length(value->'blocks') > 0), '[]'));
  if d = date '2026-12-04' and right(candidate#>>'{lead,text}',length(lead_suffix)) = lead_suffix then
    candidate := jsonb_set(candidate, '{lead,text}', to_jsonb(left(candidate#>>'{lead,text}',-length(lead_suffix))));
  end if;
  if candidate is distinct from item->'draft' then raise exception 'EDIT11_RECOVERY_DIFF'; end if;

  -- sealArchive appends checksum to the compact JSON bytes that it hashed.
  checksum_tail := ',"checksum":"' || (item->>'checksum') || '"}';
  if right(serialized,length(checksum_tail)) is distinct from checksum_tail
    or (left(serialized,-length(checksum_tail)) || '}')::jsonb is distinct from item - 'checksum'
    or encode(sha256(convert_to(left(serialized,-length(checksum_tail)) || '}', 'UTF8')), 'hex')
       is distinct from item->>'checksum' then
    raise exception 'EDIT11_RECOVERY_CHECKSUM';
  end if;

  audit_id := item->>'edition_id';
  insert into agriclimax_private.editorial_runs(id,edition_date,month,state,reserved_eur,actual_eur,body)
    values(audit_id,d,to_char(now(),'YYYY-MM'),'completed',0,0,
      jsonb_build_object('id',audit_id,'edition_date',d,'month',to_char(now(),'YYYY-MM'),'scope','revalidation',
        'state','completed','reserved_eur',0,'actual_eur',0,'archive_id',audit_id,'error',null,
        'original_run_id',source_id,'validation_version','edit11-local-deletion-1'))
    on conflict(id) do nothing;
  if not exists (
    select 1 from agriclimax_private.editorial_runs
    where id=audit_id and edition_date=d and state='completed'
      and reserved_eur=0 and actual_eur=0 and body->>'scope'='revalidation'
      and body->>'original_run_id'=source_id and body->>'archive_id'=audit_id
      and body->>'validation_version'='edit11-local-deletion-1'
  ) then raise exception 'EDIT11_RECOVERY_LEDGER_CONFLICT'; end if;
  insert into agriclimax_private.editorial_archives(id,edition_date,checksum,body,serialized)
    values(audit_id,d,item->>'checksum',item,p_payload->>'archive_json') on conflict(id) do nothing;
  if (select body from agriclimax_private.editorial_archives where id=audit_id) is distinct from item then
    raise exception 'IMMUTABLE_REVISION_CONFLICT';
  end if;
  insert into agriclimax_private.editorial_diagnostics(id,edition_date,body)
    values('revalidation-'||audit_id,d,jsonb_build_object(
      'original_run_id',source_id,'paths',p_payload->'paths','paid_calls',0))
    on conflict(id) do nothing;
  return jsonb_build_object('id',audit_id,'checksum',item->>'checksum','paid_calls',0);
end;
$$;

revoke all on function public.agriclimax_edit11_recover(text, jsonb) from public, anon, authenticated;
grant execute on function public.agriclimax_edit11_recover(text, jsonb) to service_role;
