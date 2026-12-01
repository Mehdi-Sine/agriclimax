# Acquis OPTI-01

Base revue à la fusion d’EDIT-10B. OPTI-01 introduit le lecteur, le producteur et l’inventaire. OPTI-01B distingue le rejet MIME WebP du conflit d’objet. Le réglage du bucket confirme `image/webp`, accès privé et limite de 8 Mio. [PR #118](https://github.com/Mehdi-Sine/agriclimax/pull/118) · [PR #120](https://github.com/Mehdi-Sine/agriclimax/pull/120) · [Runbook historique](../OPTI-01/RUNBOOK.md)

| Composant | État observé | Preuve |
|---|---|---|
| Index et WebP persistants | Développé et activé en production pour quatre dates de la cohorte | Objets Supabase et URLs à SHA du Journal daté du 28 novembre au 1er décembre. |
| Reprise INT-01 par édition | Développé et utilisé | Workflow actif et exécution réussie du 28 novembre. |
| Projection du 27 et couverture historique | Partiellement opérationnel | API du 27 consultable, index absent, parents et versions historiques à traiter par budget. |
| Cache d’index, ETag, partage de catalogue et cache des masques | Développé, efficacité en production à mesurer | Code et recette OPTI-01. Cache Vercel et facturation mensuelle à quantifier. |
| Adaptateur S3 externe | Développé, activation exclue | Backend Supabase confirmé pour l’écriture et par la restitution observée. |
| Sauvegarde Windows complète | Développé, exécution production à vérifier | [Essai partiel](../OPTI-01/SAUVEGARDE.md). |
| Contrôle économique périodique | Collecte et rapport préparés dans OPTI-02 | Intégration au mail administratif et preuves de facturation à compléter. |
| Traçage Next.js | Développé, économie Vercel à vérifier | [Mesures locales OPTI-01](../OPTI-01/PERFORMANCES.md). |

Le rapport du producteur distingue `JOURNAL_PROJECTION_PENDING` de la publication cartographique. Le rejet MIME est une cause historique documentée. Pour chaque retard restant, comparer le run, l’admission de l’édition, le manifeste cartographique et les reçus de l’index. L’absence de l’index du 27 ne permet pas d’attribuer sa cause actuelle.
