# Validation

Le contrôle de lecture et de revalidation a porté sur 23 documents intègres en provenance du registre, répartis sur 14 dates. Les documents déjà admis n’ont pas été rejetés à la nouvelle lecture. L’outil de reprise a recalculé les erreurs pour les quatre véritables brouillons rejetés de décembre. Chaque candidat révisé repasse l’intégralité de la validation, y compris les contrôles d’identité, géographie, chiffres, périodes, pièces cartographiques, preuves locales, sources et dommages. Les quatre résultats ont zéro erreur et nécessitent une revue éditoriale.

| Édition | Modifications |
|---|---|
| 2 décembre | Blocs locaux rejetés et rubrique blé sans contribution |
| 3 décembre | Blocs locaux rejetés et rubrique blé sans contribution |
| 4 décembre | Blocs locaux rejetés, rubrique blé sans contribution et dernière phrase du chapeau |
| 5 décembre | Blocs locaux rejetés et rubrique blé sans contribution |

Les cinq secours V11 ont zéro erreur au contrôle sur dossier archivé. Le nouveau titre exige une revue sémantique comme tout titre rédigé. Le moteur conserve la sélection cartographique vérifiée en amont et le Journal continue de rendre ses vignettes WebP. La recette hors ligne ne couvre pas la publication dans le Journal de production, la nouvelle RPC en production ou les temps de réponse HTTP et de facturation Supabase. Les maquettes manuscrites sont distinctes des sorties du modèle.

[Archive et passages responsables](AUDIT-EDITORIAL.md) · [Reprise](RUNBOOK.md)

Les deux migrations ont été exécutées dans un PostgreSQL isolé via PGlite sur un schéma minimal du registre. Le test vérifie la fenêtre et la forme compacte de la mémoire, les quatre reprises réelles, l’idempotence, l’intégrité des sources, le rejet d’un titre injecté et la restriction d’accès à la mémoire. TypeScript, lint, contrôle des contrats, contrôle des secrets sources, garde des migrations et compilation Next.js sont passés localement. Les 91 tests des suites briefing et IA sont passés. La vérification SQL sur le schéma complet est effectuée par Quality. [Vérifications de la PR](https://github.com/Mehdi-Sine/agriclimax/pull/130/checks)

Sur la preview Vercel, Chromium a vérifié le Journal daté du 5 décembre à 390 et 1440 px, la navigation et les archives, avec six références de vignettes dans le carrousel et sans débordement horizontal. Les réponses HTTP du Journal daté, de Cartes du jour, d’Analyse et de l’aide ont répondu 200. La requête légère pour le 5 décembre a renvoyé 39 451 octets et le secours archivé. Le contrôle HTTP et DOM couvre le chemin public préexistant avec V11 désactivée. [Preview technique](https://agriclimax-git-codex-edit-11-mehdi-sines-projects.vercel.app/journal?date=2026-12-05)
