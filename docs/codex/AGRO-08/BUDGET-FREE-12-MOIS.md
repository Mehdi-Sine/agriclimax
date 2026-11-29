# Projection sur douze mois

Les offres consultées le 29 novembre 2026 indiquent pour Supabase Free 500 Mo de base, 1 Go de stockage, 5 Go/mois d’egress et 5 Go/mois d’egress cached. Vercel Hobby pour usage personnel non commercial indique notamment 100 Go de transfert rapide, 10 Go de transfert origin et un million d’invocations. GitHub Actions applique la gratuité des runners standard aux dépôts publics et des enveloppes distinctes de stockage. Les quotas et mesures du compte peuvent évoluer. [Supabase](https://supabase.com/pricing) · [Vercel](https://vercel.com/docs/plans/hobby) · [GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

| Poste | Référence connue | Objectif | Projection et marge |
| --- | ---: | ---: | --- |
| PostgreSQL | 203,64 Mo mesurés le 29 novembre | < 400 Mo | Marge initiale 196,36 Mo. Pour rester sous la cible, croissance moyenne < 16,36 Mo/mois. Flux annuel réel à mesurer. |
| Storage | 825,09 Mo mesurés le 29 novembre | < 750 Mo | Déficit initial 75,09 Mo. À 131 Ko par jour, la seule projection légère ajoute 47,82 Mo/an, soit 872,91 Mo avant croissance des autres archives. Il resterait 127,09 Mo au plafond Free. |
| Egress cached | Alerte historique 13,44 Go | < 3 Go/mois | Mesurer le cumul après OPTI-01B sur une période complète et au niveau de l’organisation. |
| Egress uncached | 20,47 Mo de réponses Storage MISS sur une journée mesurée avant optimisation | < 3 Go/mois | Un agrégat mensuel facturé reste nécessaire. |
| Patrimoine logique GitHub | 45 773 o | < 10 Mo | Marge > 9,95 Mo. Le référentiel candidat ajoute 2,5 Ko versionnés. |
| GitHub Actions | Dépôt public, runners standard | < 75 % des enveloppes applicables | Aucun job quotidien AGRO-08. Mesurer séparément les autres activités et les artefacts. |
| Vercel | Quotas de compte à relever | < 75 % de chaque quota applicable | Requêtes agricoles marginales modélisées ci-dessous. Collecter invocations, transferts, CPU et mémoire au niveau du compte. |

Le relevé du 29 novembre compte 1 458 objets Storage totalisant 825 090 239 octets, dont 6 objets de projection du Journal pour 258 256 octets. PostgreSQL totalise 203 642 547 octets. Le relevé en lecture seule agrège les métadonnées des objets du projet et les tailles PostgreSQL. Les métriques de facturation de l’organisation restent à rapprocher.

Scénarios sur 30 jours, une visite/jour/personne. Simulation à froid avec un jeu RPG de 41 Ko gzip par visite. La colonne Journal illustre une projection de 131 Ko par visite. Les deux colonnes excluent les cartes, les autres projets et les réutilisations par cache.

| Lecteurs par jour | Jeux RPG/mois | Analyse supplémentaire | Projection Journal par mois |
| ---: | ---: | ---: | ---: |
| 1 | 30 | 1,23 Mo | 3,93 Mo |
| 10 | 300 | 12,30 Mo | 39,30 Mo |
| 100 | 3 000 | 123 Mo | 393 Mo |
| 1 000 | 30 000 | 1,23 Go | 3,93 Go |

La croissance météo peut consommer la marge disponible. OPTI-01 signale une extrapolation de plusieurs Go si des cohortes d’archives conservent leur cadence historique. AGRO-08 s’abstient de projeter une gratuité certaine en l’absence de relevés récents et de politique de rétention autorisée. La cible interne de Storage demande une décision du propriétaire fondée sur un inventaire des références et de la croissance, avec sauvegarde vérifiée et procédure de reprise. Le retour à Free exige ensuite un mois complet sous les budgets, une projection soutenable par famille et la confirmation des quotas et du cumul de l’organisation. Aucun changement de forfait ne découle de ces calculs. [Référence OPTI-01](../OPTI-01/COUTS.md)

Le propriétaire autorise la fusion technique indépendamment du chantier Free. Le dépassement Storage est préexistant et la qualification ajoute uniquement du code et des preuves compactes dans GitHub, avec les mêmes appels météo et RPG à la consultation.
