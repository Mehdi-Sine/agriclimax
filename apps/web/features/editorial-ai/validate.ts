import Ajv from "ajv";
import schema from "../../../../contracts/jsonschema/editorial-draft-1.schema.json";
import places from "../../data/operational/pra-watch-places.json";
import { assertBriefing } from "../editorial/validate";
import { hash } from "../editorial/temporal";
import {numericTokens,unsupportedFrenchDate,unqualifiedAssertion} from "./scientific-language";
import {
  allBlocks,
  type Block,
  type EditorialDraft,
  type Illustration,
  type Validation,
} from "./model";
import type { EditorialBriefingBundle } from "../editorial/briefing";
import { localFigure } from "./local-figure";

const frenchCounts = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept"];
const frenchDate = (date: string) => new Intl.DateTimeFormat("fr-FR", {
  day: "numeric", month: "long", timeZone: "UTC",
}).format(new Date(date));
const localEvidenceLimitation =
  "La réanalyse ERA5-Land décrit une période historique et n’est pas une observation de terrain. Les déclarations historiques du RPG ne prouvent pas la présence actuelle d’une culture ni son stade.";
const novemberEvidenceLimitation = "Les données historiques citées sont des réanalyses, non des observations de terrain ; elles concernent les périodes de novembre indiquées. Le RPG documente des déclarations historiques et ne prouve pas la présence actuelle d’une culture ou son stade.";

// Historical drafts sometimes append a single explanation to their question.
// Check the entire explanation against the cited local measure.
function localQuestionShape(text: string, fact: EditorialBriefingBundle["national"]["facts"][number]) {
  const [question, explanation, extra] = text.trim().split("?");
  if (!question.trim() || explanation === undefined || extra !== undefined) return false;
  const trailing = explanation.trim();
  if (!trailing) return true;
  const [start, end] = fact.period.map(frenchDate);
  if (fact.weather_support?.indicator === "wet_sequence1") {
    const period = start === end ? `le ${start}` :
      start.split(" ")[1] === end.split(" ")[1] ? `du ${start.split(" ")[0]} au ${end}` : `du ${start} au ${end}`;
    return [String(fact.value), frenchCounts[fact.value]].some(count => count &&
      [
        `La réanalyse ERA5-Land indique une suite de ${count} jours humides ${period} ; elle ne décrit pas l’état actuel du sol.`,
        `${period[0].toUpperCase()}${period.slice(1)}, la réanalyse ERA5-Land indique dans ce territoire une suite maximale de ${count} jours humides consécutifs. Cette réanalyse ne décrit pas l’état d’une parcelle.`,
      ].includes(trailing));
  }
  return fact.weather_support?.indicator === "field_frost" && start === end && fact.value === 1 &&
    [
      `La réanalyse ERA5-Land indique du gel météorologique le ${start}, sans renseigner les conditions à la parcelle.`,
      `La réanalyse ERA5-Land indique du gel météorologique dans ce territoire le ${start}.`,
    ].includes(trailing);
}
const check = new Ajv({ strict: true }).compile<EditorialDraft>(schema);
export function assertDraft(value: unknown): asserts value is EditorialDraft {
  if (!check(value))
    throw Error("DRAFT_CONTRACT: " + JSON.stringify(check.errors));
}
export function validateDraft(
  value: unknown,
  b: EditorialBriefingBundle,
  assets: Illustration[] = [],
  blockErrors?: Map<Block, string[]>,
): Validation {
  assertBriefing(b);
  try {
    assertDraft(value);
  } catch {
    return { status: "rejected", errors: ["DRAFT_CONTRACT"], review: [] };
  }
  const d = value,
    errors: string[] = [],
    review = new Set<string>();
  const facts = new Map(b.national.facts.map((f) => [f.id, f])),
    candidates = new Map(b.candidates.map((c) => [c.id, c]));
  const regions = new Set(places.places.map((p) => p.region)),
    windows = new Set(b.seasonal.windows.map((w) => w.id));
  const selected = [d.main_candidate_id, ...d.secondary_candidate_ids].filter(
    (x): x is string => x !== null,
  );
  if (d.bundle_id !== b.bundle_id || d.edition_date !== b.edition_date)
    errors.push("DRAFT_IDENTITY");
  if (
    selected.some((id) => !candidates.has(id)) ||
    d.alternatives.some((a) => !candidates.has(a.candidate_id))
  )
    errors.push("CANDIDATE_REFERENCE");
  const citedForecast = (ids: string[]) => b.candidates.some(candidate =>
    candidate.nature === "forecast" && candidate.evidence_ids.some(id => ids.includes(id)));
  const agronomicFacts = new Map((b.agronomic_selection?.situations ?? []).map(row => [row.weatherFactId, row]));
  const eligibleNews = new Set(
    selected.flatMap((id) => candidates.get(id)?.news_ids ?? []),
  );
  if (
    d.news_ids.some(
      (id) =>
        !eligibleNews.has(id) ||
        !b.documentary.links.some(
          (l) =>
            l.publication_id === id &&
            l.relation === "documentary-overlap" &&
            l.scientific_confirmation === false,
        ),
    )
  )
    errors.push("DOCUMENTARY_REFERENCE");
  if (
    d.regions.some(
      (r) =>
        !regions.has(r.region) ||
        !b.candidates.some((c) => c.regions.includes(r.region)),
    )
  )
    errors.push("REGION_REFERENCE");
  if (
    d.productions.some(
      (p) => !b.contributions.some((c) => c.production === p.production_id),
    )
  )
    errors.push("PRODUCTION_REFERENCE");
  for (const f of d.key_figures) {
    const source = facts.get(f.fact_id),
      related = b.candidates.filter((c) => c.evidence_ids.includes(f.fact_id));
    const local = localFigure(source, agronomicFacts.get(f.fact_id));
    if (
      !source ||
      f.value !== source.value ||
      f.unit !== source.unit ||
      JSON.stringify(f.period) !== JSON.stringify(source.period)
    )
      errors.push("FIGURE_MISMATCH");
    if (local) {
      if (f.scope !== local.scope) errors.push("AGRONOMIC_FIGURE_SCOPE");
      if (f.region !== local.region) errors.push("FIGURE_REGION");
      if (f.pra_id !== local.pra_id) errors.push("PRA_ATTRIBUTION");
      if (f.nature !== local.nature) errors.push("FIGURE_NATURE");
      if (source?.quality_flags.some((q) => /partial/i.test(q))) review.add("PARTIAL_SUPPORT");
      continue;
    }
    if (
      f.region !== null &&
      (!regions.has(f.region) ||
        !related.some((c) => c.regions.includes(f.region!)))
    )
      errors.push("FIGURE_REGION");
    if (f.pra_id !== null) {
      const p = places.places.find((p) => p.id === f.pra_id);
      if (!p || p.region !== f.region || !source?.provenance.includes(f.pra_id))
        errors.push("PRA_ATTRIBUTION");
    }
    if (f.scope === "pra" && f.pra_id === null) errors.push("FIGURE_SCOPE");
    if (
      (related.length &&
        (f.region === null || f.scope === "national_sample")) ||
      (f.scope === "regional_sample" && f.region === null)
    )
      errors.push("FIGURE_SCOPE");
    if (related.length && !related.some((c) => c.nature === f.nature))
      errors.push("FIGURE_NATURE");
    if (!related.length && f.nature !== "descriptive")
      errors.push("FIGURE_NATURE");
    if (source?.quality_flags.some((q) => /partial/i.test(q)))
      review.add("PARTIAL_SUPPORT");
  }
  for (const block of allBlocks(d)) {
    const start = errors.length;
    try {
      const fs = block.evidence_ids.map((id) => facts.get(id));
      if (fs.some((f) => !f) || block.seasonal_ids.some((id) => !windows.has(id)))
        errors.push("BLOCK_REFERENCE");
      if (block.kind === "fact" && !block.evidence_ids.length)
        errors.push("UNSUPPORTED_ASSERTION");
      if (
        block.kind === "context" &&
        !block.seasonal_ids.length &&
        !block.evidence_ids.length
      )
        errors.push("UNSUPPORTED_CONTEXT");
      if (!b.candidates.some(c=>c.nature==="forecast") && block.kind==="fact" &&
        /(?:pr[eé]vu|pr[eé]vision|demain|prochains? jours?|attendu|devrait|sera|seront)/i.test(block.text))
        errors.push("FORECAST_WITHOUT_EVIDENCE");
      const agronomic = block.evidence_ids.flatMap(id => agronomicFacts.get(id) ?? []);
      const localLimitation = d.limitations.includes(block) && block.kind === "limitation" &&
        agronomic.length === block.evidence_ids.length && !block.seasonal_ids.length && (block.text === localEvidenceLimitation ||
          (block.text === novemberEvidenceLimitation && agronomic.every(row =>
            row.period.every(date => date.slice(5, 7) === "11"))));
      if (agronomic.length && !localLimitation && (block.kind !== "question" ||
        agronomic.some(row => !localQuestionShape(block.text, facts.get(row.weatherFactId)!)) ||
        agronomic.some(row => !block.text.includes(row.territoryLabel)) ||
        /(?:aujourd.hui|actuellement|en ce moment|pr[eé]visions?|demain|prochains? jours?)/i.test(block.text) ||
        unqualifiedAssertion(block.text, /(?:sont|est|ont [ée]t[ée])\s+(?:en cours de (?:tallag|semis|lev[ée]e|floraison)|en (?:tallage|floraison|[ée]piaison)|achev|d[ée]truit|implant[ée]|sem[ée]|affect[ée]|endommag[ée])/i) ||
        citedForecast(block.evidence_ids))) errors.push("AGRONOMIC_QUESTION_SCOPE");
      if (fs.some((f) => f?.text === block.text)) continue;
      const text = block.text,
        normalized = text.replace(/,/g, ".");
      const allowed = fs
        .filter((f) => f !== undefined)
        .map((f) => `${f.text} ${f.value} ${f.period.join(" ")}`)
        .join(" ")
        .replace(/,/g, ".");
      const numbers = numericTokens(normalized);
      const allowedNumbers = new Set(numericTokens(allowed));
      if (numbers.some((n) => !allowedNumbers.has(n))||unsupportedFrenchDate(text,allowed))
        errors.push("TEXT_NUMBER_OR_DATE");
      const citedCandidates = b.candidates.filter((c) =>
        c.evidence_ids.some((id) => block.evidence_ids.includes(id)),
      );
      const allowedRegions = new Set([...citedCandidates.flatMap((c) => c.regions), ...agronomic.map(row => row.region)]);
      for (const r of regions)
        if (text.includes(r) && !allowedRegions.has(r))
          errors.push("TEXT_REGION");
      const allRegions = [...regions];
      if (
        /\ben\s+[A-ZÀ-Ÿ][a-zà-ÿ-]+/.test(text) &&
        !allRegions.some((r) => text.includes(r))
      )
        review.add("GEOGRAPHY_REVIEW");
      if (/\bpra[:\s-]*\d+/i.test(text))
        errors.push("TEXT_PRA_REQUIRES_EXPLICIT_PROOF");
      if (
        unqualifiedAssertion(text,/(?:caus[eé]|entra[iî]n|provoqu|perte de rendement|dommages? agricoles?|mortalit[eé]|maladie|ont sem[eé]|sont en floraison|vendanges? (?:achev|r[eé]alis)|risque (?:[a-zà-ÿ]+ )?(?:agronomique|[eé]lev[eé]))/i)
      )
        errors.push("UNPROVEN_AGRONOMY");
      if (
        unqualifiedAssertion(
          // A comma-led nominal denial can end a sentence without changing
          // the scope of any other proposition in the block.
          text.replace(/, (?:non sur des hectares (?:agricoles|ou des animaux)|pas (?:une (?:température représentative de toute la région|moyenne régionale)|sur les hectares agricoles))(?=\s*[.!?]|$)/gi, ""),
          /(?:toute la r[eé]gion|moyenne r[eé]gionale|surface agricole affect[eé]e|hectares?)/i)
      )
        errors.push("REGIONAL_EXTRAPOLATION");
      if (
        /(?:confirme|confirmation scientifique)/i.test(text) &&
        !/(?:ne .{0,30}pas|jamais|sans|aucune)/i.test(text)
      )
        errors.push("DOCUMENTARY_CONFIRMATION");
      if (
        citedCandidates.some((c) => c.nature === "forecast") &&
        unqualifiedAssertion(text,/(?:observ[eé]|a [eé]t[eé] mesur[eé])/i)
      )
        errors.push("FORECAST_AS_OBSERVATION");
      if (
        citedCandidates.some((c) => c.period[1] < b.edition_date) &&
        /(?:aujourd'hui|actuellement|en ce moment)/i.test(text)
      )
        errors.push("OLD_AS_CURRENT");
      if (
        fs.some((f) => f?.quality_flags.some((q) => /partial/i.test(q))) &&
        !/partiel|couverture|incomplet/i.test(text)
      )
        errors.push("UNQUALIFIED_PARTIAL");
      if (
        block.seasonal_ids.length &&
        !/th[eé]ori|habituel|saison|hypoth[eè]se|documentaire|exploratoire|\?/i.test(
          text,
        )
      )
        {if(block.kind==="fact"||(/semis|r[eé]colte|vendange|floraison|mise [aà] l.herbe/i.test(text)&&unqualifiedAssertion(text,/(?:sont|est|ont [eé]t[eé]).{0,20}(?:termin|achev|r[eé]alis|commenc|en cours|en floraison)/i))) errors.push("SEASON_AS_OBSERVATION");else review.add("SEASONAL_CONTEXT_REVIEW");}
      if (
        (text.includes("°C") && !fs.some((f) => f?.unit.includes("°C")||f?.text.includes("°C"))) ||
        (/\bmm(?:\/j)?\b/.test(text) && !fs.some((f) => f?.unit.includes("mm")||/\bmm(?:\/j)?\b/.test(f?.text??"")))
      )
        errors.push("TEXT_UNIT");
      // Exact source text can be verified deterministically. New prose always requires editorial review.
      if (!fs.some((f) => f?.text === text))
        review.add("SEMANTIC_REVIEW_REQUIRED");
    } finally {
      if (errors.length > start) blockErrors?.set(block, [...new Set(errors.slice(start))]);
    }
  }
  for (const id of d.illustration_ids) {
    const a = assets.find((a) => a.id === id);
    if (
      !a ||
      hash(a.data) !== a.sha256 ||
      a.data.run !== a.cycle ||
      a.data.phenomenon !== a.phenomenon ||
      JSON.stringify(a.data.period) !== JSON.stringify(a.period) ||
      a.data.source !== b.identity.climate_fingerprint ||
      a.data.rows.length !== 713 ||
      new Set(a.data.rows.map((r) => r.id)).size !== 713 ||
      a.data.rows.some(
        (r) =>
          !places.places.some((p) => p.id === r.id && p.region === r.region),
      ) ||
      a.evidence_ids.some((id) => !facts.has(id)) ||
      !b.candidates.some(
        (c) =>
          c.nature === "forecast" &&
          c.phenomenon === a.phenomenon &&
          JSON.stringify(c.period) === JSON.stringify(a.period) &&
          c.evidence_ids.some((id) => a.evidence_ids.includes(id)),
      )
    )
      errors.push("ILLUSTRATION_CONTEXT");
  }
  return {
    status: errors.length
      ? "rejected"
      : review.size
        ? "needs_editorial_review"
        : "validated_automatically",
    errors: [...new Set(errors)],
    review: [...review],
  };
}
