# Préparation du nettoyage

Stock mesuré de 859 744 584 o. Atteindre strictement moins de 700 Mo exige de libérer **au moins 159 744 585 octets nets** à stock constant. Le total des prévisions natives (338,43 Mo) constitue un plafond de stock, avec un gain admissible actuellement de **0 o**. [Manifeste](evidence/cleanup-manifest.json) · [Inventaire](INVENTAIRE.md)

1. Exporter le stock privé. Dans `forecast-native`, grouper par cycle et empreinte. Examiner les liaisons de cycle, les dépendances des masques et les épingles exactes dans les dossiers gelés. Dans `candidates`, rapprocher chaque objet des registres, rapports, branches et reprises.
2. Pour chaque objet, documenter sa classe, sa reconstructibilité et ses références. Une taille et un ETag communs servent à présélectionner des doublons. Vérifier les SHA-256 et la résolution du chemin exact avant de déclarer un doublon supprimable.
3. Sceller la copie des objets candidats et démontrer la restauration de chemins exacts dans un bucket isolé. Dans `objects` inscrire `key`, `bytes`, `etag`, `updated_at`, `reason`, `dependency_evidence`, `sha256` et `restore`. Le gain est la somme des seuls objets approuvables encore présents.
4. Durant une fenêtre sans écritures ni reprise sur les candidats, relire les racines et les métadonnées. Faire valider au propriétaire le SHA-256 exact du manifeste, le projet du profil rclone et la fenêtre. La comparaison au relevé privé ne constitue pas un verrou transactionnel sur Storage.
5. Simuler avec `python scripts/opti02_cleanup.py cleanup.json inventory.ndjson /copie/objects`. Une exécution future exige `--remote supabase-private --execute SHA256_APPROUVÉ`. Le script vérifie les fichiers de sauvegarde et l’identité des objets avant la première suppression. Chaque appel cible une clé. En cas d’interruption, refaire l’inventaire et la simulation avant toute reprise.
6. Réinventorier, vérifier le Journal, Cartes et les références scientifiques. Restaurer si nécessaire en copiant l’objet approuvé sous sa clé exacte et en relisant son SHA.

Aucune clé n’a passé tous les contrôles de dépendance et de sauvegarde au 1er décembre. Le manifeste vide sert de résultat machine. Aucun mécanisme de purge planifiée n’est activé.
