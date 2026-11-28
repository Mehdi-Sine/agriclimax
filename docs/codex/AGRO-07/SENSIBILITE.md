# Sensibilités et indicateurs

La matrice est versionnée avec le [contrat](../../../apps/web/features/seasonality/model.ts). Les deux fenêtres A lient une période indicative aux informations météo qui aident à vérifier une situation au champ.

| Production et période | Aléa, unité et fenêtre | Niveau | Conditions et limites |
| --- | --- | --- | --- |
| Blé tendre et orge d’hiver, semis selon chantier | Suite humide, P ≥ 1 mm/j, 1 à 30 j UTC | A pour le lien descriptif. Orge différée en Analyse | Vérifier chantier, sol et drainage. [ARVALIS](https://www.arvalis.fr/infos-techniques/les-cereales-vont-elles-pouvoir-compenser-face-aux-exces-deau) |
| Prairies permanentes et temporaires, mise à l’herbe | Suite humide, P ≥ 1 mm/j, 1 à 30 j UTC | A | Vérifier pousse, conduite et portance. [Idele](https://idele.fr/fileadmin/medias/Documents/Reperes_et_outils_d_aide_a_la_gestion_de_l_herbe_1.pdf) |
| Vigne, débourrement | Gel, Tmin < 0 °C, fenêtre contemporaine du stade | B | Vérifier présence d’organes verts, température et durée de gel au vignoble. [IFV](https://www.vignevin.com/wp-content/uploads/2019/05/Poster-stades-ph%C3%A9nologiques-de-la-vigne.pdf) |
| Bovins laitiers, nuits estivales | Tmin > 20 °C, 1 à 30 j UTC | B | Documenter la température et l’humidité synchrones, la récupération, la ventilation et le logement. [AGRO-06](../AGRO-06/SCIENCE.md) |
| Pommier, dormance | Jours sans dégel comme contexte de froid. Saison de calcul à fixer pour un modèle de dormance | C | Besoins variétaux et température horaire manquants. [Luedeling et Brown](https://doi.org/10.1007/s00484-010-0352-y) |

Les indicateurs existants de cumuls, pluies intenses, séquences sèches, nuits chaudes et froid prolongé restent consultables dans Analyse. Le déficit hydrique demande une demande évaporative et des données de réserve du sol. Une période défavorable aux interventions dépend notamment du chantier, du sol et du matériel. Une pluie intense quotidienne donne un cumul de journée, avec débit et intensité horaire inconnus. [AGRO-06](../AGRO-06/SCIENCE.md)
