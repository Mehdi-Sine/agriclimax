# Sauvegarde patrimoniale et restauration

La procédure Windows d’OPTI-01 reste la procédure de sauvegarde. Réutiliser le service libpq, PostgreSQL 17, une destination BitLocker, la copie chiffrée indépendante, Git bundle et les scripts de calcul SHA-256. Le snapshot SQL OPTI-02 permet d’exporter les métadonnées sans télécharger le bucket. [Procédure et preuve de restauration OPTI-01](../OPTI-01/SAUVEGARDE.md)

- Exporter schémas, fonctions, migrations, données PostgreSQL et horaires cron. Exclure Vault, le contenu des appels réseau et les définitions de jobs susceptibles de contenir des secrets. Inspecter le dump sur volume chiffré avant diffusion.
- Entre deux sauvegardes, comparer les manifests par clé, taille, ETag et horodatage. Réutiliser les objets vérifiés inchangés. Copier uniquement les nouveaux objets ou les versions révisées, dans un répertoire de génération distinct pour les pointeurs mutables. Resceller l’ensemble visible pour la génération.
- Encadrer la collecte avec les révisions d’archives et des pointeurs avant et après copie. Retraiter les changements intervenus pendant la fenêtre. Restaurer les métadonnées Storage via API et les configurations planifiées à l’arrêt avec des URLs simulées.
- Tester une révision historique et une révision récupérée, les 713 PRA, un masque et sa preuve, les secrets réinjectés via leur gestionnaire et l’accès au bucket privé. Mesurer RPO et RTO et vérifier les empreintes des objets restaurés.

## Essais isolés

- OPTI-01 a restauré une archive du 27 et 713 identifiants de recette dans PostgreSQL 17, et a vérifié trois objets isolés.
- OPTI-02 a restauré un dump logique de 1 264 613 o depuis un schéma de recette dans une base neuve PostgreSQL 17.12 avec PostGIS 3.5.2, accessible uniquement par socket Unix privé. Le schéma contient une fonction de hachage, un index GiST, les deux réponses d’archive publiques en révision 2 et les 713 géométries PRA publiques non vides en SRID 4326. Les SHA des articles et des géométries sont identiques avant et après `pg_restore --exit-on-error --single-transaction`. [Preuve machine](evidence/restore-sample.json)
- Les 15 WebP publics des 28 novembre au 1er décembre (605 078 o) ont été copiés avec leurs clés de révision dans une seconde arborescence et chaque SHA vérifié avec `opti01_objects.py verify`.

L’exercice PostgreSQL porte sur un schéma de recette et des données réelles de restitution. Le dump hébergé complet, la procédure Windows de bout en bout et la restauration des objets scientifiques, des rôles et des extensions gérées restent à vérifier.
