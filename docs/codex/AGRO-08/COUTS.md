# Mesures et consommation marginale

| Poste | Mesure ou calcul |
| --- | --- |
| Patrimoine logique structuré | 45 773 octets bruts. Somme du catalogue, des historiques, des règles, des admissions et de la fiche candidate. |
| Fiche nouvelle | 2 650 octets bruts, hors code, preuves et documentation. |
| Rejeu | 117 à 274 ms par édition pour 1 426 décisions. Exécution locale observée, hors réseau et rendu. |
| Jeux RPG | 227 575 et 227 561 octets JSON mesurés. Compression gzip locale de 40 818 et 40 808 octets. Un jeu chargé par production consultée. |
| Sélection AGRO-09 | 1 667 octets JSON par rejeu. Plafond de trois groupes et 4 096 octets. |
| Stockage dynamique supplémentaire | 0 par conception. Aucun objet, table ou résultat quotidien ajouté. |
| Supabase | Aucune lecture directe ajoutée au parcours. Les réponses météo de la carte et les jeux agricoles existants sont réutilisés. |
| IA | Aucun appel ajouté. |
| Vercel | Une lecture d’un jeu RPG à l’ouverture ou au changement de production, avec cache HTTP. Le calcul des rapprochements s’effectue côté navigateur. Bande passante réellement facturée à mesurer. |

La taille gzip est une mesure hors ligne et la charge Vercel dépend notamment du taux de cache. Le volume des captures et du reçu de recette relève de la documentation technique. [Rejeu](evidence/rejeu.json)

AGRO-08B publie le parcours à la demande. Le jeu RPG existant est consulté à l’ouverture ou au changement de culture, avec cache HTTP. Aucun nouveau flux Supabase. La sélection v2 des cinq éditions réelles pèse 246 octets par édition (0 situation liée).
