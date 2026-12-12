# EDIT-13D · Du 8 au 12 décembre 2026

## Rejeu sur 61df8c1

Lecture de chaque edition_context, puis archive_read sur le run daily d’origine (supersedes du secours les 10 et 12). Contrat et empreinte vérifiés par verifyArchive, égalité structurelle des cinq drafts avec provider_response. Le décompte des entrées utilise le JSON de provider_request, avant génération. Les archives privées restent hors dépôt.

validateDraft sur les textes intacts reproduit uniquement REGIONAL_EXTRAPOLATION les 10 et 12. Supprimer seulement la fin introduite par « , non sur » dans le bloc indiqué suffit dans chaque cas à ramener les erreurs à zéro sur main.

* 10, article[0] — « Le décompte porte sur des territoires évaluables, non sur des hectares agricoles. »
* 12, article[3] — « Ces décomptes portent sur des petites régions agricoles, non sur des hectares ou des animaux. »

« Aucune moyenne régionale ne peut être déduite de ce décompte. » et « Aucune moyenne régionale ne peut être déduite ; aucun dommage agricole n’est évalué. » restent intactes pendant cette expérience. Le déterminant aucune est déjà reconnu. EDIT-09 couvre « pas sur les hectares agricoles ». Le correctif ajoute deux compléments nominaux après virgule en fin de phrase uniquement au contrôle régional. Aucun changement de la négation partagée. Les affirmations précédentes, suivantes ou prolongées restent contrôlées. Tests dans editorial-ai.test.ts.

## Acquisitions et validité

| Déc. | Run éditorial | Observations, essais | ERA5-Land publié et utilisé | Essais ERA5 | Sujet principal |
|---|---|---|---|---|---|
| 8 | 47992783687 | 1 | 1 déc. | 1 | Pluie en Bourgogne-Franche-Comté |
| 9 | 48234562340 | 1 | 2 déc. | 1 | Gel en Occitanie |
| 10 | 48478091857 | 2 | 3 déc. | 2 | Gel dans le Grand Est |
| 11 | 48719239130 | 3, échec | 4 déc. | 1 | Séquence peu pluvieuse en Auvergne-Rhône-Alpes |
| 12 | 48935170973 | 3 | 5 déc. | 2 | Gel en Bourgogne-Franche-Comté |

24 états success sur 25 couples date/source. ERA5 progresse tous les jours. Le champ date du rapport published concorde avec history_cutoff. latest_available désigne ici la veille de cette publication. Chaque archive compte 713 enveloppes, 645 PRA complètes à la coupure (90,5 %), 68 incomplètes. Réanalyse stale à J−7 et support propre à chaque variable. Aucune assimilation à une observation du jour.

Les quatre manifestes observations réussis indiquent complete et fresh, 15 valeurs disponibles sur 15 (cinq stations, température, humidité et pluie horaire), heure de publication inconnue, sans ET0 ni agrégat quotidien. Le dernier essai du 11 (48704357080) a obtenu une empreinte et une réponse à 03 h 15 min 56 UTC. ValueError dans persist en 4,927 s pour le processus complet. La réponse a traversé normalize. Le dépôt Supabase refuse notamment un lot invalid avant envoi et un reçu non booléen après envoi. Un timeout de transport dans persist donnerait RuntimeError. Un lot partiel seul ne déclenche pas ce refus. Le manifeste ne distingue pas ces branches. Les checkpoints finaux remplacent les essais antérieurs et le journal brut GitHub demandé est interdit (403). Aucune preuve de quota, de panne fournisseur ou de cause commune aux six échecs. Conserver à terme par tentative le code de refus, l’état du lot et les compteurs avant écriture, sans réponse brute. Aucun changement d’acquisition.

## Audit des cinq réponses

Chaque jour deux situations et deux références agricoles liées par weatherFactId, cinq fenêtres Almanach (ALM-001, 005, 116, 120, 121), zéro marqueur et quatorze entrées de mémoire. Les références portent sur le blé et l’orge d’hiver les 8, 10 et 12, deux fois le blé les 9 et 11. Bilan de huit références blé et deux orge. Aucun des dix identifiants météo des situations ne figure dans les brouillons. Aucune production nommée, productions vide cinq fois, aucun seasonal_id mobilisé sur 25 fenêtres proposées. Le 8 évoque la portance des sols sans rattachement local documenté. Les réserves sur les cheptels, élevages ou animaux apparaissent les 8, 9, 10 et 12. Aucun cas d’élevage traité.

Chaque briefing complet contient une comparaison insufficient_history, sans support commun qualifié ni fenêtres indépendantes suffisantes. budget.ts conserve uniquement historical_evolution ou forecast_revision. Zéro comparaison transmise et zéro mobilisée. Les contrastes entre régions ne sont pas historiques. Les cinq décisions évoquent le suivi récent ou la diversification, indice qualitatif d’usage des 70 entrées cumulées avec recouvrement. Impossible d’attribuer causalement les choix à chaque souvenir. Trois unes sur cinq restent centrées sur le gel.

La projection compacte réduit chaque situation à un lien météo et conserve le mécanisme dans les références séparées. La sélection agricole est étroite, les fenêtres identiques et les données de terrain absentes. Le comité peut varier les territoires en citant directement les prévisions. Les entrées démontrent ces contraintes, sans révéler le raisonnement du modèle.

* AGRO-10 — Vérifier par situation l’alignement PRA, période, aléa, production et source. Diversifier les filières éligibles, notamment l’élevage lorsque l’exposition est documentée. Distinguer une question de terrain d’un stade observé ou d’un risque établi. Mesurer les exclusions par motif.
* EDIT-14 — Tester hors ligne une fiche groupant preuve météo, mécanisme et question conditionnelle. Tracer pour chaque situation son usage ou son motif d’écartement. Mesurer les citations justifiées de l’Almanach et les répétitions phénomène × bassin × production sur 14 jours. Ne demander une évolution qu’avec deux fenêtres comparables.

## Reprise expérimentale

Simulations EDIT-09 sur les deux archives originales, zéro appel payant, révisions 2 needs_editorial_review avec SEMANTIC_REVIEW_REQUIRED, aucune certification. Reproduire avec pnpm editorial:nightly revalidate et --source-checksum selon EDIT-09/REPRISE-25-26.md. Les identifiants et empreintes figurent dans les reçus ci-dessous.
