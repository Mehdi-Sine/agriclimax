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

## Revue AGRO-07B

Les lettres des colonnes décrivent la nature de l’information. La classe de revue indique l’admissibilité descriptive, expérimentale ou différée. **D** demande un constat daté et géolocalisé de l’effet au champ ou en élevage.

| Association | A · météo descriptive | B · sensibilité agronomique | C · éléments à vérifier | D · impact dans le corpus | Classe |
| --- | --- | --- | --- | --- | --- |
| Céréales d’hiver, implantation et tallage | Suite P ≥ 1 mm/j UTC | L’engorgement peut limiter l’aération et la reprise selon durée et stade. [ARVALIS](https://www.arvalis.fr/infos-techniques/les-cereales-vont-elles-pouvoir-compenser-face-aux-exces-deau) | Travail prévu, stade, drainage, texture et durée d’engorgement. | Indéterminé | A |
| Céréales, gel | Tmin < 0 °C, j | Sensibilité du stade végétatif à la montaison selon variété et acclimatation. [ARVALIS](https://www.arvalis.fr/infos-techniques/vague-de-froid-quels-risques-encourus-par-les-cereales) | Stade, durée et température au couvert. | Indéterminé | A |
| Blé, chaleur pendant floraison et remplissage | Nombre de j avec Tmax au-dessus du seuil météo choisi, °C | Fertilité autour de la floraison et durée de remplissage sensibles aux fortes températures. [Floraison](https://www.arvalis.fr/infos-techniques/chaleur-precoce-comment-reagissent-les-cereales-paille) · [Remplissage](https://www.arvalis.fr/infos-techniques/quelles-consequences-des-temperatures-elevees-sur-le-remplissage-des-grains) | Stade, date, durée et disponibilité en eau. | Indéterminé | A |
| Colza, implantation | Suite P < 1 mm/j UTC | En lit de semences sec, la levée dépend de l’eau disponible et de la profondeur. [Terres Inovia](https://www.terresinovia.fr/fr/informations-techniques/colza/colza-semer-la-date-optimale-meme-dans-le-sec) | Semis, levée, peuplement, biomasse, élongation. | Indéterminé | A |
| Maïs, semis et floraison | Tmoy de l’air et jours de chaleur | Température du sol et ressuyage déterminent le démarrage. La chaleur et la demande en eau autour de la floraison peuvent peser sur la fécondation. [Semis](https://www.arvalis.fr/infos-techniques/les-cles-pour-optimiser-les-semis-de-mais) · [Floraison](https://www.arvalis.fr/infos-techniques/canicule-quelles-consequences-sur-le-mais) | Température du sol, semis, précocité, floraison femelle et disponibilité en eau. | Indéterminé | B |
| Vigne, débourrement | Tmin < 0 °C, j | Les organes verts ont une sensibilité dépendante du stade. [IFV](https://www.vignevin.com/article/comment-suivre-le-risque-gel/) | Stade, cépage, température et durée au vignoble. | Indéterminé | A |
| Pommier, floraison | Tmin < 0 °C, j | Sensibilité dépendante du stade floral. [BSV et seuils INRA–CTIFL](https://draaf.nouvelle-aquitaine.agriculture.gouv.fr/IMG/pdf/bsv_na_pommier_poirier_sud_10_20240418.pdf) | Espèce, cultivar, stade et température dans le verger, méthode de constat. | Indéterminé | B |
| Prairies, mise à l’herbe et pousse | Jours humides et température de l’air | La portance conditionne l’entrée du troupeau. La pousse dépend aussi du couvert, de l’altitude et de l’eau. [Idele](https://idele.fr/fileadmin/medias/Documents/Reperes_et_outils_d_aide_a_la_gestion_de_l_herbe_1.pdf) | Système, biomasse ou hauteur et portance. Pour modéliser la pousse, protocole et séries par site. | Indéterminé | A pour portance, B pour estimation de pousse |
| Pomme de terre, plantation et arrachage | Pluie antérieure au chantier, mm | L’état du sol et la maturité conditionnent implantation et qualité de récolte. [Plantation](https://www.arvalis.fr/infos-techniques/les-cles-dune-bonne-plantation) · [Récolte](https://www.arvalis.fr/infos-techniques/organisation-recolte-pomme-de-terre) | Sol, ressuyage, destination et dispositif de récolte. | Indéterminé | B |
| Betterave, implantation et arrachage | Pluie antérieure au chantier, mm | Ressuyage, lit de semences et conditions d’arrachage influencent travaux et levée. [ITB](https://www.itbfr.org/publications/pense-betterave) | Texture, portance, stade, chantier et livraison. | Indéterminé | B |
| Bovins, ambiance thermique | Nuits avec Tmin > 20 °C | Réponse dépendante du système, de l’humidité, de la ventilation et de l’animal. [Étude THI](https://doi.org/10.3168/jds.2006-513) | Température et humidité synchrones, bâtiment et durée. | Indéterminé | B |
| Pommier, dormance | Jours sans dégel comme contexte | Besoins variétaux en froid puis chaleur. | Température horaire et méthode. | Indéterminé | C |

Six liens descriptifs sont proposés dans Analyse. Ils renvoient aux indicateurs déjà calculés. Les lignes B restent au stade de préparation et la ligne C attend les entrées de dormance.
