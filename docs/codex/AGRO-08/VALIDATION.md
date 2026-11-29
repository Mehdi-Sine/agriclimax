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
