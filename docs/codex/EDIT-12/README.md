# EDIT-12 · Une rédaction plus agricole

Le [skill Climacta](../../../climacta-editorial/SKILL.md) réunit cinq documents Markdown. Il apprend à partir d’une question agricole, à confronter celle-ci au briefing et à suivre ce que les éditions précédentes ont déjà expliqué. Le serveur injecte la méthode dans les instructions et sélectionne jusqu’à trois sections agronomiques et une section territoriale. Leur sélection s’appuie sur les signaux du briefing, les filières documentées et l’Almanach. Exemple du 6 décembre, pluie et accès aux parcelles, céréales et gel, cultures de plein champ, puis repères historiques sur les bassins laitiers et allaitants.

Le format de réponse, les validateurs, le modèle, la cadence et la limite d’un appel par jour restent ceux d’EDIT-11. Sa mémoire est réutilisée telle quelle. Elle contient au plus quatorze entrées datées et filtrées par le registre. Les brouillons rejetés en sont exclus. Les faits de cette mémoire ne servent pas à établir un constat du jour. Le skill s’ajoute à la requête privée. Le diagnostic conserve la requête sérialisée et sa version, et l’archive utilise les champs existants de version et de checksum du prompt. L’application continue de lire les projections légères et les vignettes existantes.

## Recette sans appel

Six snapshots gelés du 1ᵉʳ au 6 décembre ont été lus avec leurs reçus et la mémoire correspondant à chaque date. Base Git `534c85e`, intégrant les PR #130 et #132. Toutes les requêtes historiques observées portent le modèle `gpt-6.1-terra`. Les reçus historiques couvrent 23 994 à 25 962 tokens d’entrée, 2 242 à 2 415 tokens de sortie et 22 à 115 tokens de raisonnement. Leur coût estimé dans le registre est de 0,039511 à 0,041055 €. Les six essais EDIT-12 consistent en un assemblage local de requête. [Trois Journaux manuels](EXEMPLES-JOURNAL.md)

| Décembre | Borne EDIT-11 avec sélection de cartes IA | Borne EDIT-12 | Plafond de tokens d’entrée estimé EDIT-12 |
|---|---:|---:|---:|
| 1 | 0,103672 € | 0,100713 € | 61 557 |
| 2 | 0,104205 € | 0,101228 € | 62 025 |
| 3 | 0,103469 € | 0,100510 € | 61 372 |
| 4 | 0,103487 € | 0,100527 € | 61 388 |
| 5 | 0,103730 € | 0,100774 € | 61 612 |
| 6 | 0,103477 € | 0,100521 € | 61 382 |

La borne utilise les octets UTF-8 de la requête complète et une réserve de 4 096 pour donner un plafond prudent de tokens. Le maximum de sortie de 6 000 inclut le raisonnement. Terra est facturé au tarif API standard annoncé de 1 USD par million de tokens d’entrée et 5 USD par million de sortie dans cette tranche. Le calcul du dépôt utilise les hypothèses prudentes de 1,10 € et 5,50 € par million. Le mode explicite ne marque aucun point de rupture de cache. La marge de sécurité minimale observée atteint 0,004645 €. Le coût réel EDIT-12 et le gain éditorial restent à mesurer lors d’une génération autorisée. [Documentation Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) · [Cache](https://developers.openai.com/api/docs/guides/prompt-caching)

Le 6 décembre, avant sérialisation finale, le briefing utile représente 22 472 octets, la ligne éditoriale 10 286, le skill documentaire 3 026, les instructions 12 791 et le schéma 5 635. EDIT-12 omet les facteurs de score déjà reflétés par le classement. Sur les six jours, le dossier enrichi complet dépasse le plafond lorsqu’il inclut la proposition de cartes IA. Le chemin retient alors la sélection de cartes déterministe. Si nécessaire, il réduit ensuite les extraits agronomiques puis revient à EDIT-11. Cette comparaison inclut donc une différence de sélection de cartes. La demande exacte conservée pour la preuve ajoute environ 60 ko par édition EDIT-12 dans les diagnostics privés, hors overhead JSON et compression.

## Bénéfices et limites

Le gain constaté est la présence de questions agricoles, territoriales et saisonnières réutilisables. Les trois maquettes illustrent le ressuyage à l’Ouest, la sensibilité au gel selon le stade des céréales et l’intérêt des pluies pour le suivi des systèmes allaitants. Les preuves existantes permettent de situer les questions. Pour établir une situation agricole locale, il manque encore le stade des cultures, l’état hydrique des parcelles, la conduite effective des troupeaux et des comparaisons météo sur support commun. Le corpus réutilise notamment AGRO-05 à AGRO-09, l’Almanach, le RPG et Agreste. Il ne contient aucun nouveau seuil opérationnel.

Les erreurs `PRODUCTION_REFERENCE` et `AGRONOMIC_QUESTION_SCOPE` restent bloquantes dans leurs périmètres respectifs. Le skill privilégie l’explication générale et rappelle que les références de production viennent des contributions admises, que l’Almanach indique un contexte théorique et que les faits locaux AGRO-09 restent dans la sortie autorisée. [Analyse des rejets archivés](../EDIT-11/AUDIT-EDITORIAL.md)

## Rejouer et activer

Pour le rejeu hors ligne, placer les réponses JSON des RPC `snapshot_read`, `edition_context` et `recent` en fichiers `<action>-AAAA-MM-JJ.json` sous `work/edit12`. Les données restent privées. Le script contrôle les snapshots et rapporte les volumes, la sélection et les estimations. Il ne contacte aucun service.

```bash
NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx scripts/edit12_replay.ts work/edit12
```

Le manifeste est livré avec `enabled: false`. Une fois la recette technique approuvée et le premier appel autorisé par le propriétaire, passer `enabled` à `true` dans le manifeste versionné. Confirmer l’admission du snapshot et la présence du skill en prévol. Contrôler après génération l’angle, les sources et cartes, les éventuels rejets, le reçu et la continuité avec l’édition précédente. Revenir à `false` pour désactiver EDIT-12. La configuration ne nécessite aucune nouvelle variable GitHub Actions ni migration.
