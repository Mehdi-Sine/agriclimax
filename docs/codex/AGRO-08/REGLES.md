# Bibliothèque des règles

Les recettes utilisent des jours UTC. Un résultat positif signifie qu’au moins un jour qualifié satisfait le critère de la recette. La plus longue séquence est bornée par la fenêtre chargée. Les critères ci-dessous sont météorologiques.

| Admission | Association | Indicateur | Seuil et fenêtre |
| --- | --- | --- | --- |
| Admise | Céréales, excès d’eau à l’implantation ou au tallage | `wet_sequence1` | P ≥ 1 mm/j, 1 à 30 jours |
| Admise | Céréales, froid | `field_frost` | Tmin < 0 °C, un jour |
| Admise | Blé, remplissage | `hot` | Tmax > seuil météo sélectionné, 1 à 30 jours |
| Admise | Colza, implantation | `field_dry_sequence` | P < 1 mm/j, 1 à 30 jours, date de semis à vérifier |
| Admise | Vigne, gel des organes verts | `frost` | Tmin < 0 °C, un jour |
| Candidate | Prairie, pluie et mise à l’herbe | `wet_sequence1` | Repère pluie seul, portance à mesurer |
| Candidate | Pommier, dormance | `ice_days` | Les jours sans dégel renseignent le froid météo |
| Candidate | Bovins laitiers, confort nocturne | `warm_nights20` | Le Tmin extérieur renseigne le contexte météo |

Les références, domaines et vérifications proviennent du référentiel commun. La formulation autorisée est une vérification de terrain conditionnelle. Les surfaces touchées, dommages, stades contemporains et états hydriques exigent leurs propres observations. [Référentiel typé](../../../apps/web/features/seasonality/model.ts) · [Admission](../AGRO-07/DECISION-PROPRIETAIRE.md)
