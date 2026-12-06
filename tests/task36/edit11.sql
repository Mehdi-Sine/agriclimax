begin;
update agriclimax_private.editorial_control set emergency_stop=false;
do $$
declare
 d date := '2026-12-02';
 original_id text := encode(sha256(convert_to('edit11-original','UTF8')), 'hex');
 revised_id text := encode(sha256(convert_to('edit11-revision','UTF8')), 'hex');
 source_checksum text := repeat('c',64);
 original jsonb := '{"mode":"live","status":"rejected","revision":1,"draft":{"article":[{"text":"local","evidence_ids":["local"]},{"text":"weather","evidence_ids":["national"]}],"regions":[],"productions":[]},"briefing":{"agronomic_selection":{"situations":[{"weatherFactId":"local"}]}}}';
 revised jsonb;
 revised_raw text;
 payload jsonb;
 check_case record;
begin
 insert into agriclimax_private.editorial_snapshots(edition_date,id,quality,frozen_at,body,serialized)
 values(d,encode(sha256(convert_to('edit11-snapshot','UTF8')), 'hex'),'fallback_valid',now(),'{}','{}');
 insert into agriclimax_private.editorial_runs(id,edition_date,month,state,reserved_eur,actual_eur,body)
 values(original_id,d,'2026-12','validation_failed',0,.04,'{"scope":"daily"}');
 insert into agriclimax_private.editorial_archives(id,edition_date,checksum,body,serialized)
 values(original_id,d,source_checksum,original,original::text);
 revised := (original #- '{draft,article,0}') || jsonb_build_object(
   'edition_id',revised_id,'supersedes',original_id,'revision',2,'status','needs_editorial_review',
   'validation','{"status":"needs_editorial_review","errors":[]}'::jsonb);
 revised_raw := left(revised::text,-1) || ',"checksum":"' || encode(sha256(convert_to(revised::text,'UTF8')), 'hex') || '"}';
 revised := revised_raw::jsonb;
 payload := jsonb_build_object('edition_date',d,'source_id',original_id,'source_checksum',source_checksum,
   'paths','["article/0"]'::jsonb,'archive',revised,'archive_json',revised_raw);
 for check_case in select * from (values
   ('EDIT11_RECOVERY_INPUT', payload || '{"edition_date":"2026-12-06"}'),
   ('EDIT11_RECOVERY_ARCHIVE', payload || jsonb_build_object('source_checksum',repeat('0',64))),
   ('EDIT11_RECOVERY_ARCHIVE', payload || '{"archive_json":"{}"}'),
   ('EDIT11_RECOVERY_PATH', payload || '{"paths":["headline/0"]}'),
   ('EDIT11_RECOVERY_PATH', payload || '{"paths":["article/0","article/0"]}'),
   ('EDIT11_RECOVERY_EVIDENCE', payload || '{"paths":["article/1"]}'),
   ('EDIT11_RECOVERY_DIFF', payload || jsonb_build_object(
      'paths','["article/0"]'::jsonb,'archive',jsonb_set(revised,'{draft,article,0,text}','"edited"'),
      'archive_json',jsonb_set(revised,'{draft,article,0,text}','"edited"')::text)),
   ('EDIT11_RECOVERY_CHECKSUM', payload || jsonb_build_object(
      'archive',revised || jsonb_build_object('checksum',repeat('0',64)),
      'archive_json',replace(revised_raw,revised->>'checksum',repeat('0',64))))
 ) cases(expected, request) loop
   begin
     perform public.agriclimax_edit11_recover('edit11_stage',check_case.request);
     raise exception 'Unexpected write for %',check_case.expected;
   exception when raise_exception then
     if sqlerrm<>check_case.expected then raise; end if;
   end;
 end loop;
 if exists(select from agriclimax_private.editorial_archives where id=revised_id) then
   raise exception 'Invalid request left a revision';
 end if;
 set local role service_role;
 if public.agriclimax_edit11_recover('edit11_stage',payload)->>'id' is distinct from revised_id
   or public.agriclimax_edit11_recover('edit11_stage',payload)->>'id' is distinct from revised_id then
   raise exception 'EDIT11_IDEMPOTENCE_FAILED';
 end if;
 reset role;
 if (select body from agriclimax_private.editorial_archives where id=original_id) is distinct from original
   or (select serialized from agriclimax_private.editorial_archives where id=original_id) is distinct from original::text
   or (select serialized from agriclimax_private.editorial_archives where id=revised_id) is distinct from revised_raw
   or (select body from agriclimax_private.editorial_diagnostics where id='revalidation-'||revised_id)->>'paid_calls' is distinct from '0' then
   raise exception 'EDIT11_INTEGRITY_FAILED';
 end if;
 if has_function_privilege('anon','public.agriclimax_edit11_recover(text,jsonb)','execute')
   or has_function_privilege('authenticated','public.agriclimax_edit11_recover(text,jsonb)','execute') then
   raise exception 'EDIT11_BAD_GRANT';
 end if;
end $$;
rollback;
