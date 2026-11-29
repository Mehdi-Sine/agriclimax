# Niveaux de connaissance et méthodes

| Niveau | Contrat | Éligibilité |
| --- | --- | --- |
| 1 · Indication saisonnière | Étiquette, mois civil, domaine documenté, référence et confiance indicative | Repère de catégorie A applicable au mois européen de Paris |
| 2 · Estimation | Intervalle ou stades, méthode, hypothèses et incertitude | Variété, date de semis ou de plantation et entrées exigées par la méthode. Prévoir une validation indépendante par campagne et zone |
| 3 · Observation | Stade, date, localisation, support et source | Vérifier représentativité et fraîcheur pour la question posée. Une observation ponctuelle conserve son support |
| 4 · Abstention | Motif explicite | Pas de repère applicable, données absentes, méthode non qualifiée ou références incompatibles |

Le [résolveur mensuel](../../../apps/web/features/seasonality/model.ts) retourne un repère ou une abstention. Le contrat AGRO-08 sépare les événements historiques du stade courant et des estimations. Les échelles BBCH ou IFV servent de vocabulaire pour les stades, selon la production. Les périodes d’élevage décrivent la conduite ou le confort thermique.

Les sommes de températures existantes décrivent la chaleur accumulée. Une estimation céréalière demande une date de départ, la précocité et, selon la phase, une prise en compte documentée de la vernalisation et de la photopériode. GFV traite floraison et véraison de la vigne. Le besoin en froid des arbres dépend du cultivar et de la méthode, avec données horaires à comparer aux observations. L’aptitude à la mise à l’herbe dépend aussi de la portance et de l’état de la prairie. [AGRO-06](../AGRO-06/SCIENCE.md)

En cas de calendriers contradictoires, documenter leurs domaines de validité. Sans arbitrage local justifié, garder l’abstention. Chaque plage de calendrier exprime un repère mensuel de travail ou de contexte et n’attribue aucun stade à une PRA.

## Faisabilité AGRO-07B

| Pilote | Méthode et entrées | Données et plan de comparaison | Abstention |
| --- | --- | --- | --- |
| Blé tendre | Établir la date de levée puis modéliser la progression thermique selon phase, variété ou précocité, semis, vernalisation et photopériode. | PHETEC apporte des dates, variétés et semis appariés à Versailles et Lusignan. Constituer des températures quotidiennes représentatives des dispositifs et retrouver les paramètres variétaux. Tester par site et campagne laissés de côté, contre une date médiane propre au site et au stade. Rapporter biais signé, MAE et taille des échantillons. [ARVALIS](https://www.arvalis.fr/infos-techniques/la-vernalisation-un-passage-oblige-pour-fleurir) | Entrées d’itinéraire ou série météo non qualifiées, stade absent, et extrapolation hors sites ou variétés validées. |
| Colza | Distinguer implantation semis–levée et développement ultérieur. Suivre les conditions hydriques du lit de semences, la température, la variété et les observations de stade ou de biomasse. | Le jeu PHETEC apporte des semis et stades ponctuels sur deux sites, avec peu de relevés de pleine floraison. Appariement à la météo et au sol à établir. Évaluer d’abord les écarts sur des dates de stades puis le recouvrement des fenêtres sensibles pour les campagnes indépendantes. [Terres Inovia](https://www.terresinovia.fr/fr/informations-techniques/colza) | S’abstenir en l’absence de mesures de levée, d’état du sol, de dates d’événements et d’un échantillon indépendant suffisant. |
| Vigne · GFV | Somme thermique à base 0 °C sur les moyennes quotidiennes à partir du jour 60 de l’année. Première date de franchissement du besoin thermique publié pour le cépage et le stade de mi-floraison ou mi-véraison. | Il faut des observations datées et indépendantes de 50 % floraison/véraison, le cépage, une série quotidienne complète et le paramétrage autorisé. PHENOCLIM apporte des dates de BBCH 65 sur deux sites et deux cépages. L’indépendance par rapport à la calibration GFV reste à établir. Le BBCH 85 de TEMPO décrit la maturation et son équivalence avec la mi-véraison n’est pas établie. Les vendanges composites sont hors cible. Évaluer les erreurs en jours et le biais pour chaque stade, site et cépage sur des couples site–campagne réservés. [Parker et al.](https://doi.org/10.1111/j.1755-0238.2011.00140.x) | Cépage inconnu, absence de seuil publié ou températures incomplètes, observations hors stade cible, chevauchement avec la calibration. |

Les erreurs des trois pilotes restent non mesurables avec les entrées appariées disponibles. Les écarts calendaires [calculés sur le corpus](COMPARAISONS.md) décrivent les séries historiques. Le panneau ne produit aucune estimation ni observation de stade courant.

## Contrat AGRO-08 · seasonality-1.2.0

Le type `AgronomicBrief` transporte `rule_version`, production, PRA de la demande, faits météo, fraîcheur, provenance et drapeaux qualité. Chaque élément de `evidence` possède sa propre fraîcheur, provenance et ses drapeaux. La PRA de la demande ne modifie pas le support des éléments. Les intervalles météo gardent leur nature, leurs dates et unités. [Contrat TypeScript](../../../apps/web/features/seasonality/model.ts)

| Type | Champs et usage |
| --- | --- |
| `agricultural_presence` | PRA, année source, hectares et champ espèce/groupe. Conserver l’agrégation RPG. |
| `seasonal_context` | Domaine explicite, période et référence, confiance indicative. Mois civil Europe/Paris. |
| `historical_observation` | Support, campagne et date avec code/échelle ou indice de bassin avec valeur/unité. Un indice de bassin ne reçoit aucune date individuelle. |
| `current_observation` | Date, support et code/échelle. Exiger une mesure contemporaine qualifiée pour le créneau et le support. |
| `estimate` | Support, intervalle de validité, code/échelle, version de méthode, hypothèses et incertitude. Type réservé. |
| `documented_sensitivity` | Domaine, identifiant d’association, conditions, indicateur météo. Sensibilité de référence distincte du résultat d’une parcelle. |
| `observed_impact` | Effet constaté, date, support et provenance. |
| `abstention` | Sujet et motif. À utiliser si le support, le stade, la fraîcheur, la validation ou l’observation d’effet sont insuffisants. |

Les informations descriptives nécessitent une admission explicite du propriétaire. Aucun producteur d’estimation ou de stade courant n’est raccordé dans AGRO-07C. L’exploitation du contrat dans le Journal relève d’AGRO-08.
