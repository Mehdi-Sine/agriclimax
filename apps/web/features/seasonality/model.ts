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
  needs: string;
  reference: SourceId;
  maturity: "A" | "B" | "C";
}

export const windows: readonly SensitivityWindow[] = [
  { id: "cereal-wet-sowing", productions: ["wheat", "winter-barley"], period: "Semis et implantation, si chantier prévu", hazard: "Séquence humide", indicator: "wet_sequence1", view: "field", unit: "j", threshold: "P ≥ 1 mm/j UTC, seuil météorologique", window: "Fenêtre choisie de 1 à 30 jours", limits: "Les pluies successives peuvent gêner le ressuyage. La pluie seule ne décrit pas la portance.", needs: "Chantier prévu, texture, drainage et humidité du sol.", reference: "water", maturity: "A" },
  { id: "vine-frost-budburst", productions: ["vine"], period: "Débourrement et organes verts", hazard: "Gel", indicator: "frost", view: "wheat", unit: "j", threshold: "Tmin < 0 °C, seuil météorologique", window: "Occurrence quotidienne à rapprocher d’une observation contemporaine", limits: "Les organes verts sont sensibles au gel. Le minimum territorial peut être éloigné du vignoble.", needs: "Stade observé, durée de gel et température dans le couvert.", reference: "vineFrost", maturity: "A" },
  { id: "grass-wet-turnout", productions: ["permanent-grassland", "temporary-grassland"], period: "Mise à l’herbe envisagée au printemps", hazard: "Séquence humide", indicator: "wet_sequence1", view: "field", unit: "j", threshold: "P ≥ 1 mm/j UTC, seuil météorologique", window: "Fenêtre choisie de 1 à 30 jours", limits: "Contexte météo de la mise à l’herbe. Vérifier la portance pour limiter les dégâts de piétinement.", needs: "Portance, pousse, système et calendrier du troupeau.", reference: "grass", maturity: "A" },
  { id: "cereal-frost", productions: ["wheat", "winter-barley"], period: "Gel selon le stade", hazard: "Gel météorologique", indicator: "field_frost", view: "field", unit: "j", threshold: "Tmin < 0 °C, seuil météorologique", window: "Occurrence quotidienne", limits: "La sensibilité évolue avec le stade, la variété et l’acclimatation.", needs: "Vérifier le stade, la durée du froid et température au champ.", reference: "cerealFrost", maturity: "A" },
  { id: "wheat-hot-grainfill", productions: ["wheat"], period: "Floraison et remplissage", hazard: "Jours de chaleur", indicator: "hot", view: "wheat", unit: "j", threshold: "Tmax > seuil choisi, en °C", window: "Fenêtre contemporaine du stade", limits: "Les températures élevées peuvent écourter le remplissage.", needs: "Dater floraison et remplissage au champ, tenir compte de l’eau disponible.", reference: "cerealHeat", maturity: "A" },
  { id: "rape-dry-establishment", productions: ["oilseed-rape"], period: "Implantation", hazard: "Séquence sans pluie significative", indicator: "field_dry_sequence", view: "field", unit: "j", threshold: "P < 1 mm/j UTC, seuil météorologique", window: "Fenêtre suivant le semis", limits: "La pluie donne un contexte pour la levée. L’humidité du lit de semences reste inconnue.", needs: "Date et profondeur de semis, qualité du lit de semences et levée observée.", reference: "rapeDry", maturity: "A" },
  { id: "apple-chill-dormancy", productions: ["apple"], period: "Dormance", hazard: "Douceur hivernale", indicator: "ice_days", view: "field", unit: "j", threshold: "Tmax < 0 °C, seuil météorologique de froid. Aucun seuil de besoin en froid.", window: "Saison froide selon modèle et cultivar", limits: "Le nombre de jours sans dégel ne donne pas les portions de froid.", needs: "Températures horaires, cultivar et modèle de froid documenté.", reference: "chill", maturity: "C" },
  { id: "dairy-hot-nights", productions: ["dairy-cattle"], period: "Conditions estivales", hazard: "Chaleur nocturne potentielle", indicator: "warm_nights20", view: "field", unit: "j", threshold: "Tmin > 20 °C, seuil météorologique", window: "Fenêtre choisie de 1 à 30 jours", limits: "Le minimum extérieur ne mesure pas la récupération du troupeau.", needs: "Température et humidité synchrones, ventilation, conduite et type d’animal.", reference: "cattle", maturity: "B" },
];

export interface AgronomicBrief {
  rule_version: typeof SEASON_VERSION;
  production: string;
  territory: { pra: string; label: string };
  exposure: { source: string; year: number; scope: string; hectares: number } | null;
  seasonal: Knowledge;
  stage: Extract<Knowledge, { level: 2 | 3 | 4 }>;
  hazard: { id: string; nature: "forecast" | "observation" | "reanalysis"; start: string; end: string; value: number; unit: string } | null;
  sensitivity: string | null;
  impact: { source: string; observedAt: string; description: string } | null;
  data_freshness: readonly string[];
  provenance: readonly string[];
  quality_flags: readonly string[];
  confidence: "indicative" | "unavailable";
  limits: readonly string[];
  references: readonly SourceId[];
  map: string;
}
