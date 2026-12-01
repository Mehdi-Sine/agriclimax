# Cartographie des transferts

Familles à agréger dans les journaux, sans rang par egress actuel. Le seul tri établi aujourd’hui porte sur le stock d’objets. Les pics historiques d’`edition-maps` proviennent d’une autre fenêtre. [Audit OPTI-01](../OPTI-01/AUDIT.md) · [Inventaire](INVENTAIRE.md)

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
