# Validation

La préparation du 29 novembre a relu les archives existantes à la limite précédant l’appel payant. Elle a produit un dossier `fallback_valid`, fondé sur 24 955 lignes historiques et un cycle prévisionnel attesté. Les deux faits agronomiques sont des faits de réanalyse et conservent leur période et leur support indépendamment de ce cycle.

La réponse simulée, avec une question conditionnelle, a été acceptée avec le statut `needs_editorial_review` et zéro erreur. La recette rejette les variantes qui affirment des dégâts ou un stade, relit le JSON d’archive passé au validateur et vérifie une version de référence sans sélection. Elle applique la sélection cartographique déterministe et relit l’index et les WebP d’un magasin isolé. Le navigateur vérifie la rubrique Filières, les liens exacts vers Analyse et l’absence de défilement horizontal à 1 440 et 390 px.

- [Capture ordinateur](evidence/ordinateur.png)
- [Capture mobile](evidence/mobile.png)
- [Mesures et empreintes de la recette](evidence/recette.json)
- [Contrôles GitHub et Preview Vercel](https://github.com/Mehdi-Sine/agriclimax/pull/123/checks)

Les tests ciblés couvrent le fait absent, la réutilisation ou la construction stable, les écarts de PRA, indicateur, valeur, date, cycle et support, l’octet UTF-8, l’association non admise, la sélection vide et la panne de l’évaluateur. Les tests historiques restent nécessaires pour les archives et le comportement par défaut.

## Reproduction isolée

```sh
AGRICLIMAX_EDITION_DATE=2026-11-29 AGRICLIMAX_AGRO09_ENABLED=true \
  AGRICLIMAX_EDITORIAL_OUTPUT=work/agro09/final-offline pnpm editorial:nightly prepare-offline
NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx \
  scripts/agro09_recipe.ts work/agro09/final-offline
```

Démarrer le web local avec `AGRICLIMAX_AI_PREVIEW_ARCHIVE_DIR` pointant sur le chemin absolu de `work/agro09/final-offline`. Lancer `node tests/e2e/agro09.mjs` avec `AGRO09_BROWSER_ORIGIN` et `AGRO09_RECIPE_EDITION_ID` correspondant au reçu. `AGRO09_CHROMIUM` permet de cibler un binaire Chromium installé.

Les cas budgétaires vérifient la conservation des cartes déterministes avec Terra, la possibilité d’inclure le dossier cartographique avec Luna et le secours sans appel lorsque le plafond est trop bas. Les écritures de recette sont locales. La première réponse OpenAI réelle et son coût doivent être observés séparément.
