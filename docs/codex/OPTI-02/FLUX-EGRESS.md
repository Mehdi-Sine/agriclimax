# Cartographie des transferts

La cartographie couvre les trajets à agréger. Le classement edge observé sur 24 heures figure sous le tableau. Les pics historiques d’`edition-maps` proviennent d’une autre fenêtre. [Audit OPTI-01](../OPTI-01/AUDIT.md) · [Inventaire](INVENTAIRE.md)

| Famille ou trajet | Origine → consommateur | Facteur à mesurer |
|---|---|---|
| Météo-France WCS | Fournisseur → acquisition GitHub | Couvertures, cycles, retries |
| ERA5-Land | Copernicus → acquisition GitHub | Fenêtres, reprise et reprises après délai |
| Observations | Fournisseur → GitHub → Postgres | Lots, duplications d’écritures |
| Stations | Fournisseur → GitHub → Postgres | Pagination et fréquence |
| Actualités | Sources → dossier éditorial | Cache et appels quotidiens |
| Checkpoints | GitHub Artifacts → jobs | Copies entre essais, octets et durée |
| Séries PRA | Calcul GitHub → Postgres | Écritures par date, diagnostics |
| Prévisions natives | GitHub → Storage → génération | Octets des tranches et relectures du cycle |
| Liaisons et manifestes de cycles | Storage → calcul et web | Lecture par pin, misses |
| Masques | Storage → Cartes, Analyse et génération | Index, blobs, cache par clé |
| Géométries couvertes | Storage → restitution | SHA des géométries, variantes |
| Contours stables | Vercel → navigateur Cartes | Cache CDN, contour détaillé sur demande |
| Catalogue et pointeur courant | Storage → web et jobs | Fréquence, groupes de lectures |
| Temps et support | Storage → web et jobs | Archive météo/ERA5, ressource complète |
| Entrées éditoriales | Storage → génération et reprise | Dossier gelé exact, budget de backfill |
| Registre et archives éditoriales | Postgres → Vercel | RPC et archive pour passage non indexé |
| Bundles et manifestes cartographiques | Storage → Cartes et secours Journal | Lectures complètes et previews |
| Index légers `journal/v1` | Storage → Vercel | Lectures par instance, absence et retries |
| WebP du Journal | Storage → fonction/CDN → navigateur | GET origine, 304, duplication concurrente |
| Indicateurs et exports Analyse | Postgres + Storage → fonctions → client | Requêtes par période et filtre |
| Recette Vercel et Codex | Preview et CI → fixtures ou production | Origine réellement lue par preview/test |

Les valeurs journalières et les géométries publiques stables ont des chemins distincts. Les masques content-addressés sont déjà mis en cache et coalescés par chemin. Les chevauchements entre racine et copies natives exigent une preuve de dépendance et de provenance. Éviter les essais Preview branchés à la production pour les combinaisons répétitives de filtres.

Le changement d’exécution OPTI-02 mutualise les GET WebP concurrents pour la même révision, carte et SHA. Le test isole deux appels simultanés et mesure une lecture. Les preuves et la voie historique continuent à utiliser leurs mécanismes existants. La réduction mensuelle effective et le classement des vingt principaux consommateurs restent à mesurer.

## Classement observé sur 24 heures

Du 30 novembre au 1er décembre à 11 h 50 (Paris), les journaux edge Climacta couvrent 2 818 événements, 1 193 GET et 846 GET 200/206. Ces derniers déclarent 901 009 038 o, dont 866 959 564 o marqués HIT et 34 049 474 o avec un autre classement ou sans HIT. Ces compteurs portent sur les en-têtes HTTP et une fenêtre projet, avec 536 RPC POST hors total GET. Le classement HIT est un signal de cache. La facturation cached et uncached dépend de l’export Usage. Aucun HTTP 402 ou 503 n’apparaît dans cette fenêtre. [Données](evidence/edge-and-growth.json) · [Requête](evidence/edge-aggregation.sql)

| Rang | Famille | GET 200/206 | Octets déclarés |
|---:|---|---:|---:|
| 1 | Bundles edition-maps | 230 | 838 916 979 |
| 2 | ERA5 | 127 | 30 141 561 |
| 3 | Entrées éditoriales | 12 | 12 899 719 |
| 4 | Météo | 15 | 8 401 775 |
| 5 | Index Journal | 106 | 5 230 708 |
| 6 | WebP Journal | 63 | 2 537 768 |
| 7 | Supports de couverture | 10 | 2 071 264 |
| 8 | Candidats | 8 | 304 805 |
| 9 | catalogue.json | 10 | 287 579 |
| 10 | Manifestes edition-maps | 243 | 171 315 |
| 11 | Catalogues d’archives | 4 | 19 571 |
| 12 | Masques des prévisions natives | 3 | 12 489 |
| 13 | current.json | 5 | 10 613 |
| 14 | Autres opérations Storage | 6 | 1 856 |
| 15 | Liaisons des prévisions natives | 4 | 1 036 |
| 16 | RPC PostgREST | 0 | Indisponible pour les POST |

Les bundles représentent 93,1 % des octets GET observés. Les 230 lectures portent sur 19 chemins et jusqu’à 14 lectures pour un même chemin. Une trace de corrélation Vercel et Actions est requise pour attribuer les lectures au Journal historique, aux Cartes, aux previews ou au producteur. Prioriser les éditions historiques effectivement consultées à partir de cette attribution. Au rang suivant, 301 réponses 400/404 touchent 26 chemins d’index, avec jusqu’à 17 réponses pour le même chemin. OPTI-02 réutilise une absence confirmée au plus 15 secondes par instance. Les erreurs restent immédiatement réessayables. Seize familles apparaissent dans cette fenêtre edge. Le tableau des trajets ci-dessus couvre les sources, Actions et Vercel en attente de leurs compteurs.
