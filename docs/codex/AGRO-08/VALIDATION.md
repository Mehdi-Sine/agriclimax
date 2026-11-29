# Recette scientifique et logicielle

| Jeu | Résultat |
| --- | --- |
| Années 2026, 2027, 2028, 2030 | 1 461 dates civiles parcourues. Décembre–mars et 29 février, assertion de reproductibilité jour par jour et garde réseau. |
| Cas d’abstention | Signal absent, météo manquante, support partiel, mauvais seuil, PRA incohérente, millésime et domaine incompatibles, cycle absent, contexte documentaire indisponible, estimations candidates. |
| Réel, éditions du 25 au 29 novembre | Fenêtres UTC de sept jours sur la réanalyse, 713 PRA × 2 productions. Par édition, 1 250 conditionnelles, 136 météo insuffisante, 40 présence insuffisante, 0 sans signal. Abstention au rapprochement 12,34 %. |
| Stade et impact | 100 % des cas du rejeu restent sans stade contemporain ni constat d’impact. |
| Autres saisons | Les appels historiques d’avril et de juillet ont renvoyé HTTP 400. Couverture calendaire, gel, chaleur et séquence sèche testés par cas synthétiques, avec priorité à une recette réelle printemps et été. |

`pnpm test` a passé 868 tests et en a ignoré 16 selon les conditions du dépôt. Contrôles locaux supplémentaires exécutés avec `pnpm lint`, `pnpm typecheck`, `pnpm build`, `python scripts/check_contracts.py`, `python scripts/quality/security.py` et `python scripts/quality/check_automation.py`.

Reproduction depuis la racine du dépôt après installation des dépendances.

```sh
apps/web/node_modules/.bin/tsx scripts/agro08_inventory.ts --check
apps/web/node_modules/.bin/tsx scripts/agro08_replay.ts work/agro08
python scripts/agro08_validate.py work/agro08/rejeu.json
```

Le rejeu effectue des GET sur les routes publiques existantes. Les tests du moteur prennent des entrées en mémoire et vérifient l’absence d’appel réseau. L’historique de revue agronomique reste distinct de la validation terrain. [Reçu](evidence/rejeu.json) · [Tests](../../../apps/web/features/agronomic-situations/model.test.ts)

## Qualification AGRO-08B

| Édition | Fenêtre UTC | Séquence de 7 jours, PRA | Maximum consécutif dans la vallée de la Saône |
| --- | --- | ---: | ---: |
| 25 nov. | 12–18 nov. | 74 | 5 j |
| 26 nov. | 13–19 nov. | 74 | 6 j |
| 27 nov. | 14–20 nov. | 299 | 7 j |
| 28 nov. | 15–21 nov. | 282 | 7 j |
| 29 nov. | 16–22 nov. | 284 | 7 j |

Les fenêtres consécutives partagent six jours. La requête lit les 713 PRA, y compris les valeurs nulles et les portions observées. `wet_sequence1` calcule la plus longue suite de jours à pluie ≥ 1 mm. Le rapprochement demande ensuite un résultat strictement positif, un support PRA qualifié et une surface RPG documentée positive. Les histogrammes et empreintes des valeurs diffèrent. Les empreintes des décisions par PRA restent identiques. Le contrôle reconstruit la séquence de la vallée de la Saône à partir des jours individuels et calcule chaque inventaire deux fois. Le cache météo existant inclut notamment l’indicateur, le seuil, les dates et l’identité source dans sa clé.

Dans chaque fenêtre, 645 PRA ont un support natif complet et un résultat positif de 1 à 7 jours. Les 67 portions observées et la PRA indisponible produisent 136 abstentions pour les deux cultures. Parmi les 645 PRA avec signal, 17 déclarations blé et 23 déclarations orge sont nulles, soit 40 exclusions RPG connues. Les 628 rapprochements blé et 622 rapprochements orge restent valides. AGRO-08 avait compté les 40 exclusions parmi les abstentions.

| Contraste réel | Signal qualifié par PRA | Rapprochements conditionnels | Support incomplet ou absent |
| --- | --- | --- | --- |
| 2 oct., séquence humide | 579 zéros, 66 positifs | 56 blé, 58 orge | 68 PRA |
| 15–21 nov., séquence sèche | 282 zéros, 363 positifs, maximum 3 j | 333 colza | 68 PRA |
| 21 nov., gel | 592 zéros, 53 positifs | 46 blé, 48 orge, 34 vigne | 68 PRA |

Le gel d’automne teste la qualification météo. Il ne documente pas la présence d’organes verts sensibles. Le colza est testé sur un épisode sec, avec une implantation contemporaine à établir. Les cas de chaleur au remplissage et de gel en période de débourrement restent synthétiques. Les tests ciblés passent par le calcul météo pour tester l’égalité et les deux côtés des seuils, puis couvrent l’absence RPG connue, les données manquantes, le domaine, la couverture et les dates. Les tests d’archives préexistants ignorés exigent des fixtures privées ou des modes de rejeu externes. Les tests AGRO-08B et le rejeu public s’exécutent indépendamment.

```sh
apps/web/node_modules/.bin/tsx scripts/agro08_replay.ts work/agro08b
python scripts/agro08_validate.py work/agro08b/qualification.json
```

[Reçu AGRO-08B](evidence/qualification.json) · [Archive de la première recette](evidence/rejeu.json)
