# Coûts marginaux

| Poste | Recette isolée du 29 novembre |
| --- | --- |
| Lectures et acquisitions | 0 requête Supabase ajoutée par le raccordement. Les lectures ERA5-Land et les jeux RPG embarqués sont réutilisés. Les requêtes publiques des cinq rejeux sont des vérifications ponctuelles. |
| Calcul | 2 852 décisions, 1 309 conditionnelles et deux retenues. Le chronométrage de la recette vaut 1,5 s pour le rapprochement et la validation, sur une machine exécutant aussi les contrôles. |
| Sélection et briefing | 2 269 o sur 4 096 autorisés. Le briefing passe de 58 378 à 63 671 o, soit +5 293 o. |
| Archive | 424 338 à 429 908 o en JSON, soit +5 570 o et environ +2,03 Mo/an à ce rythme. |
| Index léger | 44 787 à 50 739 o en recette, soit +5 952 o et environ +2,17 Mo/an pour un index quotidien. Les six vignettes WebP sont issues du producteur existant. |
| Transfert du Journal | Aucun aller-retour ajouté. Avec 100 lectures fraîches par jour pendant 30 jours, le delta de l’index représente environ 17,86 Mo bruts avant compression et cache. |
| Bundle web | 36 fichiers JS statiques dans les deux builds, total de 2 779 916 à 2 779 593 o bruts et de 816 627 à 816 479 o gzip. Agrégats du build complet, sans équivalence directe avec une visite. |
| IA | Aucune requête pendant la recette. Au plus un appel dans le circuit actif. L’enveloppe d’édition reste à 0,15 €. |

La borne conservatrice de jetons assimile chaque octet UTF-8 à un jeton possible, y compris le surcoût de sérialisation et la réserve du fournisseur. Avec le dossier cartographique complet, elle dépasse 0,15 € sur cette édition même sans agronomie. Lorsqu’AGRO-09 est actif et que le devis dépasse le plafond, le dossier cartographique reste traité par la sélection déterministe existante. Le modèle reçoit uniquement le briefing éditorial. La recette donne alors une borne de 87 210 jetons d’entrée et un maximum estimé de 0,128932 € avec 6 000 jetons de sortie sur gpt-6.1-terra. Si le briefing seul dépasse le plafond, la voie de secours factuelle est utilisée avant tout appel. Le nombre réel de jetons et le coût réel viennent du reçu de la première génération.

Le relevé antérieur de Storage reste à 825,09 Mo, au-dessus de la cible interne de 750 Mo. La base, l’egress facturé, les quotas d’organisation et la croissance réelle restent à observer. Le retour à Free est conditionnel et aucune opération de stockage ou de forfait n’a été effectuée.

[Reçu de recette](evidence/recette.json) · [Budgets AGRO-08](../AGRO-08/BUDGET-FREE-12-MOIS.md) · [Mesures OPTI-01](../OPTI-01/COUTS.md)
