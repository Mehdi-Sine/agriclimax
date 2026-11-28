# Coûts et volumétrie

La route Analyse calcule le mois et filtre en mémoire un référentiel statique. Le détail de la production est rendu côté serveur seulement quand `saison` sélectionne une entrée accessible. Le module du calendrier n’exécute aucune requête Supabase. Les clics vers les cartes utilisent les routes et contrôles de couverture déjà en place.

Le rejeu a transféré 263 642 octets de corps JSON via les 13 requêtes publiques consignées. Le chiffre mesure le contenu décodé reçu et ne reconstitue pas la facturation réseau ou les lectures internes aux services publics. Il représente une recette manuelle ponctuelle.

L’intégration n’ajoute ni écriture de stockage distant, ni tâche planifiée, ni cache applicatif, ni appel OpenAI. Le trafic des cartes dépend de la consultation effective des liens.

## Mesures locales sur les builds de production

Comparaison de `main` à `aa1264c` et de la branche AGRO-07, avec Next.js 16.4.6. Les scripts et feuilles de style sont les ressources uniques référencées dans le document initial, chacune recompressée en gzip. La latence est la médiane de 15 requêtes HTTP à chaud en boucle locale. Elle inclut le rendu et le transport local.

| Route | JS gzip | CSS gzip | HTML gzip | HTTP local à chaud |
| --- | ---: | ---: | ---: | ---: |
| Main · Analyse | 356 089 o | 22 100 o | 2 641 o | 3,4 ms |
| AGRO-07 · Analyse, panneau fermé | 356 758 o | 22 580 o | 4 579 o | 20,3 ms |
| AGRO-07 · lien direct vers le blé tendre | 356 758 o | 22 580 o | 6 437 o | 17,2 ms |

Le panneau fermé ajoute 669 octets de JS, 480 octets de CSS et 1 938 octets de HTML après compression. Analyse passe d’une page pré-rendue à un rendu à la demande pour la lecture du mois et de l’URL. Cette mesure locale inclut la nouvelle charge de rendu, qui demande une observation sur les accès réels avant d’en chiffrer le coût d’hébergement. Les autres pages produit restent pré-rendues.

AGRO-07B ajoute 801 863 octets de fichiers agricoles récupérés pour la normalisation, environ 128 ko de CSV et 10 ko de résumé statique versionnés. Aucun nouvel appel OpenAI, aucune lecture Supabase supplémentaire et aucun transfert vers Supabase pour l’acquisition. La recette Chromium du panneau n’a déclenché aucune requête externe. [Acquisitions](ACQUISITIONS.md)
