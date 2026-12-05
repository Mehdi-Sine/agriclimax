# Coûts et performances

Rejeu local de cinq dossiers archivés, avec mémoire simulée à partir des archives antérieures qualifiées. La taille du dossier est donnée avant l’enveloppe cartographique. La borne inclut la requête intégrale avec les dix cartes admissibles de chaque archive, ainsi que la sortie maximale. Le prix réellement acquitté correspond aux reçus archivés. Aucun coût de génération n’a été engagé durant ce rejeu.

| Date | Dossier fournisseur antérieur, octets | Dossier V11, octets | Mémoire, octets | Borne V11 avec cartes, EUR | Reçu IA, EUR |
|---|---:|---:|---:|---:|---:|
| 1 décembre | 61 364 | 31 684 | 5 304 | 0,100279 | 0,039511 |
| 2 décembre | 61 480 | 32 667 | 5 879 | 0,101466 | 0,039688 |
| 3 décembre | 61 214 | 32 653 | 6 448 | 0,101441 | 0,039903 |
| 4 décembre | 67 323 | 33 238 | 7 023 | 0,102139 | 0,041055 |
| 5 décembre | 67 720 | 34 001 | 7 599 | 0,103046 | 0,040560 |

Le total historique des cinq reçus est de 0,200717 €. La borne V11 conserve le maximum quotidien de 0,105873 €. Si la proposition cartographique dépasse le budget, le serveur utilise le dossier sans l’enveloppe cartographique et le choix de carte déterministe existant. Si la demande seule dépasse la borne, le secours est généré sans appel. L’estimation à l’octet sur la demande complète est volontairement conservatrice. Le coût réel V11 reste à mesurer après autorisation.

La mémoire remplace la lecture complète des éditions antérieures pour la préparation V11. Une seconde lecture de cette route bornée intervient avant génération. Les diagnostics privés gardent la copie de cette mémoire pour le rejeu. Aucun GET de bundle scientifique supplémentaire n’est requis par la mémoire, le score, ou les retouches historiques hors ligne. Les tailles des fiches de mémoire sont mesurées sur le rejeu. Le delta réel de facturation Supabase, le temps de la RPC en production restent à mesurer avant activation.
