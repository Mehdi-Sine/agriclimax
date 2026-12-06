# EDIT-12 · Une rédaction plus agricole

Le [skill Climacta](../../../climacta-editorial/SKILL.md) réunit cinq documents Markdown. Il apprend à partir d’une question agricole, à confronter celle-ci au briefing et à suivre ce que les éditions précédentes ont déjà expliqué. Le serveur injecte la méthode dans les instructions et sélectionne jusqu’à trois sections agronomiques et une section territoriale. Leur sélection s’appuie sur les signaux du briefing, les filières documentées et l’Almanach. Le 6 décembre, le moteur a transmis herbe et élevage, cultures spécialisées, pluie et accès aux parcelles, puis les repères historiques sur les bassins laitiers et allaitants.

Le format de réponse, les validateurs, le modèle, la cadence et la limite d’un appel par jour restent ceux d’EDIT-11. Sa mémoire est réutilisée telle quelle. Elle contient au plus quatorze entrées datées et filtrées par le registre. Les brouillons rejetés en sont exclus. Les faits de cette mémoire ne servent pas à établir un constat du jour. Le skill s’ajoute à la requête privée. Le diagnostic conserve la requête sérialisée et sa version, et l’archive utilise les champs existants de version et de checksum du prompt. L’application continue de lire les projections légères et les vignettes existantes.

## Recette sans appel

Six snapshots gelés du 1ᵉʳ au 6 décembre ont été lus avec leurs reçus et la mémoire correspondant à chaque date. Base Git `534c85e`, intégrant les PR #130 et #132. Toutes les requêtes historiques observées portent le modèle `gpt-6.1-terra`. Les reçus historiques couvrent 23 994 à 25 962 tokens d’entrée, 2 242 à 2 415 tokens de sortie et 22 à 115 tokens de raisonnement. Leur coût estimé dans le registre est de 0,039511 à 0,041055 €. Les six essais EDIT-12 consistent en un assemblage local de requête. [Trois Journaux manuels](EXEMPLES-JOURNAL.md)

| Décembre | Borne EDIT-11 avec sélection de cartes IA | Borne EDIT-12 | Plafond de tokens d’entrée estimé EDIT-12 |
|---|---:|---:|---:|
| 1 | 0,103672 € | 0,102080 € | 62 800 |
| 2 | 0,104205 € | 0,102731 € | 63 391 |
| 3 | 0,103469 € | 0,101877 € | 62 615 |
| 4 | 0,103487 € | 0,101895 € | 62 631 |
| 5 | 0,103730 € | 0,102276 € | 62 978 |
| 6 | 0,103477 € | 0,102023 € | 62 748 |

La borne utilise les octets UTF-8 de la requête complète et une réserve de 4 096 pour donner un plafond prudent de tokens. Le maximum de sortie de 6 000 inclut le raisonnement. Terra est facturé au tarif API standard annoncé de 1 USD par million de tokens d’entrée et 5 USD par million de sortie dans cette tranche. Le calcul du dépôt utilise les hypothèses prudentes de 1,10 € et 5,50 € par million. Le mode explicite ne marque aucun point de rupture de cache. La marge de sécurité minimale observée atteint 0,003142 €. Le coût réel EDIT-12 et le gain éditorial restent à mesurer lors d’une génération autorisée. [Documentation Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) · [Cache](https://developers.openai.com/api/docs/guides/prompt-caching)

Le 6 décembre, avant sérialisation finale, le briefing utile représente 22 472 octets, la ligne éditoriale 10 286, le skill documentaire 3 922, les instructions 13 261 et le schéma 5 635. EDIT-12 omet les facteurs de score déjà reflétés par le classement. Sur les six jours, le dossier enrichi complet dépasse le plafond lorsqu’il inclut la proposition de cartes IA. Le chemin retient alors la sélection de cartes déterministe. Si nécessaire, il réduit ensuite les extraits agronomiques puis revient à EDIT-11. Cette comparaison inclut donc une différence de sélection de cartes. La demande exacte conservée pour la preuve ajoute environ 60 ko par édition EDIT-12 dans les diagnostics privés, hors overhead JSON et compression.

## CORPUS-01 LIGHT

La synthèse reprend les mécanismes de pousse, d’accès et de conservation des fourrages, le répit thermique en élevage, la distinction plein champ et abri, les stades des fruitiers, et les contrastes locaux de sols et de relief. Les règles de rédaction ajoutent un fil de preuve du phénomène à l’état du vivant, la lecture des fenêtres glissantes et la distinction entre cycle et échéance. Les exemples historiques détaillés, les inventaires de paysages et les rappels déjà couverts par les cinq fichiers ont été condensés. Les sources retenues servent à relire les mécanismes. Le dossier quotidien reste seul à établir les faits du jour.

Les six rejeux incluent l’élevage, les prairies et les cultures spécialisées. Des tests de la requête activent également la vigne et les fruitiers quand l’Almanach apporte une entrée pertinente. La requête sérialisée mesure 58 519 à 59 295 octets. Les six sélections déterministes passent le contrôle des références et de l’admission, avec cinq à six cartes. Leur carte principale privilégie un cumul de pluie en réanalyse les 1ᵉʳ et 2 décembre, puis une prévision de jours de gel. Une carte principale déterministe peut éclairer un autre sujet que la une. Aucun alignement texte-carte lié à une nouvelle génération n’a été testé.

## Bénéfices et limites

Le gain constaté est la présence de questions agricoles, territoriales et saisonnières réutilisables. Les trois maquettes illustrent le ressuyage à l’Ouest, la sensibilité au gel selon le stade des céréales et l’intérêt des pluies pour le suivi des systèmes allaitants. Les preuves existantes permettent de situer les questions. Pour établir une situation agricole locale, il manque encore le stade des cultures, l’état hydrique des parcelles, la conduite effective des troupeaux et des comparaisons météo sur support commun. Le corpus réutilise notamment AGRO-05 à AGRO-09, l’Almanach, le RPG et Agreste. Il ne contient aucun nouveau seuil opérationnel.

Les erreurs `PRODUCTION_REFERENCE` et `AGRONOMIC_QUESTION_SCOPE` restent bloquantes dans leurs périmètres respectifs. Le skill privilégie l’explication générale et rappelle que les références de production viennent des contributions admises, que l’Almanach indique un contexte théorique et que les faits locaux AGRO-09 restent dans la sortie autorisée. [Analyse des rejets archivés](../EDIT-11/AUDIT-EDITORIAL.md)

## Rejouer et activer

Pour le rejeu hors ligne, placer les réponses JSON des RPC `snapshot_read`, `edition_context` et `recent` en fichiers `<action>-AAAA-MM-JJ.json` sous `work/edit12`. Les données restent privées. Le script contrôle les snapshots et rapporte les volumes, la sélection et les estimations. Il ne contacte aucun service.

```bash
NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx scripts/edit12_replay.ts work/edit12
```

Le manifeste `climacta-editorial-1.1.0` porte `enabled: true`, pour la production quotidienne du 7 décembre après fusion manuelle. L’admission dépend du snapshot et des contrôles nocturnes actuels, de la clé OpenAI et de la disponibilité de la mémoire EDIT-11. En cas de retour arrière, publier `enabled: false` sur `main` avant la prochaine exécution. Le moteur reprendra EDIT-11. Le registre conserve les mêmes verrouillages et mécanismes de secours. Confirmer l’admission du snapshot et la présence du skill en prévol. Contrôler après génération l’angle, les sources et cartes, les éventuels rejets, le reçu et la continuité avec l’édition précédente. Le reçu GitHub de génération expose la version du prompt, le mode, la validation, le coût calculé d’après l’usage et le mode de sélection cartographique. Les titres des sections figurent dans `editorial_skill` de la requête privée du diagnostic `provider_request`. Vérifier la disponibilité du Journal et de ses cartes via le rapport d’administration existant. La publication certifiée relève toujours du contrôle indépendant.
