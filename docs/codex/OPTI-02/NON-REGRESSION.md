# Recette fonctionnelle et scientifique

## Contrôle de production avant changement

| Date réelle | HTTP API | Révision | Mode | Index / WebP en stock | WebP prélevé, SHA vérifié |
|---|---:|---:|---|---|---|
| 27 novembre | 200 | 1 | live | 0 / 0 | voie historique, HTML partiellement reçu |
| 28 novembre | 200 | 1 | live | 1 / 2 | 40 920 o |
| 29 novembre | 200 | 1 | live | 1 / 2 | 42 066 o |
| 30 novembre | 200 | 2 | live | 1 / 6 | 35 616 o |
| 1er décembre | 200 | 2 | fallback | 1 / 5 | 43 640 o |

Les cinq réponses portent `consultable=true` et la date demandée. Les lectures HTML du 28 au 1er affichent des URLs portant le SHA et l’identifiant de l’édition. Le 27 reste accessible à l’API. Le téléchargement HTML du 27 a atteint son délai à 25 s après les en-têtes HTTP 200. [Comptes SQL](evidence/production-metadata.json)

Les cinq acquisitions sont présentes par date. Le 27, la prévision reste en `retryable_failure` après trois essais. Du 28 au 1er, 20/20 lignes sont en succès. ERA5 a nécessité deux essais les 27–30, un le 1er. Le watchdog est actif et les trois derniers passages sont réussis. À l’instant du relevé SQL, aucun bail d’acquisition, verrou advisory accordé sur cette base ou run éditorial en cours/réservé. Les 105 tokens appartiennent à des lignes terminales sans bail. Drapeaux SQL acquisition et IA actifs, publication certifiée et arrêt d’urgence inactifs. Les variables GitHub sont protégées par HTTP 403. Le comportement public établit l’usage du lecteur léger sur quatre dates. Les valeurs AGRO effectives côté Vercel restent à obtenir.

Les 15 WebP persistants des quatre éditions indexées ont ensuite été relus et leurs octets vérifiés contre les SHA des URLs.

## Recette locale

La suite web complète a réussi 880 tests, avec 16 cas ignorés par la configuration du dépôt. Le typecheck, le lint et le build de production ont réussi. La suite ciblée a réussi 243 tests sur 28 fichiers. Elle couvre notamment l’archivage, la validation éditoriale, la production nocturne et le rendu des cartes. Les tests de projection couvrent les conflits d’identité, la simulation, la réouverture des objets, la vérification des octets, le 304 et le partage des lectures concurrentes.

## Affichage public

Une navigation Chromium vers le Journal du 1er décembre à chacune des trois largeurs a obtenu HTTP 200, une requête WebP à SHA et aucun débordement horizontal, canvas ou chargement GeoJSON. Contexte neuf par largeur, cache CDN non contrôlé et trafic hors origine bloqué. Le certificat du proxy Cloud n’étant pas reconnu par Chromium, la vérification TLS a été désactivée dans ces contextes limités à l’origine publique, sans identifiant. Les lectures HTTP séparées utilisaient la validation TLS du client.

## Vues et critères restants

Sur 390 × 844, 768 × 1 024 et 1 440 × 900, vérifier accueil Journal, article et carrousel, navigation directe et retour, 713 PRA et filtres, observations, prévisions, réanalyses, indicateurs, bassins expérimentaux, AGRO-09, Almanach, Aide et export Analyse. Contrôler avertissements, chapeau, titres, révisions et liens d’une même édition. Attendre la fin du streaming sur la route datée, puis mesurer le retour sans navigation complète. Faire le rejeu avec le fournisseur simulé du dépôt et sources locales. Les lectures HTTP décrites ci-dessus et les tests automatisés ciblés constituent la recette effectuée. Les suites navigateur locales Demo/UX-01 et la restitution éditoriale simulée task35 sont passées. Sur le Journal public du 1er décembre à 768 px, le lien du carrousel a ouvert la carte attendue avec la date, la révision et l’identifiant de vignette correspondants. Le sélecteur proposait 713 PRA, la sélection `pra:01195` a affiché sa fiche et le lien de retour a restitué le même titre et la même révision. La génération opérationnelle avec fournisseur simulé est couverte par les tests du pipeline. Les parcours spécifiques à chaque filtre métier, la navigation Journal vers Cartes après activation du patch et le rejeu intégré acquisition → restitution restent à qualifier. [Protocole](PERFORMANCES.md)
