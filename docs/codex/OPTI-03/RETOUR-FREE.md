# Décisions et retour à Free

| Décision | Verdict | Condition |
|---|---|---|
| Fusion | NO-GO en attente de recette | Quality et Security audits verts sur la PR, puis comparaison des parcours à froid et à chaud en preview |
| Nettoyage distant | NO-GO | Manifeste vide, restauration complète et accord explicite sur un futur manifeste |
| Retour à Free | NO-GO | Sauvegarde indépendante vérifiée, Storage sous 700 Mo, facturation cached et uncached vérifiée sous 3 Go/mois chacun |

Le stock à 859 744 584 octets exige 159 744 585 octets nets de retrait pour passer sous 700 Mo. Le meilleur scénario démontré conserve le stock et réduit uniquement les relectures cartographiques. PostgreSQL est à 207 050 419 octets, sous la cible de 350 Mo. L'index simulé du 27 novembre augmente de 125 901 octets le retrait nécessaire s'il est publié.

L'extrapolation mécanique sur 30 jours de l'ancienne fenêtre donne 26,01 Go déclarés avec signal HIT et 1,02 Go avec autre signal. Même en appliquant la baisse de 92,31 % du test aux seuls octets HIT des bundles, le total HIT projeté serait d'environ 3,30 Go sur cette fenêtre, avant une optimisation des autres flux. Cette simulation ne constitue pas une facture. Mesurer l'usage après la reprise des index, sur des jours comparables avec les mêmes parcours et les mêmes règles Usage.

Exécuter chaque semaine `opti02_snapshot.sql`, puis `opti02_weekly.py` sur deux relevés espacés de six à huit jours. Le rapport donne les deltas à 1, 7 et 365 jours et les prévisions à 30 et 365 jours. Le citer avec une série couvrant plusieurs cycles. Les cohortes OPTI-02 montrent environ 8 Mo/jour du 25 au 29 novembre, puis 171,56 et 190,58 Mo pour les deux jours de gros ajouts natifs. Les cohortes sont des octets créés des objets encore présents. [Base de croissance](../OPTI-02/evidence/edge-and-growth.json)

## Actions restant au propriétaire

1. Vérifier les checks de la PR et autoriser la fusion manuelle après les parcours navigateur Journal, Cartes/PRA, Analyse, observations, réanalyses et prévisions.
2. Activer temporairement la télémétrie côté Vercel et Actions et publier les projections par petits lots après validation du premier. Exporter Usage et recouper les volumes par environnement.
3. Configurer le service de sauvegarde PostgreSQL en lecture et la destination Windows chiffrée indépendante. Restaurer un cycle natif et plusieurs révisions dans la cible isolée.
4. Si des clés deviennent admissibles, vérifier la restauration et approuver explicitement le SHA du nouveau manifeste. Confirmer ensuite dans Supabase les quotas et fonctionnalités du plan avant de décider d'un changement manuel.
