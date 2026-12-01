# OPTI-02 · Finalisation de l’architecture économique

Base vérifiée le 1er décembre 2026, `main` à `80201de7e9ba3dcb71e6567c2defae66c831e939`, fusion EDIT-10B #127. Le déploiement GitHub Production #8193233487 indique `success` pour ce SHA. [PR EDIT-10B](https://github.com/Mehdi-Sine/agriclimax/pull/127) · [Déploiement](https://github.com/Mehdi-Sine/agriclimax/deployments)

PostgreSQL occupe **207,05 Mo**, le bucket **859,74 Mo** pour **1 526 objets**. Les éditions des 27 novembre au 1er décembre répondent, avec la révision 2 pour les deux dates récupérées. Le flux léger est observable sur quatre des cinq dates. L’ancienne alerte de 13,44 Go cached reste la référence historique. Les bundles représentent 93,1 % des longueurs GET déclarées par les logs edge sur une fenêtre de 24 h. Le cumul de facturation postérieur reste à établir. [Mesures](AUDIT-RESSOURCES.md) · [Recette](NON-REGRESSION.md)

OPTI-02 regroupe les lectures WebP identiques en cours dans une instance, vérifie les empreintes et rend les erreurs réessayables. Une absence d’index est réutilisée pendant 15 secondes par instance. Les scripts préparent les relevés privés, les projections économiques et un contrôle de nettoyage objet par objet. Le manifeste approuvable est vide à ce relevé. [Exploitation](RUNBOOK.md) · [Stockage](NETTOYAGE.md)

La décision d’architecture conserve Supabase, PostgreSQL/PostGIS, Vercel et GitHub Actions, avec OpenAI hors budget d’hébergement. Le coût nul dépend de la marge réelle et de l’éligibilité des usages. [Architecture](../OPTI-01/DECISION-ARCHITECTURE.md)

| Décision | Verdict de recette |
|---|---|
| Fusion OPTI-02 | Conditionnée à Quality, Security audits, et à une recette comparable des parcours concernés. |
| Nettoyage distant | **NO-GO**. Aucune clé admissible n’a une preuve complète et une sauvegarde restaurée. |
| Supabase Free | **NO-GO**. Cible Storage dépassée, facture et egress actuels indisponibles, sauvegarde intégrale à vérifier. |

[Acquis](ACQUIS-OPTI-01.md) · [Flux](FLUX-EGRESS.md) · [Inventaire](INVENTAIRE.md) · [Rétention](RETENTION.md) · [Sauvegarde](SAUVEGARDE.md) · [Performances](PERFORMANCES.md) · [Coûts](COUTS.md) · [Décision Free](RETOUR-FREE.md)
