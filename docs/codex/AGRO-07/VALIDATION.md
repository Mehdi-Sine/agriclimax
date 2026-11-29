# Recette et niveaux de validation

## Rejeu réel

`python scripts/agro07_replay.py` relit quatre éditions et neuf couples PRA–échéance publiés. Le [reçu](evidence/rejeu.json) conserve URL, taille, empreintes, sources, fenêtres et renseignements de couverture. Il présente des extraits des éditions. Le script conserve plus de faits dans son dossier de travail.

| Édition | Fin de réanalyse | Prévision archivée | Gel en Auvergne-Rhône-Alpes | Maximum de la séquence sèche historique sur PRA évaluable |
| --- | --- | --- | --- | --- |
| 25 novembre 2026 | 18 nov. | 25 nov. au 1ᵉʳ déc. | 112/112 PRA | 5 j |
| 26 novembre | 19 nov. | 26 nov. au 2 déc. | 110/112 PRA | 5 j |
| 27 novembre | 20 nov. | 26 nov. au 2 déc. | 110/112 PRA | 4 j |
| 28 novembre | 21 nov. | 28 nov. au 4 déc. | 112/112 PRA | 3 j |

Les numérateurs correspondent aux PRA évaluables qui franchissent Tmin < 0 °C dans la fenêtre prévisionnelle. Les quatre maxima de séquence sèche concernent quatre fenêtres glissantes antérieures avec 645 PRA évaluables sur 713. Une baisse de ces maxima n’établit pas une évolution du stress hydrique. Dans l’édition du 28 novembre, 282 PRA évaluables atteignent sept jours humides du 15 au 21 novembre, dont Dombes et Vallée de la Saône dans l’Ain. Les éditions du 26 et du 27 reproduisent la même fenêtre prévisionnelle.

Pour la seule journée du 28 novembre UTC, le cycle sélectionné du 27 à 18 h prévoit −0,6 °C en Beauce, −3,5 °C en Charollais et +1,4 °C aux Côtes du Bordelais. Les contrastes à même échéance opposent +1,4 °C dans le Littoral niçois à −14,2 °C dans les Alpes niçoises, et +2,2 °C dans le Littoral corse à −8,9 °C dans la Montagne corse. La Maurienne atteint −17,8 °C et Crozon +8,7 °C. Les minima échantillonnés par PRA restent sensibles au relief et à la représentation des terres et cellules côtières.

La présence des céréales d’hiver, du colza, des légumes et des récoltes tardives en novembre demande une vérification de campagne. L’humidité passée donne un contexte d’intervention. Pour le colza, semis et biomasse manquent. Pour les légumes, l’espèce et la protection sont inconnues. Pour les pérennes, la dormance et les besoins de froid ne se déduisent pas des Tmin. Les prairies exigent des données de portance et de conduite. Pour la betterave et le maïs grain, vérifier l’état des chantiers et leur localisation avant de contextualiser des récoltes encore possibles.

## Contrôles

- Les tests logiciels couvrent la résolution calendaire, les bornes, l’hiver à cheval sur deux années, les entrées invalides et l’abstention. Ils vérifient les identifiants, les sources, les recettes et les cartes RPG référencées.
- Le rejeu conserve les chiffres des archives de prévision et de réanalyse. Il contrôle date, nature, variable et support des extraits. L’interface ne calcule aucun nouveau modèle phénologique à valider numériquement.
- Les observations anciennes et les calendriers contradictoires restent des cas d’admissibilité à traiter avec des jeux de données indépendants. Cette recette ne constitue pas une validation au champ. Aucun niveau 2 ou 3 n’est produit.
- La recette Chromium couvre les dimensions 1440 × 1050 et 390 × 844. [Parcours et captures](UX.md)

## Contrôles d’intégration locaux

La suite web a compté 862 tests réussis et 16 ignorés. Les trois tests saisonniers repassent après les ajustements de navigation. Le build de production, la vérification TypeScript intégrée, la garde du bundle navigateur, la garde des secrets et le contrôle de l’inventaire des migrations ont réussi. Les deux captures proviennent de Chromium après la vérification responsive. Les résultats complets de Quality et Security audits figurent dans les contrôles de la PR.

## Recette AGRO-07B

- Les tests de saisonnalité couvrent les repères superposés, les seuils de mois, l’abstention, les références aux cartes existantes et les supports des séries. La recette locale de l’interface vérifie les dates du blé par site et la série de bassin de la vigne. [Captures](UX.md)
- Le script régénère le CSV et le résumé à partir de fichiers à empreintes contrôlées. Les comparaisons sont descriptives et l’[arbitrage agronomique](REVUE-AGRONOMIQUE.md) reste ouvert.
- La PR #121 est l’unique support de revue. Vérifier ses contrôles Quality, Security audits et Vercel au commit de l’itération. La Preview Vercel est protégée par authentification.

## Recette AGRO-07C

- Le générateur a relu les cinq fichiers à empreintes identiques, retrouvé 365 relevés et 19 valeurs de bassin, et reproduit le résumé historique. La paire de Bergheim et la ligne de Versailles restent exclues des résumés.
- Build de production et 863 tests web réussis, 16 ignorés. La recette Chromium locale couvre clavier, navigation et rechargement, mois courant, douze colonnes, domaine, historiques hors calendrier, lien météo et lien RPG avec conservation de la PRA, abstention et absence de débordement. Une seconde instance avec `VERCEL_ENV=production` vérifie l’absence d’affichage des candidats sans admission. [Captures](UX.md#recette-agro-07c)
- Le panneau est alimenté par des fichiers versionnés. Les consultations des cartes et des sources empruntent les parcours existants. La recette n’a observé aucune requête externe du navigateur. Le panneau ne déclenche ni appel OpenAI, ni écriture distante, ni lecture Supabase supplémentaire.
- Les résultats Quality, Security audits et Vercel du commit livré sont à consulter sur la PR #121. L’URL de Preview redirige vers l’authentification Vercel en accès anonyme.

## Recette de l’admission du 29 novembre 2026

- Le build de production est servi localement avec `VERCEL_ENV=production`. Chromium vérifie les trois frises, les six historiques, les cinq associations et leurs liens météo, le lien RPG avec la PRA, les domaines, le mois courant, le cas indisponible et l’absence des contenus différés ou expérimentaux. Dimensions 1440 × 1050 et 390 × 844, sans débordement ni requête externe du navigateur. [Captures finales](UX.md#recette-de-ladmission)
- Les 16 tests ignorés dans la suite standard sont conditionnés par la disponibilité d’archives, de fichiers de preuve ou par des modes de recette réelle. Huit portent sur la prévision, la couverture et la cartographie, deux sur le blé, deux sur la qualité climat, deux sur le Journal, un sur DATA-01 et un sur les archives multiproductions. La revue de leurs conditions et assertions confirme qu’aucun ne teste le panneau saisonnier ou son admission. Les tests du référentiel saisonnier s’exécutent tous, complétés par la recette de production ci-dessus.
- Le corpus et le résumé statique sont identiques à `dec5692` et conservent les exclusions documentées. Le contrat `seasonality-1.2.0` est inchangé. [Décision du propriétaire](DECISION-PROPRIETAIRE.md)
