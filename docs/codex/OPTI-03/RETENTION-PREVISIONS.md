# Rétention des prévisions natives

| Groupe, préfixe du SHA | Objets | Octets | Références observées |
|---|---:|---:|---|
| `ed93ab41` | 1 | 260 | Snapshot et checkpoint du 15 novembre, deux archives |
| `1ce3c7a6` | 282 | 162 961 439 | Snapshot et checkpoint du 30 novembre, trois archives |
| `62159644` | 293 | 175 470 339 | Snapshot et checkpoint du 1er décembre, deux archives |

Les références exactes proviennent du snapshot SQL par correspondance d'identifiant. Un snapshot gelé ou un checkpoint peut être rejoué. Les masques réellement résolus par chemin natif sont une dépendance active tant que les lecteurs les demandent. Une référence dans une archive éditoriale peut être une provenance, mais cela ne démontre pas à elle seule qu'une clé est inerte. Le rendu des cartes archivées repose sur les lignes et géométries conservées, avec des compléments de support selon la génération. [Clés et liaisons](evidence/previsions-natives.json) · [Analyse des masques](../OPTI-02/INVENTAIRE.md)

| Fenêtre de revue | Présélection au 1er décembre selon l'âge du dernier objet | Retrait démontré |
|---|---:|---:|
| 7 jours | 260 o | 0 o |
| 14 jours | 0 o | 0 o |
| 30 jours | 0 o | 0 o |

Pour choisir une fenêtre opérationnelle, comparer la couverture des reprises et des cycles de secours. La date de publication d'un objet sert au tri et la date du cycle sert à la décision scientifique. Garder en ligne le cycle actif, les reprises ouvertes, les agrégats PRA, les masques requis et les liaisons de provenance. Tester la restauration du cycle à la clé native exacte et rejouer le dossier gelé hors production avant d'envisager la sortie de tranches lourdes. Les deux gros groupes sont récents et référencés. Leur archivabilité future et leur coût de restauration restent à mesurer.

Le rapport hebdomadaire enrichi sort les objets `candidates/` et groupes natifs âgés de 7, 14 et 30 jours pour examen. Prolonger ce contrôle aux checkpoints jusqu'à clôture des reprises, aux diagnostics hors incidents et aux révisions et sorties temporaires après rapprochement avec les reçus et les liens. Conserver les preuves scientifiques et les versions utilisées par des lecteurs. [Rapport OPTI-02](../OPTI-02/RUNBOOK.md)
