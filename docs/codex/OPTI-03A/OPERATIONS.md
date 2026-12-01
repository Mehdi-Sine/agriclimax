# OPTI-03A · Plan opérationnel

## Fusion

Le dernier main vérifié est `5f36f45`. La PR #129 en est issue. Les audits et la recette de `eedd476` couvrent notamment le rendu de cartes, la sélection PRA, les contrôles scientifiques, la génération nocturne et les lectures Journal, Analyse, observations, réanalyses et prévisions. Les deux éditions récupérées ont été vérifiées sur la preview et le secours du 30 novembre restauré sous ses clés exactes. [PR](https://github.com/Mehdi-Sine/agriclimax/pull/129)

Sur Node et un Storage simulé en mémoire, l'essai lit 16 éditions en groupes de six avec la voie réelle de réception et de validation. Les 16 identités sont des variantes de copies du même contenu scientifique. L'essai standard passe de 16 à 0 GET de bundle, de 3,23 s à 2,44 s et atteint 641 Mio RSS. L'essai sous pression utilise le bundle vérifié du 27 novembre de 6,33 Mo, répété avec 16 identités, pour dépasser 96 Mio compressés. Il passe de 101,30 à 18,99 Mo, de 8,94 s à 7,88 s et atteint 1 132 Mio RSS, fixture et faux Storage en mémoire compris. Les 713 lignes par carte et les vérifications du lecteur passent pendant les deux phases. Le plafond de 96 Mio concerne les octets compressés, tandis que le RSS inclut V8, le cache décodé et les créations transitoires. Les 2 Go documentés par Vercel laissent une marge sur ce test. Vérifier la configuration effective et surveiller les pointes/OOM en fonctionnement réel lors du déploiement approuvé. [Recette standard](evidence/cache-standard.json) · [Recette sous pression](evidence/cache-pressure.json) · [Mémoire des fonctions Vercel](https://vercel.com/docs/functions/configuring-functions/memory)

Le contrôle sur le même lot lourd avec l’ancien lecteur de `main` fait 16 lectures au passage chaud et atteint 951 Mio RSS. La PR en fait trois avec environ 180 Mio RSS supplémentaires. Sans latence réseau, le traitement local de cet échantillon extrême prend 7,31 s à chaud sur `main` et 7,88 s sur la PR. Le gain porte sur les lectures Storage. Sur la même carte du 27 novembre via Vercel, la preview a répondu en 6,22 s puis 0,21 s, et la production en 6,44 s puis 0,28 s. Les quatre réponses ont conservé l’identité de carte, le SHA du bundle et 713 PRA. Ces essais uniques distinguent un MISS et un HIT CDN, sans identifier le démarrage d’une fonction ni mesurer son RSS. [Comparaison locale](evidence/cache-main.json) · [Comparaison HTTP](evidence/preview-et-production.json)

La revue et la décision de fusion du code sont indépendantes du nettoyage et de l’abonnement. Éviter la bascule et la reprise durant les opérations du Journal du 2 décembre. Aucune fusion automatique.

## Reprise après fusion et déploiement approuvés

Les commandes sont à lancer depuis le dépôt sur `main`, après la recette du Journal du 2 décembre, avec la variable Actions `AGRICLIMAX_JOURNAL_PROJECTION_ENABLED=true`. La liste fournit le lot, la date, l'ID exact et le coût de la lecture du bundle. Les lots sont 27 novembre, 22–26 novembre, puis 12–21 novembre. [Liste ordonnée](backfill.tsv)

```bash
git switch main
git pull --ff-only
gh workflow run edition-maps.yml --ref main \
  -f operation=publish-projection \
  -f edition_id=0912d90a018f2bea5e890dd31ec0b86f9b09ff5675f32d14eb470a32ef699a6d
gh run list --workflow edition-maps.yml --branch main --event workflow_dispatch --limit 5
gh run watch RUN_ID --exit-status
gh run view RUN_ID --log
```

Remplacer `RUN_ID` par l'exécution déclenchée et contrôler son `edition_id` dans le résultat JSON. Enregistrer statut, octets d'index, octets WebP et checksums. Ouvrir la page Journal de l'édition, vérifier une vignette et le lien Cartes exact. Le workflow vérifie les octets à l'insertion. Éviter la commande `verify-projection` sur l'ensemble du lot, qui relirait les bundles. Poursuivre ligne par ligne en remplaçant seulement l'ID. Arrêter dès une erreur, une édition différente ou un budget insuffisant. Résoudre l'erreur avant de retenter le même ID. Le workflow vérifie les objets existants et publie le manifeste d'index en dernier.

Réserver 53 450 005 octets de bundles pour un seul passage et 46 549 995 octets pour les lectures annexes, le contrôle et les reprises. Après chaque exécution, relever les GET Storage déclarés, distinguer la reprise du trafic courant et réserver les tailles des bundles suivants. Commencer un lot uniquement si son coût tient dans le solde de l’enveloppe de 100 Mo. Tout dépassement requiert un accord. Le 27 novembre simule un ajout de 125 901 octets. L'ajout global sera la somme des index et WebP effectivement nouveaux, mesurée après chaque lot. Une reconstruction à froid comparable après reprise devrait supprimer jusqu'à 53,45 Mo de lectures de blobs sur le parcours catalogue observé. Faire une seule recette froide après le dernier lot et vérifier l'absence des seize clés dans les traces du catalogue.

## Usage et calendrier

Les captures communiquées par le propriétaire le 1er décembre donnent **6,914 Go cached**, **0,301 Go uncached**, **0,818 Go de Storage affiché**, plan Pro, Spend Cap actif, facture payée du 27 novembre de 30 USD TTC et facture prévisionnelle du 27 décembre de 30 USD TTC. Le cycle court du 27 novembre au 27 décembre. Le stock exact par métadonnées OPTI-03 était 859 744 584 octets. Conserver les deux sources dans leurs unités respectives.

Activer temporairement `AGRICLIMAX_MAP_READ_METRICS=true` dans les variables du projet Vercel lors du prochain déploiement approuvé, et dans les variables Actions. Limiter la fenêtre initiale à sept jours. Utiliser les requêtes habituelles, le résultat de la reprise et les traces Edge existantes. Relever quotidiennement au même horaire les cumuls Usage et leurs deltas, le nombre de lectures de bundles et leurs octets Edge déclarés, puis les événements de démarrage à froid si la métrique Vercel est disponible. Laisser vide toute valeur indisponible. Consigner le résultat du Journal nocturne et les maintenances datées. Comparer les jours ordinaires à l'objectif de 100 Mo cached par jour. Journaliser les maintenances séparément sans soustraire leur volume en l'absence d'une mesure Usage. Retirer la télémétrie temporaire après la fenêtre. [Tableau journalier](usage-quotidien.csv)

- **2 décembre** après le Journal, préparer la fenêtre de déploiement et conserver le relevé Usage précédent.
- **3–14 décembre** selon la date de fusion approuvée, reprendre les projections par lots, observer les deltas sur sept jours ordinaires et vérifier les sauvegardes.
- **15–20 décembre** décider selon la consommation, le stock admissible, la restauration et l’écran Billing. Reporter si un critère manque.
- **Avant le 27 décembre**, seul le propriétaire peut confirmer un changement dans Billing → Subscription Plan → Change subscription plan. Vérifier la date effective et le récapitulatif financier affiché avant confirmation.

Supabase indique que le passage au plan inférieur prend effet immédiatement, que la portion prépayée inutilisée devient un crédit d’organisation sans remboursement sur le moyen de paiement, et que les dépassements du cycle Pro sont soldés lors du changement de plan. Le récapitulatif Acta reste nécessaire pour vérifier les lignes facturables, le prochain prélèvement et l'effet des quotas Free sur ce projet. L’usage d’un cycle Pro reste distinct des quotas du plan Free. [Documentation Supabase](https://supabase.com/docs/guides/platform/manage-your-subscription)

## Verdicts du 1er décembre

| Décision | Verdict |
|---|---|
| Fusion | **GO pour revue et fusion manuelle après les checks du dernier SHA.** La comparaison HTTP n’a révélé aucun ralentissement sur la carte testée. Surveiller la mémoire Vercel réelle à la bascule. |
| Reprise | **GO conditionnel** après fusion, déploiement approuvé et sortie de la fenêtre nocturne du 2 décembre. Commencer par une seule édition. |
| Nettoyage distant | **NO-GO.** Les tests d’intégrité et d’index ne valent pas preuve de retrait du chemin. Rejeu applicatif, copie indépendante et manifeste approuvé restent requis. |
| Retour à Free | **NO-GO.** Vérifier les deltas facturés, l’éligibilité Acta, le stock après reprise et la sauvegarde avant décision. |

La recette OPTI-03A du 1er décembre a lu directement environ 231,34 Mo utiles pour la restauration isolée, la comparaison des masques et l'essai sur bundle lourd. Consigner ce volume comme maintenance exceptionnelle, avec les éventuels GET supplémentaires dus aux reprises. Les quatre requêtes applicatives de comparaison sont à rapprocher séparément des logs Edge. La mesure ne représente pas un delta de facturation. L'enveloppe de 100 Mo concerne le backfill des projections après fusion.
