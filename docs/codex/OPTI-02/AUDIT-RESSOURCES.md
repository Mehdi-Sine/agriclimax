# Mesures des ressources

Relevé SQL le 1er décembre 2026 sur le projet `agriclimax-dev`, avec vérification en parallèle de la surface publique Vercel. Les volumes sont exprimés en octets dans le relevé exploitable. [Données](evidence/production-metadata.json)

| Poste | Mesure |
|---|---:|
| Base PostgreSQL | 207 050 419 o |
| Index des relations recensées | 50 085 888 o |
| TOAST total, index TOAST compris | 48 029 696 o |
| Lignes mortes estimées par PostgreSQL | 424 |
| Bucket privé | 859 744 584 o |
| Objets dont taille connue | 1 526 sur 1 526 |
| Projections Journal, toutes révisions | 26 objets, 1 095 557 o |

Les sous-totaux PostgreSQL sont inclus dans la taille du projet. Les plus grosses tables sont les climatologies quotidiennes (51,74 Mo) et les séries quotidiennes PRA (29,81 Mo). Les diagnostics éditoriaux occupent 8,91 Mo dont 8,34 Mo TOAST. Un relevé ponctuel ne mesure ni la croissance, ni la redondance d’index, ni le temps SQL cumulé. Comparer les signatures complètes des index et les plans des requêtes réellement coûteuses avant tout changement. Garder les séries, normales, référentiels, archives et preuves.

Le connecteur confirme un abonnement **Supabase Pro** pour l’organisation **Acta**. Cette organisation contient aussi **Agent Emplois**, inactif. Aucun événement de ce projet n’est retourné pour la fenêtre de 24 h analysée. Son egress, son stockage facturé et les autres postes du compte restent à confirmer. L’alerte Acta portait sur 13,44 Go cached et un seuil communiqué de 5,5 Go. Le fournisseur publie des enveloppes cached et uncached distinctes. [Audit historique](../OPTI-01/AUDIT.md) · [Egress Supabase](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

## Exports nécessaires

| Console | Périodes, filtres et champs |
|---|---|
| Supabase → organisation Acta → Usage | Cycle précédent, cycle courant et fenêtre quotidienne OPTI-02. Export horodaté par projet, par service et par jour. Cached, uncached, nombre de requêtes, taille DB, Storage, compute et éventuelles autres lignes facturables. Inclure Agent Emplois. |
| Supabase → Billing, abonnement et tickets | Plan et options facturées, facture, crédits, dates de cycle et renouvellement, restrictions ou levée confirmée, aperçu de downgrade et date d’effet. |
| Supabase → Logs Explorer | Fenêtre comparable, agrégats par famille, cache HIT/MISS, octets sortants, GET/HEAD, statuts, projet et service. Filtrer les paramètres et éléments d’authentification à l’export. |
| Vercel → Team → Usage et Project → Deployments | Plan, éligibilité Hobby, Function Storage, Deployment Storage, fast data transfer et origin transfer, invocations/CPU/mémoire, ventilation production et preview. |
| GitHub → Billing → Usage et Actions | Minutes facturées, stockage et transferts d’artifacts/caches, par dépôt et jour. Les tailles des artifacts encore listés mesurent un stock partiel. |

Aucun export de facturation courante ni compteurs de calcul Vercel/Supabase n’a été obtenu. Localiser la plus forte consommation à partir des exports avant d’étendre les optimisations.

## GitHub Actions observé

L’API du dépôt public retourne **4 124 artifacts non expirés pour 6 195 633 360 octets** à l’instant du relevé. Cette somme est le stock d’artifacts visibles de tout le dépôt, sans ventilation des téléchargements ni des caches. Les trois runs opérationnels du 1er décembre durent environ 3 min 26 s, 22 min 11 s et 22 min 52 s entre création et dernière mise à jour. Ces durées incluent l’attente et ne sont pas des minutes facturées. [Runs opérationnels](https://github.com/Mehdi-Sine/agriclimax/actions/workflows/operational-journal.yml)

## Index et croissance observée

PostgreSQL recense 238 index statistiques, dont 153 avec `idx_scan=0`. Aucun groupe de définitions strictement identiques n’a été détecté dans le schéma applicatif par la présélection des index valides, non primaires et non uniques. Le dernier reset de l’agrégat de base est daté du 2 octobre. Les périodes par index, les dépendances, les plans et les traces de requêtes restent nécessaires avant toute recommandation de retrait.

La taille des objets encore présents créés du 25 novembre au 1er décembre change d’ordre de grandeur les deux derniers jours. Les cohortes du 25 au 29 totalisent chacune 7,66 à 8,35 Mo. Le 30 compte **171,56 Mo**, le 1er **190,58 Mo** avant le relevé de midi. Il s’agit du stock attribué par date de création, avec une dernière journée partielle. Le delta net du bucket dépend aussi des remplacements et suppressions. [Cohortes et index](evidence/edge-and-growth.json)

Les journaux edge donnent 901,01 Mo de longueurs GET déclarées en 24 h, dominés par les bundles cartographiques. Les données de facturation sont nécessaires pour confirmer les montants mensuels et la réduction. [Classement](FLUX-EGRESS.md)
