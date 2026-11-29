import { SEASON_VERSION, type Period, type ProductionSeason, type SourceId } from "./registry";

export type Knowledge =
  | { level: 1; periods: readonly Period[]; confidence: "indicative" }
  | { level: 2; stages: readonly string[]; method: string; assumptions: readonly string[]; uncertainty: string }
  | { level: 3; stage: string; observedAt: string; location: string; spatialScope: string; source: string }
  | { level: 4; reason: string };

export function seasonalContext(production: ProductionSeason, month: number): Knowledge {
  if (!Number.isInteger(month) || month < 1 || month > 12)
    return { level: 4, reason: "Mois civil invalide." };
  if (production.maturity !== "A")
    return { level: 4, reason: production.gaps };
  const periods = (production.periods ?? []).filter(period => inSeason(period, month));
  return periods.length
    ? { level: 1, periods, confidence: "indicative" }
    : { level: 4, reason: "Aucun repère qualifié pour ce mois." };
}

export function inSeason(period: Period, month: number) {
  const { startMonth, endMonth } = period;
  return startMonth <= endMonth
    ? month >= startMonth && month <= endMonth
    : month >= startMonth || month <= endMonth;
}

/** Candidates are evidence requirements, with no production activation or biological thresholds. */
export interface SensitivityWindow {
  id: string;
  productions: readonly string[];
  period: string;
  hazard: string;
  indicator: string;
  view: "field" | "wheat";
  unit: string;
  threshold: string;
  window: string;
  limits: string;
  scope?: string;
  needs: string;
  reference: SourceId;
  maturity: "A" | "B" | "C";
}

export const windows: readonly SensitivityWindow[] = [
  { id: "cereal-wet-sowing", productions: ["wheat", "winter-barley"], period: "Implantation et tallage, si confirmés", hazard: "Séquence humide", indicator: "wet_sequence1", view: "field", unit: "j", threshold: "P ≥ 1 mm/j UTC, seuil météorologique", window: "Fenêtre choisie de 1 à 30 jours", limits: "En céréales d’hiver, un sol engorgé peut freiner le développement. Vérifier le stade, l’état du sol, le drainage et la durée d’engorgement.", scope: "Céréales d’hiver en sol sujet à l’engorgement. La référence décrit notamment la Bretagne et un essai de blé à Ploërmel.", needs: "Chantier prévu, texture, drainage et humidité du sol.", reference: "water", maturity: "A" },
  { id: "vine-frost-budburst", productions: ["vine"], period: "Débourrement et organes verts", hazard: "Gel", indicator: "frost", view: "wheat", unit: "j", threshold: "Tmin < 0 °C, seuil météorologique", window: "Occurrence quotidienne à rapprocher d’une observation contemporaine", limits: "Les organes verts de la vigne sont sensibles au gel. Vérifier le stade, la température au niveau des bourgeons et la durée du gel.", scope: "Vignobles où des organes verts sont observés, selon cépage et microclimat.", needs: "Stade observé, durée de gel et température dans le couvert.", reference: "vineFrost", maturity: "A" },
  { id: "grass-wet-turnout", productions: ["permanent-grassland", "temporary-grassland"], period: "Mise à l’herbe envisagée au printemps", hazard: "Séquence humide", indicator: "wet_sequence1", view: "field", unit: "j", threshold: "P ≥ 1 mm/j UTC, seuil météorologique", window: "Fenêtre choisie de 1 à 30 jours", limits: "Contexte météo de la mise à l’herbe. Vérifier la portance pour limiter les dégâts de piétinement.", needs: "Portance, pousse, système et calendrier du troupeau.", reference: "grass", maturity: "C" },
  { id: "cereal-frost", productions: ["wheat", "winter-barley"], period: "Gel selon le stade", hazard: "Gel météorologique", indicator: "field_frost", view: "field", unit: "j", threshold: "Tmin < 0 °C, seuil météorologique", window: "Occurrence quotidienne", limits: "Le gel affecte les céréales différemment selon le stade, la variété et l’acclimatation. Vérifier la température au champ et la durée du froid.", scope: "Blé tendre et orge semés à l’automne. La référence commente une vague de froid en Aquitaine.", needs: "Vérifier le stade, la durée du froid et température au champ.", reference: "cerealFrost", maturity: "A" },
  { id: "wheat-hot-grainfill", productions: ["wheat"], period: "Remplissage du grain", hazard: "Jours de chaleur", indicator: "hot", view: "wheat", unit: "j", threshold: "Tmax > seuil choisi, en °C", window: "Fenêtre contemporaine du stade", limits: "De fortes températures peuvent écourter le remplissage du grain. Vérifier le stade au champ et l’eau disponible.", scope: "Blé tendre en remplissage du grain.", needs: "Dater floraison et remplissage au champ, tenir compte de l’eau disponible.", reference: "cerealHeat", maturity: "A" },
  { id: "rape-dry-establishment", productions: ["oilseed-rape"], period: "Implantation", hazard: "Séquence sans pluie significative", indicator: "field_dry_sequence", view: "field", unit: "j", threshold: "P < 1 mm/j UTC, seuil météorologique", window: "Fenêtre suivant le semis", limits: "Après le semis, la levée du colza dépend de l’humidité du lit de semences. Vérifier la date, la profondeur et les conditions du semis.", scope: "Colza semé en fin d’été, dans les conditions d’implantation décrites par Terres Inovia.", needs: "Date et profondeur de semis, qualité du lit de semences et levée observée.", reference: "rapeDry", maturity: "A" },
  { id: "apple-chill-dormancy", productions: ["apple"], period: "Dormance", hazard: "Douceur hivernale", indicator: "ice_days", view: "field", unit: "j", threshold: "Tmax < 0 °C, seuil météorologique de froid. Aucun seuil de besoin en froid.", window: "Saison froide selon modèle et cultivar", limits: "Le nombre de jours sans dégel ne donne pas les portions de froid.", needs: "Températures horaires, cultivar et modèle de froid documenté.", reference: "chill", maturity: "C" },
  { id: "dairy-hot-nights", productions: ["dairy-cattle"], period: "Conditions estivales", hazard: "Chaleur nocturne potentielle", indicator: "warm_nights20", view: "field", unit: "j", threshold: "Tmin > 20 °C, seuil météorologique", window: "Fenêtre choisie de 1 à 30 jours", limits: "Le minimum extérieur ne mesure pas la récupération du troupeau.", needs: "Température et humidité synchrones, ventilation, conduite et type d’animal.", reference: "cattle", maturity: "B" },
];

/** Evidence passed to AGRO-08. Each item keeps its own support and provenance. */
interface Evidence {
  data_freshness: string;
  provenance: readonly string[];
  quality_flags: readonly string[];
}

export type SeasonalEvidence = Evidence & (
  | { kind: "agricultural_presence"; sourceYear: number; pra: string; cropScope: "species" | "group"; hectares: number }
  | { kind: "seasonal_context"; domain: string; period: Period; confidence: "indicative" }
  | { kind: "historical_observation"; support: string; campaign: number; value: HistoricalValue }
  | { kind: "current_observation"; support: string; observedAt: string; stage: Stage }
  | { kind: "estimate"; support: string; validFrom: string; validTo: string; stage: Stage; methodVersion: string; assumptions: readonly string[]; uncertainty: string }
  | { kind: "documented_sensitivity"; domain: string; associationId: string; conditions: string; weatherIndicator: string }
  | { kind: "observed_impact"; support: string; observedAt: string; description: string }
  | { kind: "abstention"; about: EvidenceTopic; reason: string }
);

interface Stage {
  scale: string;
  code: string;
}

type HistoricalValue =
  | { type: "stage_record"; observedAt: string; stage: Stage }
  | { type: "basin_statistic"; value: number; unit: string };

type EvidenceTopic = "presence" | "context" | "history" | "current_stage" | "estimate" | "sensitivity" | "impact";

export interface AgronomicBrief {
  rule_version: typeof SEASON_VERSION;
  production: string;
  territory: { pra: string; label: string };
  evidence: readonly SeasonalEvidence[];
  hazard: { id: string; nature: "forecast" | "observation" | "reanalysis"; start: string; end: string; value: number; unit: string } | null;
  data_freshness: readonly string[];
  provenance: readonly string[];
  quality_flags: readonly string[];
}
