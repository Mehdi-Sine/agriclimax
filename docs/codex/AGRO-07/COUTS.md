# Coûts et volumétrie

La route Analyse calcule le mois et filtre en mémoire un référentiel statique. Le détail de la production est rendu côté serveur seulement quand `saison` sélectionne une entrée accessible. Le module du calendrier n’exécute aucune requête Supabase. Les clics vers les cartes utilisent les routes et contrôles de couverture déjà en place.

Le rejeu a transféré 263 642 octets de corps JSON via les 13 requêtes publiques consignées. Le chiffre mesure le contenu décodé reçu et ne reconstitue pas la facturation réseau ou les lectures internes aux services publics. Il représente une recette manuelle ponctuelle.

L’intégration n’ajoute ni écriture de stockage distant, ni tâche planifiée, ni cache applicatif, ni appel OpenAI. Le trafic des cartes dépend de la consultation effective des liens.
