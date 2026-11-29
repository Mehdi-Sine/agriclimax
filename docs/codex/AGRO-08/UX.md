# Analyse · publication descriptive

Dans Analyse, choisir un indicateur associé à une règle admise et une fenêtre compatible. Ouvrir **Situations agroclimatiques conditionnelles**, choisir la production, puis une région et une PRA. La fiche présente la nature et la couverture météo, la déclaration RPG, l’association, les vérifications et sa référence. Le bouton de localisation ouvre la PRA sur la carte météo existante.

Le jeu RPG est chargé à l’ouverture, pour la production sélectionnée. Le panneau exploite les filtres d’aléa et de période déjà présents dans Analyse. La sélection géographique utilise les contours existants et les résultats restent à la maille PRA.

L’admission AGRO-08B ouvre le parcours en production après recette dans la Preview Vercel. [Script navigateur](../../../tests/e2e/agro08.mjs)

Recette locale sur Chromium à 1 440 et 390 px. Le rejeu injecte la réponse météo publique du 28 novembre et utilise la route agricole locale. Le scénario vérifie le chargement à la demande, le passage blé–orge, le choix de région et la localisation de la Vallée de la Saône. [Ordinateur](evidence/browser/analyse-1440.png) · [Mobile](evidence/browser/analyse-390.png)
