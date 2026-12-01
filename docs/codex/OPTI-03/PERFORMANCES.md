# Mesures et recette

| Mesure | Avant | Après | Périmètre |
|---|---:|---:|---|
| Stock Storage observé | 859 744 584 o | 859 744 584 o | Métadonnées vérifiées, aucune écriture de recette |
| PostgreSQL observé | 207 050 419 o | 207 050 419 o | Même inventaire |
| Rotation de quatre éditions, 13 passages, bundles seuls | 12 258 675 o | 942 975 o | Fixture de 713 PRA, 92,31 % de baisse |
| Même rotation, manifestes inclus | 12 295 439 o | 979 739 o | 92,03 % de baisse |
| Premier passage, quatre bundles et manifestes | 945 803 o | 945 803 o | Cache vide et parcours historique sans index |
| Catalogue Cartes avec index complet | 1 bundle | 0 bundle | Réponse du catalogue identique au test de route, index léger réutilisé |
| Backfill du 27 novembre | Sans index | +125 901 o projetés | Simulation sur archive réelle, contenu non téléversé |
| Egress de production sur 24 h | 901 009 038 o déclarés | À mesurer | Avant déploiement |

La référence de la rotation correspond à l'éviction du cache décodé de trois entrées à chaque accès. Le test compte les octets issus du même jeu de réponses Storage et compare les données servies. Le premier passage reste nécessaire pour un détail historique sans cache. La baisse sur une instance chaude dépend de la distribution des tailles, du nombre d'éditions et de la durée de vie de l'instance. [Test reproductible](../../../apps/web/features/edition-maps/publication.test.ts)

La vérification ciblée a couvert la publication immuable, la reprise après interruption, les éditions historiques, la sélection des cartes, le catalogue, les vignettes WebP et l'isolement des previews. Les contrôles de couverture gardent les 713 identités et les états de valeur ou de support. Les 21 WebP des révisions en ligne ont aussi été contrôlés par SHA. Les audits CI du commit, la recette navigateur Production/Preview suivant déploiement et la restauration intégrale restent des portes de validation. [Vérifications](evidence/projections-verifiees.json)
