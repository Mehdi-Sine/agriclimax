# AGRO-07 · Saisonnalité des productions

Base de travail `aa1264c`, fusion d’OPTI-01B. Analyse propose une entrée « Saisons des productions » avec repères mensuels, accès aux cartes existantes et niveau de connaissance explicite. Les périodes larges servent à orienter une vérification. Elles varient selon la région, la campagne, la variété et la conduite.

| Bilan | Résultat |
| --- | --- |
| Inventaire | 30 entrées étudiées, dont 25 avec au moins une référence dans le corpus |
| Restitution descriptive A | 5 entrées : blé tendre, colza d’hiver, vigne, prairie permanente et prairie temporaire |
| Fenêtres de sensibilité | 2 liens descriptifs qualifiés sur 5 associations étudiées. Aucun seuil biologique activé |
| Données | 4 éditions archivées et 9 extraits de prévision à la maille PRA, RPG 2025 déjà intégré |
| Rejeu | Rétrospectives ERA5-Land arrêtées du 18 au 21 novembre. Prévision du 28 novembre contrastée entre littoraux et montagnes, voir [Validation](VALIDATION.md) |
| Limites | Stades, dommages, localisation intra-PRA et portée sur un système individuel indisponibles |
| Coûts | Voir [Coûts](COUTS.md) pour les mesures et les hypothèses |
| Éditorial | [Trois exemples structurés et proposition d’article](JOURNAL.md) |
| Verdict | NO-GO pour la fusion tant que la revue scientifique des repères et les vérifications de la PR restent ouvertes |
| AGRO-08 | Prioriser des observations datées et les règles de transférabilité, voir [Roadmap](ROADMAP.md) |

L’[inventaire](INVENTAIRE.md), les [références](REFERENCES.md), le [contrat de connaissance](PHENOLOGIE.md), la [matrice](SENSIBILITE.md), la [territorialisation](TERRITORIALISATION.md) et la [recette UX](UX.md) détaillent le périmètre.

## AGRO-07B · Bilan de consolidation

| Indicateur | AGRO-07 | AGRO-07B |
| --- | ---: | ---: |
| Productions recensées / avec au moins une référence | 30 / 25 | 30 / 25 |
| Calendriers accessibles | 5 | 10, dont deux repères de site |
| Associations de sensibilité documentées / liens descriptifs proposés | 5 / 2 | 12 / 6 |
| Observations acquises / statistiques régionales publiées | 0 / 0 | 365 / 19 |
| Campagnes et zones d’observation | — | 1997–2021 selon culture et site, 2002–2006 pour le corpus de vendanges. Deux sites de grandes cultures, deux sites viticoles (2000–2004) et quatre bassins composites. |
| Pilotes étudiés sur les entrées disponibles / effectivement validables | — | 3 / 0 |
| Coûts | 0 appel OpenAI, 0 lecture Supabase supplémentaire | 0 appel OpenAI, 0 lecture Supabase supplémentaire. Cinq téléchargements agricoles, environ 0,81 Mo d’origine et 0,16 Mo pour le CSV et le résumé statique. |

Analyse présente les calendriers habituels, les séries datées et les statistiques de bassin dans des sections distinctes. L’estimation expérimentale est affichée comme indisponible. Les liens aux cartes existantes gardent l’agrégation du RPG. L’inventaire des données, le corpus et les comparaisons sont consultables dans [Sources de données](SOURCES-DONNEES.md), [Acquisitions](ACQUISITIONS.md), [Observations](OBSERVATIONS.md) et [Comparaisons](COMPARAISONS.md). Les arbitrages portent sur les périodes et leur transférabilité, les incohérences du fichier Versailles, les stades de référence et les biais de collecte. [Grille de revue humaine](REVUE-AGRONOMIQUE.md)

| Décision | Verdict |
| --- | --- |
| Technique | GO local sous réserve des contrôles de l’itération dans la PR. [Recette](VALIDATION.md) |
| Fonctionnalités descriptives | GO pour la recette et la revue sur les domaines indiqués. Publication soumise à la validation des repères et du support par un agronome. |
| Modèles phénologiques | NO-GO. Entrées appariées insuffisantes, validation indépendante et erreurs à établir. |
| Exploitation éditoriale | NO-GO pour la mise en service. Le [démonstrateur AGRO-08](DEMONSTRATEUR-AGRO-08.md) prépare une rubrique contextualisée et l’arbitrage humain sur les règles d’abstention. |

La PR #121 porte les bilans successifs et la décision finale ci-dessous.

## AGRO-07C · Périmètre admis le 29 novembre 2026

Trois frises sont admises. Betterave sucrière, arrachage de septembre à décembre dans le domaine des enquêtes ITB. Pomme de terre de conservation, arrachage de septembre à octobre au niveau filière. Vigne d’Occitanie, taille et entretien de décembre à mars, floraison indicative en mai–juin et vendanges d’août à octobre.

Six productions ont un historique admis séparément. Blé tendre, colza, orge semée à l’automne, maïs de débouché inconnu, tournesol et vigne. Les 365 observations et 19 statistiques annuelles restent au corpus. Les cinq associations admises sont l’engorgement et le gel pour les céréales, la chaleur au remplissage pour le blé, le contexte sec après semis pour le colza et le gel sur organes verts de la vigne.

Le propriétaire a admis ces trois listes le 29 novembre 2026. [Décision](DECISION-PROPRIETAIRE.md) Les trois pilotes restent en B et les fenêtres de prairie passent en C. [Tableau de validation](REVUE-AGRONOMIQUE.md) · [Contrat AGRO-08](PHENOLOGIE.md#contrat-agro-08--seasonality-120) · [Recette](VALIDATION.md)
