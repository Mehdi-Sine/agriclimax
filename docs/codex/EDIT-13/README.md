# EDIT-13 · Briefing et reprise des 6 et 7 décembre

## Incident du 7 décembre

Le job a échoué pendant `snapshot`, sur `/national/horizon_diagnostics` (`maxItems`). Sa révision était `54c925ec61525a2d176cec4fe0440134ecd13a58`, le dernier `main` au début de la recette. `054c93f` a introduit J1 et l'a ajouté à l'énumération du schéma. La limite est restée à quatre. `7836fff` a activé EDIT-11 avec une variable vide, valeur observée dans le journal GitHub. EDIT-12 était activé dans le manifeste, mais la préparation échouait avant l'assemblage de sa requête. [Job GitHub](https://github.com/Mehdi-Sine/agriclimax/actions/runs/47754868249/job/146415935174)

Le producteur agrège les comparaisons ERA5-Land sur deux fenêtres indépendantes, par région et phénomène. J1 couvre 13 régions et trois phénomènes. La séquence sèche exige trois jours et n'entre pas dans J1. Chaque autre horizon couvre 13 régions et quatre phénomènes. Les cinq clés sont uniques. Le plafond passe de **4 à 5**, soit le nombre d'horizons reconnus, et le producteur partage désormais l'ordre des horizons avec le comparateur.

| Horizon | Comparables | Non comparables | Historique insuffisant |
|---|---:|---:|---:|
| J1 | 36 | 3 | 0 |
| J3 | 45 | 7 | 0 |
| J7 | 45 | 7 | 0 |
| J14 | 36 | 16 | 0 |
| J30 | 0 | 0 | 52 |

Les compteurs qualifient le support de 247 comparaisons. Une ligne retenue dans le briefing du 7 porte les détails de support, ses exclusions et l'empreinte de provenance. La couverture, les restrictions scientifiques et les cinq agrégats restent dans le briefing archivé. Le fournisseur reçoit la projection compacte existante. Les validateurs TypeScript et Python chargent le même schéma. Le schéma d'archive référence ce contrat.

## Reconstitution sur archives

La recette a reconstruit les quatre dates sur le catalogue, les archives climatiques et documentaires, le registre d'acquisition et la mémoire antérieure de chaque date. Pour le 7, les cinq sources sont en succès. Le briefing utilise exactement le digest de prévision `73efb6d9f6ef595d6b631c38cbcc3958c281e2778e98f1c667334113441900cd` du checkpoint du run 47727767039 et reprend le checkpoint ERA5 du run 47739310147. Le dernier jour de réanalyse qualifié est le 30 novembre. Le dossier conserve cet âge et le statut `fallback_valid`. AGRO-09 a admis deux situations le 7 et COUV-06 a produit le support cartographique historique.

| Date | Lignes ERA5 | Octets du briefing | Faits | Comparaisons détaillées | Diagnostics |
|---|---:|---:|---:|---:|---:|
| 4 déc. | 28 520 | 89 071 | 14 | 35 | 5 |
| 5 déc. | 29 233 | 90 523 | 14 | 35 | 5 |
| 6 déc. | 29 946 | 85 719 | 14 | 30 | 5 |
| 7 déc. | 30 659 | 70 143 | 14 | 1 | 5 |

Le validateur Python déclenche `maxItems` sur les quatre dossiers reconstruits avec l'ancien contrat. Il les accepte avec le contrat corrigé.

L'audit a vérifié les bornes des listes principales. Le code sélectionne au plus 12 candidats et 20 contributions. Les épisodes exposent 16 identifiants. Le détail des comparaisons adosse jusqu'à cinq horizons à chacun des 12 candidats, avec un éventuel J30 de contexte, sous la borne de 64. Les faits ont une borne de 60 et AGRO-09 réserve son admission dans la même enveloppe. Les publications et correspondances faibles sont plafonnées à 20, et les liens détaillés à 40. Une forte densité documentaire pourrait créer des références orphelines si la sélection de publications tronque les identifiants cités. Les quatre rejeux passent le contrôle d'intégrité des références. Le nombre de dates, les octets du briefing (96 Kio), du transport Python (512 Kio) et des entrées gelées (128 Mio décompressées, 8 Mio compressées) sont des contrôles distincts. Le 7, les entrées gelées atteignent 3 859 628 octets décompressés et 1 074 734 compressés. L'admission EDIT-11/12 réserve la sortie et contrôle le coût de la requête intégrale.

La reconstruction est en lecture seule. Exécuter depuis la racine dans un environnement privé doté des accès Supabase existants et des valeurs du job pour AGRO-09 et COUV-06.

```bash
pnpm editorial:nightly prepare-offline --operational-context
NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx scripts/edit13_replay.ts work/task36
```

Le rejeu utilise un fournisseur simulé et un registre en mémoire. Le chemin de projection encode les vignettes et la projection légère en mode simulation. Le dossier local et les réponses originelles restent privés.

| Profil du 7 (Terra) | Borne | Cartes transmises | Résultat simulé |
|---|---:|---|---|
| EDIT-11 seul | 0,103749 € | Proposition de cartes | 1 réponse simulée, aucune erreur |
| EDIT-12 actif | 0,102299 € | Sélection déterministe | 1 réponse simulée, aucune erreur |

Les deux profils ont validé une archive à relire, 10 cartes candidates, une projection de 53 883 octets et 6 vignettes. Relancer la génération via le même registre local a réutilisé l'archive sans appel supplémentaire. Le plafond de 0,105873 € laisse 0,003574 € de marge au profil EDIT-12. La simulation utilise une réponse factuelle locale. Le coût des appels réels de la recette est nul.

Sur les dossiers reconstruits des 4, 5 et 6 décembre, le profil EDIT-11 avec tous les détails temporels et sans proposition de cartes atteignait respectivement 0,127189 €, 0,128074 € et 0,123345 €. Le nouveau repli s'applique quand ce profil dépasse déjà le plafond. Il conserve au plus une comparaison qualifiée par candidat, en privilégiant une évolution étayée sur la proportion de support commun la plus large, puis l'horizon le plus court. Il essaie 6, 3 puis 0 comparaisons selon la place disponible. Le dossier transmis indique la réduction et retire les références devenues orphelines. Les faits, limites et données de support de chaque preuve conservée restent accessibles, et le briefing complet reste la référence d'archive. Une requête qui dépasse encore le plafond reste refusée par le chemin habituel.

## Brouillon du 6 décembre

La source `772d3668c1e4e414476879f3b4313dc8ca114dc067e1e161a881a901b5484a4e` (checksum `1da9308aa0e483e2c2db8a73906953099413bf84b52779e5ec1ecc5c6dda71cb`) porte le reçu existant de 0,040466 €. Le retrait de deux blocs suffit.

- `productions/0/blocks/0` pose une question sur les céréales d'hiver. La situation AGRO-09 a bien l'identifiant `wheat`, mais aucune contribution n'autorise une section de production dans ce dossier. `PRODUCTION_REFERENCE` s'applique.
- `article/3` constate quatre jours humides entre le 23 et le 29 novembre dans les Coteaux en bordure des Dombes. Le fait local `fact-f8e287b94a93149d095fbff6` est admis pour une question agronomique qualifiée. Dans l'article il est mobilisé comme constat. `AGRONOMIC_QUESTION_SCOPE` s'applique.

La révision locale 2 `bcd2894c67fda19e41b5e0e8fd7692c0c69ffaad095058f36f1ef1aa677a09e1` passe la validation intégrale (`needs_editorial_review`, aucune erreur). Le script conserve sa filiation, le reçu et la trace privée des deux suppressions, et n'appelle aucun fournisseur. La RPC de reprise existante est volontairement bornée du 2 au 5 décembre. EDIT-13 prépare le candidat du 6 en local. Son enregistrement en production nécessite une extension ciblée de cette autorisation côté registre ou une voie de reprise équivalente validée par le propriétaire. Le secours en ligne continue de servir l'édition.

```bash
NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx scripts/edit11_recovery.ts \
  2026-12-06 772d3668c1e4e414476879f3b4313dc8ca114dc067e1e161a881a901b5484a4e \
  1da9308aa0e483e2c2db8a73906953099413bf84b52779e5ec1ecc5c6dda71cb work/edit13/recovery
```

## Exécution supervisée du 7 décembre

1. Après accord pour déployer, fusionner manuellement et vérifier le déploiement Vercel. Confirmer sur le registre les cinq checkpoints, la disponibilité du modèle Terra, le contrôle IA actif et l'absence de tentative, de reçu fournisseur ou de requête déjà engagée pour cette date. Au moment du diagnostic, le registre indique zéro tentative, zéro snapshot et zéro diagnostic fournisseur. Le journal d'exécution s'arrête avant l'appel. Confirmer toute facturation hors registre auprès du propriétaire du projet OpenAI.
2. Depuis le nouveau `main`, demander `qualify` pour figer un snapshot au cutoff initial. Vérifier la qualité, le manifeste d'entrées, la version du skill et l'admission. Comparer les sources et les résultats de la simulation. À la moindre divergence du dossier ou du registre, suspendre.
3. Après validation explicite du propriétaire pour la génération, utiliser le snapshot exact et `generation_only=true`. Toute tentative existante impose de reprendre le résultat archivé. Si le reçu est absent et l'issue incertaine, rapprocher la tentative avec le fournisseur avant toute décision. Le verrou transactionnel par édition et `manualRetry=false` bloquent une seconde réservation automatique.
4. Lire le reçu et l'archive privée, vérifier l'identité, le coût et la validation intégrale, puis examiner le texte et les illustrations. Après accord de publication, exécuter `scripts/int01_maps.ts publish-experimental <archive_id>` avec le circuit existant. Vérifier la projection légère, les vignettes WebP, les cartes, l'édition datée et l'API d'état. La certification conserve son circuit de revue indépendant.

```bash
gh workflow run operational-journal.yml --ref main -f stage=qualify -f edition_date=2026-12-07
gh workflow run operational-journal.yml --ref main -f stage=run -f edition_date=2026-12-07 \
  -f generation_only=true -f authorized_snapshot="$snapshot_id"
```

Le watchdog a déjà consommé son rattrapage du 7. Le SQL OPS-08B borne ce rattrapage à 06 h 15–06 h 45 (Paris), une fois par date. Le 8, son dispatch utilise `ref=main` et le checkout du commit du déclenchement. La fusion manuelle sur `main` doit donc être acquise avant l'exécution. Relever le SHA et les variables effectives sur le premier job du 8. Le job du 7 prouve EDIT-11 actif par défaut, AGRO-09 et COUV-06 actifs et la projection activée. Le manifeste EDIT-12 est `climacta-editorial-1.1.0`, `enabled: true`. La recette ne change pas ces valeurs.

## Vérification et décision

Les suites TypeScript ciblées et les huit tests Python éditoriaux couvrent les quatre et cinq horizons, le rejet du sixième, les plafonds de faits et de comparaisons, le dépassement d'un octet, les références et le repli sous contrainte de budget. Les jobs Quality et Security audits et la Preview Vercel restent des contrôles de la PR. Le domaine public répond HTTP 200 pour les deux dates, et l'API d'état expose encore le secours du 6 au moment de la recette. [Journal public](https://agriclimax.vercel.app/journal?date=2026-12-07)

**GO technique pour la recette du correctif et la préparation supervisée du 7. NO-GO pour lancer la génération ou fusionner tant que les contrôles de PR et la validation du propriétaire sont en attente.** Le texte récupéré du 6 est prêt pour la revue, avec publication en attente de l'autorisation de reprise du registre.
