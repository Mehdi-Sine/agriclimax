export const SEASON_VERSION = "seasonality-1.0.0";

export const sources = {
  wheat: { organization: "ARVALIS", title: "Blé tendre : bien démarrer la prochaine campagne", date: null, url: "https://www.arvalis.fr/infos-techniques/ble-tendre-bien-demarrer-la-prochaine-campagne", scope: "Semis du blé tendre, selon la région et la variété." },
  water: { organization: "ARVALIS", title: "Les céréales vont-elles pouvoir compenser face aux excès d’eau ?", date: null, url: "https://www.arvalis.fr/infos-techniques/les-cereales-vont-elles-pouvoir-compenser-face-aux-exces-deau", scope: "Réponse des céréales selon le stade et la durée de l’excès d’eau." },
  vine: { organization: "IFV", title: "Les stades phénologiques de la vigne", date: null, url: "https://www.vignevin.com/wp-content/uploads/2019/05/Poster-stades-ph%C3%A9nologiques-de-la-vigne.pdf", scope: "Reconnaissance des stades. Dates variables selon cépage, lieu et année." },
  vineCalendar: { organization: "IRQUALIM", title: "L’année du viticulteur", date: "2025", url: "https://www.irqualim.fr/wp-content/uploads/2025/05/250407_guide_vins_IRQUALIM_A4_Web-1.pdf", scope: "Repères viticoles d’Occitanie. Transfert calendaire aux autres bassins non validé." },
  apple: { organization: "CTIFL", title: "Pomme : évolution des stades phénologiques et évaluation des besoins en froid variétaux", date: null, url: "https://www.ctifl.fr/pomme-evolution-des-stades-phenologiques-et-evaluation-des-besoins-en-froid-varietaux", scope: "Pommier, besoins variétaux et variabilité des dates." },
  rape: { organization: "Terres Inovia", title: "Colza", date: null, url: "https://www.terresinovia.fr/fr/informations-techniques/colza", scope: "Conduite du colza, implantation et cycle. Dates locales dépendantes du semis." },
  grass: { organization: "Institut de l’Élevage", title: "Repères et outils d’aide à la gestion de l’herbe", date: null, url: "https://idele.fr/fileadmin/medias/Documents/Reperes_et_outils_d_aide_a_la_gestion_de_l_herbe_1.pdf", scope: "Gestion de l’herbe dans les systèmes herbagers, repères à adapter au type de prairie et au climat." },
  beet: { organization: "ITB", title: "Point sur les semis et les levées", date: null, url: "https://www.itbfr.org/tous-les-articles/article/news/point-sur-les-semis-et-les-levees-1", scope: "Semis et levées, observations dépendantes de la campagne." },
  harvest: { organization: "France Travail", title: "Les travaux agricoles", date: null, url: "https://www.francetravail.fr/actualites/le-dossier/emplois-saisonniers/les-travaux-agricoles.html", scope: "Saisons des travaux et récoltes. Indication documentaire selon le bassin." },
  vegetables: { organization: "CTIFL", title: "Culture sous serre et saisonnalité", date: null, url: "https://argumentaire-vente.ctifl.fr/fiche/generalites/culture-sous-serre-et-saisonnalite", scope: "Saisonnalité commerciale et systèmes sous abri. Identification des stades au champ à instruire." },
  cattle: { organization: "Bohmanova, Misztal et Cole", title: "Temperature-humidity indices as indicators of milk production losses due to heat stress", date: "2007", url: "https://doi.org/10.3168/jds.2006-513", scope: "Bovins laitiers dans deux climats américains. Transfert aux autres systèmes ou catégories à valider." },
  bbch: { organization: "Julius Kühn-Institut", title: "Growth stages of mono- and dicotyledonous plants: BBCH Monograph", date: "2018", url: "https://doi.org/10.5073/20180906-074619", scope: "Échelles par culture lorsque l’espèce figure dans la monographie. Classification des observations sans calendrier ni seuil de dommage." },
  gfv: { organization: "Parker et al.", title: "General phenological model to characterise the timing of flowering and veraison of Vitis vinifera L.", date: "2011", url: "https://doi.org/10.1111/j.1755-0238.2011.00140.x", scope: "Floraison et véraison, paramètres variétaux et températures requis." },
  chill: { organization: "Luedeling et Brown", title: "A global analysis of the comparability of winter chill models for fruit and nut trees", date: "2011", url: "https://doi.org/10.1007/s00484-010-0352-y", scope: "Comparabilité des modèles de froid. Entrées horaires et validation locale requises." },
} as const;

export type SourceId = keyof typeof sources;

export interface Period {
  label: string;
  startMonth: number;
  endMonth: number;
  reference: SourceId;
  scope: string;
}

export interface ProductionSeason {
  id: string;
  label: string;
  cycle: "annual" | "perennial" | "livestock";
  family: "Grandes cultures" | "Pérennes" | "Fourrages" | "Élevage" | "Spécialisées";
  stages: readonly string[];
  references: readonly SourceId[];
  /** Existing agricultural view, with the original support and aggregation. */
  presence?: { indicator: string; scope: "species" | "group"; label: string };
  periods?: readonly Period[];
  maturity: "A" | "B" | "C";
  gaps: string;
}

const wheatPresence = { indicator: "rpg-group-1", scope: "species", label: "Blé tendre déclaré (RPG)" } as const;
const seasonalScope = "Bassins français où le cycle est documenté. Repère mensuel large à vérifier localement.";
const winterSowing: Period = { label: "Semis d’automne", startMonth: 10, endMonth: 11, reference: "wheat", scope: seasonalScope };
const grassSpring: Period = { label: "Mise à l’herbe de printemps selon le système", startMonth: 3, endMonth: 5, reference: "grass", scope: "Bassins herbagers de plaine, selon pousse et portance. En altitude, vérifier les repères locaux." };
const vineWinter: Period = { label: "Repos hivernal et taille", startMonth: 12, endMonth: 2, reference: "vineCalendar", scope: "Repère viticole d’Occitanie. Calendrier à confirmer dans les autres bassins." };
const beetSowing: Period = { label: "Semis et levée au printemps", startMonth: 3, endMonth: 4, reference: "beet", scope: "Bassins betteraviers. Dates variables selon la campagne et le ressuyage." };

export const productions: readonly ProductionSeason[] = [
  { id: "wheat", label: "Blé tendre", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Tallage", "Montaison", "Épiaison", "Maturité"], references: ["wheat", "water", "bbch"], presence: wheatPresence, periods: [winterSowing], maturity: "A", gaps: "Type hiver ou printemps, date de semis et précocité nécessaires à une estimation." },
  { id: "durum-wheat", label: "Blé dur", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Tallage", "Épiaison", "Maturité"], references: ["bbch"], maturity: "C", gaps: "Séparer semis d’hiver et de printemps et documenter les zones." },
  { id: "winter-barley", label: "Orge d’hiver", cycle: "annual", family: "Grandes cultures", stages: ["Tallage", "Montaison", "Épiaison"], references: ["bbch", "water"], maturity: "C", gaps: "Calendrier régional et groupe de précocité." },
  { id: "spring-barley", label: "Orge de printemps", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Tallage", "Épiaison"], references: ["bbch"], maturity: "C", gaps: "Date de semis et calendrier distinct de l’orge d’hiver." },
  { id: "grain-maize", label: "Maïs grain", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Floraison femelle", "Maturité du grain"], references: ["bbch", "harvest"], maturity: "C", gaps: "Groupe de précocité, semis et dessiccation des grains." },
  { id: "forage-maize", label: "Maïs fourrage", cycle: "annual", family: "Fourrages", stages: ["Levée", "Floraison", "Remplissage des grains"], references: ["bbch", "harvest"], maturity: "C", gaps: "Date de semis, précocité et matière sèche plante entière." },
  { id: "oilseed-rape", label: "Colza d’hiver", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Rosette", "Reprise", "Floraison", "Maturité"], references: ["rape", "bbch"], presence: { indicator: "rpg-group-5", scope: "group", label: "Colza déclaré (RPG, sans distinction du cycle)" }, periods: [{ label: "Implantation de fin d’été", startMonth: 8, endMonth: 9, reference: "rape", scope: seasonalScope }], maturity: "A", gaps: "Semis, variété et état d’implantation, notamment biomasse et élongation." },
  { id: "sunflower", label: "Tournesol", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Bouton floral", "Floraison", "Maturité"], references: ["bbch"], maturity: "C", gaps: "Calendrier régional, précocité et suivi hydrique." },
  { id: "sugar-beet", label: "Betterave sucrière", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Couverture du sol", "Grossissement de la racine"], references: ["beet", "bbch"], periods: [beetSowing], maturity: "B", gaps: "Actualiser sur plusieurs campagnes et distinguer fenêtres de semis et d’arrachage." },
  { id: "potato", label: "Pomme de terre", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Tubérisation", "Sénescence"], references: ["bbch", "harvest"], maturity: "C", gaps: "Plantation, variété, débouché et conduite." },
  { id: "pea", label: "Pois protéagineux", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Floraison", "Formation des gousses"], references: ["bbch"], maturity: "C", gaps: "Type hiver ou printemps et date de semis." },
  { id: "soy", label: "Soja", cycle: "annual", family: "Grandes cultures", stages: ["Levée", "Floraison", "Remplissage des gousses"], references: ["bbch"], maturity: "C", gaps: "Groupe de maturité, photopériode et date de semis." },
  { id: "vine", label: "Vigne", cycle: "perennial", family: "Pérennes", stages: ["Débourrement", "Floraison", "Véraison"], references: ["vine", "vineCalendar", "gfv"], presence: { indicator: "rpg-group-21", scope: "species", label: "Vignes déclarées (RPG)" }, periods: [vineWinter, { label: "Végétation de printemps, débourrement à vérifier", startMonth: 3, endMonth: 5, reference: "vineCalendar", scope: vineWinter.scope }], maturity: "A", gaps: "Support d’observation, cépage, précocité et température au niveau de la végétation." },
  { id: "apple", label: "Pommier", cycle: "perennial", family: "Pérennes", stages: ["Dormance", "Débourrement", "Floraison", "Maturité"], references: ["apple", "bbch", "chill"], maturity: "B", gaps: "Variété, températures horaires et observations variétales par bassin." },
  ...[
    ["pear", "Poirier"],
    ["apricot", "Abricotier"],
    ["peach", "Pêcher"],
    ["cherry", "Cerisier"],
  ].map(([id, label]): ProductionSeason => ({ id, label, cycle: "perennial", family: "Pérennes", stages: ["Dormance", "Floraison", "Nouaison", "Maturité"], references: ["bbch", "chill"], maturity: "C", gaps: "Dates et besoins de froid propres à l’espèce et à la variété." })),
  { id: "olive", label: "Olivier", cycle: "perennial", family: "Pérennes", stages: ["Floraison", "Nouaison", "Maturation des olives"], references: ["bbch", "harvest"], maturity: "C", gaps: "Variété, bassin méditerranéen et destination huile ou table." },
  ...[
    ["permanent-grassland", "Prairie permanente", "rpg-group-18"],
    ["temporary-grassland", "Prairie temporaire", "rpg-group-19"],
  ].map(([id, label, indicator]): ProductionSeason => ({ id, label, cycle: "perennial", family: "Fourrages", stages: ["Mise à l’herbe", "Pâturage ou fauche", "Repousse"], references: ["grass"], presence: { indicator, scope: "group", label: "Groupe prairial déclaré (RPG)" }, periods: [grassSpring], maturity: "A", gaps: "Composition floristique, altitude, système et état hydrique du sol." })),
  { id: "alfalfa", label: "Luzerne", cycle: "perennial", family: "Fourrages", stages: ["Reprise", "Bourgeonnement", "Floraison", "Repousse après coupe"], references: ["bbch", "grass"], maturity: "C", gaps: "Dates de coupe et repères techniques propres à la luzerne." },
  { id: "dairy-cattle", label: "Bovins lait", cycle: "livestock", family: "Élevage", stages: ["Période estivale de vigilance thermique", "Conduite hivernale"], references: ["cattle", "grass"], maturity: "B", gaps: "Conditions horaires au bâtiment et conduite du troupeau." },
  { id: "beef-cattle", label: "Bovins viande", cycle: "livestock", family: "Élevage", stages: ["Pâturage ou conduite hivernale selon système"], references: ["grass"], maturity: "C", gaps: "Conduite, races, systèmes et observation locale." },
  ...[
    ["sheep", "Ovins", "Pâturage, hivernage ou agnelage selon le système"],
    ["goat", "Caprins", "Pâturage, alimentation en bâtiment ou mises bas selon le système"],
    ["pig", "Porcins", "Conditions thermiques en bâtiment selon le lot"],
    ["poultry", "Volailles", "Conditions thermiques en bâtiment ou en parcours selon le lot"],
  ].map(([id, label, period]): ProductionSeason => ({ id, label, cycle: "livestock", family: "Élevage", stages: [period], references: [], maturity: "C", gaps: "Référence propre à la filière et présence à la maille PRA." })),
  { id: "winter-vegetables", label: "Légumes d’hiver", cycle: "annual", family: "Spécialisées", stages: [], references: ["vegetables", "harvest"], maturity: "C", gaps: "Identifier espèces, cultures de plein champ ou sous abri et périodes de récolte." },
  { id: "horticulture", label: "Horticulture", cycle: "annual", family: "Spécialisées", stages: [], references: [], maturity: "C", gaps: "Espèce, conduite et protection. Cycles à caractériser par production." },
];
