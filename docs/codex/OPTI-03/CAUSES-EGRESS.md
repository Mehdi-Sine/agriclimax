# Causes des transferts cartographiques

Du 30 novembre à 11 h 50 au 1er décembre à 11 h 50 (Paris), 230 GET 200/206 vers 19 bundles ont déclaré 838 916 979 octets sur 901 009 038, soit 93,1 %. Les 19 clés exactes, tailles, dates, révisions et compteurs figurent dans le relevé Edge, joint aux manifestes de publication relus. L'en-tête longueur mesure les octets déclarés. Le relevé Usage est nécessaire pour connaître la facturation. [19 bundles et rafales par minute UTC](evidence/edge-bundles.json) · [Base OPTI-02](../OPTI-02/FLUX-EGRESS.md)

Les 230 requêtes portent une signature Node. Au total, 208 interviennent pendant des minutes où 15 à 17 chemins distincts sont lus. Le 30 novembre à 18 h 26 et le 1er décembre à 6 h 17–18 (Paris), des lectures coïncident avec la fin d'exécutions Actions visibles. Les rafales de 6 h 45 et 11 h 45 du 1er décembre sont en dehors des fenêtres Actions T36 observées. La signature Node et la proximité temporelle ne suffisent pas à attribuer un GET à un déploiement, une fonction ou un acteur précis. [Exécution du 30 novembre](https://github.com/Mehdi-Sine/agriclimax/actions/runs/46473211225) · [Exécution du 1er décembre](https://github.com/Mehdi-Sine/agriclimax/actions/runs/46581558616)

Un appel instrumenté à froid à `operationalEditions()` a reproduit la lecture des 16 bundles historiques du 12 au 27 novembre, pour 53 450 005 octets. Ces mêmes chemins représentent 699 636 559 octets déclarés dans la fenêtre historique, soit 83,4 % du flux bundle. Le registre consulte le bundle d'une archive sans projection quand il doit vérifier sa publication cartographique et sa sélection. Le relevé historique reste compatible avec plusieurs déclencheurs de ce chargement du catalogue.

| Consommateur | Origine et fonction | Dépendance et réduction |
|---|---|---|
| Production nocturne | Actions, `publishMapBundle`, publication expérimentale et reprise T36 | Lecture d'intégrité et contrôle des reprises. Réutilisation de la vérification d'écriture. |
| Journal léger | Vercel, `readJournalPublication` et route WebP | Index et WebP épinglés par SHA. Le catalogue général peut encore déclencher la lecture des autres éditions. |
| Journal historique | Vercel, `readOperationalEditions` puis `ArchivedCarousel` | Contrôle d'admission et cartes de l'édition. Projection ciblée et cache des archives immuables. |
| Cartes interactives | Vercel, page Cartes et route `/api/journal/maps` | Catalogue léger quand disponible. Les lignes détaillées et masques nécessitent encore le bundle. |
| Analyse | Vercel, lecteurs météo, ERA5 et supports | Aucune lecture du bundle établie sur les parcours directs d'Analyse. |
| Previews | Vercel ou poste de recette, `editionMaps` | Les candidats isolés lisent la fixture locale. Une preview connectée à Storage peut déclencher le registre. |
| Tests Codex et CI | Node, suites et scripts de recette | Les tests locaux modifiés interceptent Storage et utilisent les fixtures archivées. |
| Sondes | Actions ou Vercel, rapport et contrôles de disponibilité | Le chemin WebP à cache seul lit la projection et ses vignettes. Une sonde de page peut déclencher le registre. |

Avec `AGRICLIMAX_MAP_READ_METRICS=true` dans le périmètre à mesurer, chaque lecture de blob issue du lecteur nomme le consommateur, l'édition, la clé validée et les octets. Activer côté Vercel et via la variable Actions du même nom. Collecter par environnement et joindre clé et minute aux logs Edge, en gardant séparées les coïncidences ambiguës. Les traces excluent les en-têtes, URLs de requête, identités utilisateur et contenus.
