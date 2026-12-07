import "server-only";
import {randomUUID} from "node:crypto";
import {hash} from "../editorial/temporal";
import {assertBriefing} from "../editorial/validate";
import type {EditorialBriefingBundle} from "../editorial/briefing";
import type {Run} from "./archive";
import {sealArchive} from "./archive";
import type {Archive} from "./model";
import {ENGINE,CONFIG_VERSION} from "./model";
import {editorialPrompt} from "./prompt";
import {validateDraft,assertDraft} from "./validate";
import {editorialPayload} from "./budget";
import {readConfig,cost,type AIConfig} from "./config";
import {inputTokenBound,requestBody,ProviderFailure,type Provider,type ProviderResult} from "./provider";
import {consultableEdition} from "./consultable";
import {compactDailyRequest,dailyRequest,chooseDaily,type DailySelection} from "../editorial-map-selection/daily";
import {EDITION_CAP_EUR, EDITORIAL_LINE_VERSION, type EditorialMemory} from "./editorial-line";
import {editorialFallback, fallbackDraft} from "./fallback";
import { selectSkillKnowledge, skillManifest } from "./editorial-skill";
import {resolveLocalFigureReferences} from "./local-figure";

export interface AttemptStore {
 claimAttempt(run:Run,manualRetry:boolean):Promise<Run>;
 finishAttempt(run:Run):Promise<void>;
 diagnostic(id:string,value:unknown):Promise<void>;
 save(archive:Archive):Promise<void>;
 saveStandaloneFallback?(archive:Archive,reason:string):Promise<void>;
 read(id:string):Promise<Archive|null>;
}
/** Pricing is an optional diagnostic estimate; no balance, reservation or reconciliation gate. */
export function operationalConfig(model:string):AIConfig {
 if(!["gpt-6.1-terra","gpt-6-luna"].includes(model)) throw Error("MODEL_NOT_QUALIFIED");
 return {...readConfig({AGRICLIMAX_EDITORIAL_MODEL:model}),enabled:true,max_output_tokens:6000,timeout_ms:120000,
 request_profile:"gpt6-standard-explicit-cache",pricing:{model,version:"diagnostic-estimate-2026-11-09",verified_at:"2026-11-09",input_eur_per_million:model==="gpt-6.1-terra"?1.1:.11,output_eur_per_million:model==="gpt-6.1-terra"?5.5:.55}};
}
export function operationalPayload(briefing: EditorialBriefingBundle, config: AIConfig, maps?: DailySelection, memory?: EditorialMemory[], useSkill = false) {
 const proposal=maps?.ranking.ranked.some(row=>row.card.admission.eligible)?(memory ? compactDailyRequest(maps.ranking) : dailyRequest(maps.ranking)):undefined;
 const combined=editorialPayload(briefing,[],proposal,memory);
 if(!memory && !briefing.agronomic_selection?.situations.length) return {payload:combined,map_request_included:!!proposal};
 const fits=(payload:string)=>cost(inputTokenBound(payload,config),config.max_output_tokens,config.pricing)<=(memory ? Math.min(config.max_edition_eur, EDITION_CAP_EUR) : config.max_edition_eur);
 const editorial=editorialPayload(briefing,[],undefined,memory);
 const temporalLimits = memory && !fits(editorial) && briefing.national.comparisons.some(row =>
  row.kind === "historical_evolution" || row.kind === "forecast_revision") ? [6, 3, 0] : [];
 if (useSkill && memory) {
  try {
   const {agronomy, territory} = selectSkillKnowledge(briefing, memory);
   const profiles = [
    ...(proposal ? [{count: 3, maps: proposal}] : []),
    {count: 3}, {count: 2}, {count: 1},
   ];
   for (const profile of profiles) {
    const skill = {version: skillManifest.version, agronomy: agronomy.slice(0, profile.count), territory: territory.slice(0, 1)};
    const payload = editorialPayload(briefing, [], profile.maps, memory, skill);
    if (fits(payload)) return {payload, map_request_included: !!profile.maps, skill};
   }
   for (const limit of temporalLimits) {
    const skill = {version: skillManifest.version, agronomy: agronomy.slice(0, 3), territory: territory.slice(0, 1)};
    const payload = editorialPayload(briefing, [], undefined, memory, skill, limit);
    if (fits(payload)) return {payload, map_request_included: false, skill};
   }
   console.warn("EDIT12_CONTEXT_OVER_BUDGET");
  } catch {
   console.warn("EDIT12_CONTEXT_UNAVAILABLE");
  }
 }
 if(fits(combined)) return {payload:combined,map_request_included:!!proposal};
 if(fits(editorial)) return {payload:editorial,map_request_included:false};
 for (const limit of temporalLimits) {
  const payload = editorialPayload(briefing, [], undefined, memory, undefined, limit);
  if (fits(payload)) return {payload, map_request_included: false};
 }
 return {payload:null,map_request_included:false};
}
export async function generateOperational(o:{briefing:EditorialBriefingBundle;config:AIConfig;store:AttemptStore;provider:Provider;manualRetry:boolean;memory?:EditorialMemory[];useSkill?:boolean;mapSelection?:DailySelection;prepareSelection?:(id:string)=>Promise<DailySelection>}) {
 const b=o.briefing,c=o.config;assertBriefing(b);
 if(b.territorial_watch?.length) throw Error("AGRO04_PREVIEW_ONLY");
 const now=new Date().toISOString();
 const proposed:Run={id:hash([b.edition_date,b.bundle_id,randomUUID()]),edition_date:b.edition_date,scope:"daily",month:now.slice(0,7),state:"running",reserved_eur:0,actual_eur:null,error:null,archive_id:null};
 const run=await o.store.claimAttempt(proposed,o.manualRetry);
 if(run.id!==proposed.id) {
  const existing=run.archive_id?await o.store.read(run.archive_id):null;
  if(!existing) throw Error("COMPLETED_ARCHIVE_MISSING");
  consultableEdition(existing);
  return existing;
 }
 let maps:DailySelection|undefined;
 let original:Archive|undefined;
 let archiving=false;
 let archive:Archive;
 let phase="MAP_SELECTION";
 try {
  const candidate=o.prepareSelection?await o.prepareSelection(run.id):o.mapSelection;
  maps=candidate;
  const {payload,map_request_included,skill}=operationalPayload(b,c,candidate,o.memory,o.useSkill);
  const wire = skill && payload ? requestBody(payload,c) : undefined;
  const savedPrompt = skill && wire ? {version: skill.version, instructions: wire.instructions} : undefined;
  if(candidate || o.memory)await o.store.diagnostic(hash([run.id,"map-selection"]),{
   kind:"map_selection_request",run_id:run.id,selection:candidate,map_request_included,memory:o.memory,
  });
  if(payload===null) throw Error("AGRO09_EDITION_COST_BOUND");
  phase="PROVIDER";
  const started=performance.now();
  const result=await o.provider(payload,c,{usageOptional:true,beforeRequest:async metadata=>{
   await o.store.diagnostic(hash([run.id,"request"]),{kind:"provider_request",run_id:run.id,metadata,...(savedPrompt ? {skill_prompt:savedPrompt, request:JSON.stringify(wire)} : {})});
  }});
  // Preserve actual output before scientific/contract admission; diagnostics remain private.
  await o.store.diagnostic(hash([run.id,"response"]),{kind:"provider_response",run_id:run.id,received_at:new Date().toISOString(),result});
  if(result.usage&&result.model===c.model)run.actual_eur=cost(result.usage.input_tokens,result.usage.output_tokens,c.pricing);
  const envelope=result.draft as {draft?:unknown;map_selection?:unknown}|null;
  const selection=maps?chooseDaily(maps.ranking,maps.maps_sha256,map_request_included?envelope?.map_selection:undefined):undefined;
  phase="ARCHIVE";
  archiving=true;
  original=await archiveOperationalResult({...o,run,result:{...result,draft:map_request_included?envelope?.draft:result.draft},savedPrompt,mapSelection:selection,generatedAt:now,durationMs:Math.round(performance.now()-started)});
  archive=original.validation.status==="rejected"?await archiveFactualFallback(original,o.store,o.memory):original;
  consultableEdition(archive);
 } catch(error) {
  run.error=error instanceof ProviderFailure?error.code:
    error instanceof Error&&error.message==="AGRO09_EDITION_COST_BOUND"?error.message:`GENERATION_${phase}_FAILED`;
  if(archiving) {
   await o.store.diagnostic(hash([run.id,"archive-error"]),{
    kind:"archive_error",run_id:run.id,original_saved:!!original,
    error_type:error instanceof Error?error.name:"UnknownError",
   }).catch(()=>console.warn("ARCHIVE_ERROR_DIAGNOSTIC_FAILED"));
  }
  if(error instanceof ProviderFailure) {
   await o.store.diagnostic(hash([run.id,"error"]),{kind:"provider_error",run_id:run.id,code:error.code,diagnostic:error.diagnostic??null,evidence:error.evidence??null})
    .catch(()=>console.warn("PROVIDER_ERROR_DIAGNOSTIC_FAILED"));
  }
  if(phase==="MAP_SELECTION") run.actual_eur=0;
  try {
   // An archive write may have committed before the response was lost.
   const saved=original??(archiving?await o.store.read(run.id):null);
   if(saved) {
    archive=saved.validation.status==="rejected"?await archiveFactualFallback(saved,o.store,o.memory):saved;
   } else {
    archive=await archiveProviderFactualFallback({briefing:b,config:c,store:o.store,runId:run.id,generatedAt:now,mapSelection:maps,memory:o.memory});
   }
   consultableEdition(archive);
  } catch(failure) {
   await o.store.finishAttempt({...run,state:"outcome_unknown"});
   throw failure;
  }
 }
 await o.store.finishAttempt({...run,state:"completed",archive_id:archive.edition_id});
 return archive;
}

/** A new immutable archive, derived only from verified facts. Provider failures never reach here. */
export async function archiveFactualFallback(source:Archive,store:AttemptStore,memory?:EditorialMemory[]):Promise<Archive> {
 const draft=memory ? editorialFallback(source.briefing,memory) : fallbackDraft(source.briefing),validation=validateDraft(draft,source.briefing,[]);
 if(validation.status==="rejected")throw Error("FACTUAL_FALLBACK_REJECTED");
 const {checksum,...body}=source;void checksum;
 const archive=sealArchive({...body,edition_id:hash([source.checksum,memory ? EDITORIAL_LINE_VERSION : "experimental-factual-fallback-1"]),
  // Text rejection does not invalidate the independently checked map selection in body.
  revision:source.revision+1,supersedes:source.edition_id,mode:"fallback",draft,validation,status:validation.status,receipt:null,illustrations:[]});
 await store.save(archive);
 return archive;
}

/** Rebuild only from a persisted provider response; never invokes a provider. */
export async function archiveOperationalResult(o:{briefing:EditorialBriefingBundle;config:AIConfig;store:AttemptStore;run:Run;result:ProviderResult;generatedAt:string;durationMs:number;memory?:EditorialMemory[];savedPrompt?:{version:string;instructions:string};mapSelection?:DailySelection}) {
 const {briefing:b,config:c,run,result}=o;const now=o.generatedAt;
  if(result.model!==c.model||!result.response_id) throw Error("PROVIDER_MODEL_OR_ID_MISMATCH");
  const resolved = resolveLocalFigureReferences(result.draft, b);
  let validation=validateDraft(resolved,b,[]);
  if(validation.status==="rejected") {
   await o.store.diagnostic(hash([run.id,"validation"]),{kind:"scientific_validation",run_id:run.id,validation});
  }
  assertDraft(resolved);
  let draft=resolved;
  // Remove optional agronomic questions only if the remaining draft passes every existing check.
  const agriculturalIds = new Set(b.agronomic_selection?.situations.map(row => row.weatherFactId) ?? []);
  if (validation.status === "rejected" && agriculturalIds.size) {
    const article = draft.article.filter(block => !block.evidence_ids.some(id => agriculturalIds.has(id)));
    if (article.length < draft.article.length) {
      const candidate = { ...draft, article };
      const checked = validateDraft(candidate, b, []);
      if (checked.status !== "rejected") {
        await o.store.diagnostic(hash([run.id,"agronomic-edit"]), {
          kind: "localized_editorial_edit", run_id: run.id, section: "article",
          reason: "AGRONOMIC_QUESTION_VALIDATION", validation: checked,
        });
        draft = candidate;
        validation = checked;
      }
    }
  }
  // An optional context paragraph can be discarded without paraphrasing its
  // unsupported claim. The provider response remains in the immutable diagnostics.
  if(validation.errors.length===1&&validation.errors[0]==="REGIONAL_EXTRAPOLATION"&&draft.article.filter(block=>block.kind==="fact").length>=3){
   for(const [index,block] of draft.article.entries()){
    if(block.kind!=="context")continue;
    const candidate={...draft,article:draft.article.filter((_,position)=>position!==index)};
    const checked=validateDraft(candidate,b,[]);
    if(checked.status==="rejected")continue;
    await o.store.diagnostic(hash([run.id,"localized-edit"]),{kind:"localized_editorial_edit",run_id:run.id,
     section:"article",index,removed:block,reason:"REGIONAL_EXTRAPOLATION",validation:checked});
    draft=candidate;
    validation=checked;
    break;
   }
  }
  const prompt=o.savedPrompt ?? editorialPrompt(false,!!b.agronomic_selection?.situations.length,!!o.memory);
  const estimate=result.usage?cost(result.usage.input_tokens,result.usage.output_tokens,c.pricing):null;
  const archive=sealArchive({version:"editorial-archive-1",edition_id:run.id,revision:1,supersedes:null,date:b.edition_date,generated_at:now,
   ...(o.mapSelection?{map_selection:o.mapSelection}:{}),
   engine:ENGINE,prompt_version:prompt.version,config_version:CONFIG_VERSION,mode:"live",status:validation.status,draft,briefing:b,illustrations:[],validation,
   receipt:{model:result.model,response_id:result.response_id,usage:result.usage,cost_eur:estimate,duration_ms:o.durationMs,pricing_version:c.pricing.version},
   prompt_sha256:hash(prompt.instructions),parameters:{model:c.model,max_output_tokens:c.max_output_tokens,request_profile:c.request_profile}});
  await o.store.save(archive);
  return archive;
}

/** A provider failure has no prior archive: reuse its existing attempt FK, never create a paid attempt. */
export async function archiveProviderFactualFallback(o:{briefing:EditorialBriefingBundle;config:AIConfig;store:AttemptStore;runId:string;generatedAt:string;mapSelection?:DailySelection;standaloneReason?:string;memory?:EditorialMemory[]}) {
 const b=o.briefing,c=o.config,draft=o.memory ? editorialFallback(b,o.memory) : fallbackDraft(b),validation=validateDraft(draft,b);
 const prompt=editorialPrompt(false,!!b.agronomic_selection?.situations.length,!!o.memory);
 const archive=sealArchive({version:"editorial-archive-1",edition_id:o.runId,revision:1,supersedes:null,date:b.edition_date,generated_at:o.generatedAt,
  engine:ENGINE,prompt_version:prompt.version,config_version:CONFIG_VERSION,mode:"fallback",status:validation.status,draft,briefing:b,illustrations:[],validation,receipt:null,
  ...(o.mapSelection?{map_selection:chooseDaily(o.mapSelection.ranking,o.mapSelection.maps_sha256)}:{}),prompt_sha256:hash(prompt.instructions),parameters:{model:c.model,max_output_tokens:c.max_output_tokens}});
 consultableEdition(archive);
 if(o.standaloneReason) {
  if(!o.store.saveStandaloneFallback)throw Error("STANDALONE_FALLBACK_STORE_REQUIRED");
  await o.store.saveStandaloneFallback(archive,o.standaloneReason);
 } else await o.store.save(archive);
 return archive;
}
