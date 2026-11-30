# EDIT-10 · Validation des faits locaux et reprise

Le briefing associe un fait météorologique à une situation agronomique qualifiée. Une référence `local_fact_id` dans le schéma fournisseur désigne l’un de ces faits. Lorsqu’elle est seule, le serveur reconstitue la valeur, l’unité, la période, la PRA, la région et la nature de la preuve. L’archive garde le schéma structuré `editorial-draft-1`. Une valeur ou une attribution explicite fournie par le modèle reste soumise à une comparaison indépendante avec le briefing.

Le chiffre local reste à la maille PRA. Une situation qualifiée combine un aléa météo et une présence agricole historique. Un stade ou un dommage effectif exige une observation distincte. Un bloc rédactionnel qui cite la situation reste conditionnel et passe les contrôles scientifiques habituels. Les nouvelles questions se terminent au point d’interrogation.

## Reprendre un brouillon IA archivé après déploiement

Renseigner la date de l’édition, l’identifiant de l’archive source et son checksum à partir du registre éditorial autorisé. La première commande valide l’intégralité du brouillon et écrit un résultat local. Vérifier `revalidation_ready`, `paid_calls: 0`, zéro erreur et la révision candidate. Faire la revue sémantique avant la reprise de service.

```bash
export AGRICLIMAX_EDITORIAL_OUTPUT=work/reprise-edit-10
export AGRICLIMAX_EDITION_DATE='<date édition>'
source_id='<identifiant de l’archive source>'
source_checksum='<checksum source>'

pnpm editorial:nightly revalidate "$source_id" --source-checksum "$source_checksum"
```

Dans l’environnement éditorial autorisé, reprendre avec les mêmes identifiants. Le registre conserve la source et le secours. Le circuit expérimental n’effectue aucune acquisition ni requête au fournisseur IA.

```bash
pnpm editorial:nightly revalidate "$source_id" --source-checksum "$source_checksum" \
  --execute-revalidation --publish-experimental-maps
```

Si le résultat signale `JOURNAL_PROJECTION_PENDING`, suivre la procédure [INT-01](../OPTI-01/RUNBOOK.md) pour vérifier puis publier la projection de la révision. Contrôler l’identifiant, le checksum et le statut sur `/api/journal/edition?date=AAAA-MM-JJ` et dans le Journal daté. Suivre une vignette vers Cartes et vérifier que le retour ouvre la même révision. Vérifier l’accès ciblé au secours.
