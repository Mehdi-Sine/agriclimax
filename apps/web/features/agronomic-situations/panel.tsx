"use client";

import { useId, useMemo, useState } from "react";
import type { AgroPayload } from "../../lib/server/agroclimatic";
import type { AgriculturalDataset } from "../agriculture/model";
import type { PraCollection } from "../national/map";
import { sources } from "../seasonality/registry";
import { useResource } from "../unified/resource";
import { evaluateSituation, plansFor, regionalGroups, type Plan, type Situation } from "./model";

const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

export function AgronomicSituations({
  payload, collection, select,
}: {
  payload: AgroPayload;
  collection: PraCollection;
  select: (pra: string) => void;
}) {
  const productionId = useId();
  const plans = useMemo(() => plansFor(payload.rule.id), [payload.rule.id]);
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState("");
  const plan = plans.find(item => item.production.id === selection) ?? plans[0];
  if (!plan) return null;
  return <details className="unified-method" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Situations agroclimatiques conditionnelles</summary>
    {open && <>
      <p>{payload.rule.label} · {payload.period.start} au {payload.period.end} UTC.
        Les filtres de la carte définissent l’aléa et la période.</p>
      <label htmlFor={productionId}>Production</label>{" "}
      <select id={productionId} value={plan.production.id} onChange={event => setSelection(event.target.value)}>
        {plans.map(item => <option key={item.production.id} value={item.production.id}>{item.production.label}</option>)}
      </select>
      <TerritorialResults key={plan.production.id} {...{ plan, payload, collection, select }} />
    </>}
  </details>;
}

function TerritorialResults({ plan, payload, collection, select }: {
  plan: Plan; payload: AgroPayload; collection: PraCollection; select: (pra: string) => void;
}) {
  const { data, error } = useResource<AgriculturalDataset>(
    "/api/agriculture?action=dataset&indicator=" + encodeURIComponent(plan.presence.indicator + "-surf-pra"), true,
  );
  const rows = useMemo(() => {
    if (!data) return [];
    const agriculture = new Map(data.rows.map(row => ["pra:" + row.code, row]));
    const weather = new Map(payload.data.map(row => [row.territoryId, row]));
    return collection.features.flatMap(feature => {
      if (typeof feature.id !== "string") return [];
      return [evaluateSituation(plan, {
        pra: feature.id, label: feature.properties.name, region: feature.properties.region_name,
      }, {
        indicator: payload.rule.id, start: payload.period.start, end: payload.period.end,
        nature: payload.temporal === "history" ? "reanalysis" : "forecast",
        cycle: payload.run, version: payload.source_version,
      }, weather.get(feature.id), data, agriculture.get(feature.id))];
    });
  }, [plan, payload, collection, data]);
  const groups = useMemo(() => regionalGroups(rows), [rows]);
  if (error) return <p role="alert">Surfaces déclarées RPG indisponibles.</p>;
  if (!data) return <p role="status">Chargement de la présence agricole déclarée…</p>;

  const count = (state: Situation["state"]) => rows.filter(row => row.state === state).length;
  return <>
    <p>{count("conditional")} rapprochements conditionnels sur {rows.length} PRA examinées.
      {" "}{count("no_signal")} sans signal météo selon le seuil choisi.
      {" "}{count("presence_absent")} avec signal et surface déclarée nulle.
      {" "}{count("presence_unqualified")} avec signal et présence agricole insuffisamment documentée.
      {" "}{count("weather_unqualified")} avec météo insuffisamment qualifiée pour cette règle.</p>
    {groups.map(group => <Region key={group.key} group={group} plan={plan} select={select} />)}
  </>;
}

function Region({ group, plan, select }: {
  group: ReturnType<typeof regionalGroups>[number]; plan: Plan; select: (pra: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return <details onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{group.region} · {group.situations.length}/{group.evaluable} PRA avec rapprochement parmi les PRA évaluables côté météo</summary>
    {open && <RegionDetails situations={group.situations} plan={plan} select={select} />}
  </details>;
}

function RegionDetails({ situations, plan, select }: {
  situations: readonly Situation[]; plan: Plan; select: (pra: string) => void;
}) {
  const territoryId = useId();
  const [selected, setSelected] = useState("");
  const row = situations.find(situation => situation.brief.territory.pra === selected);
  const hazard = row?.brief.hazard;
  const presence = row?.brief.evidence.find(item => item.kind === "agricultural_presence");
  const reference = sources[plan.window.reference];
  return <>
    <label htmlFor={territoryId}>Fiche PRA</label>{" "}
    <select id={territoryId} value={selected} onChange={event => setSelected(event.target.value)}>
      <option value="">Choisir une PRA</option>
      {situations.map(({ brief }) => <option key={brief.territory.pra} value={brief.territory.pra}>{brief.territory.label}</option>)}
    </select>
    {row && hazard && presence && <>
      <p>{hazard.nature === "forecast" ? "Donnée issue d’un cycle de prévision" : "Réanalyse"} · {number.format(hazard.value)} {hazard.unit}
        {" "}· couverture météo {number.format(row.spatial_coverage! * 100)} %.
        {row.cycle && <> Cycle {row.cycle}.</>}</p>
      <p>{plan.presence.label} · {presence.sourceYear} · {number.format(presence.hectares)} ha déclarés.
        {presence.cropScope === "group" && " Le RPG couvre le groupe de cultures. La surface du cycle visé reste inconnue."}</p>
      <p>{plan.window.period}. {plan.window.limits} {plan.window.scope}</p>
      <p>À vérifier sur le terrain. {plan.window.needs} Impact inconnu.</p>
      {row.brief.evidence.map(item => item.kind === "seasonal_context"
          ? <p key={item.period.label}>Repère indicatif · {item.period.label}. {item.domain}</p>
          : item.kind === "abstention" && item.about === "context" ? <p key={item.about}>{item.reason}</p> : null)}
      <p><a href={reference.url}>{reference.organization} · {reference.title}</a></p>
      <button type="button" onClick={() => select(row.brief.territory.pra)}>Localiser sur la carte météo</button>
    </>}
  </>;
}
