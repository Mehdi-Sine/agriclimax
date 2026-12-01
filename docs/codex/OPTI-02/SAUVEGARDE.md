# Sauvegarde patrimoniale et restauration

La procédure Windows d’OPTI-01 reste la procédure de sauvegarde. Réutiliser le service libpq, PostgreSQL 17, une destination BitLocker, la copie chiffrée indépendante, Git bundle et les scripts de calcul SHA-256. Le snapshot SQL OPTI-02 permet d’exporter les métadonnées sans télécharger le bucket. [Procédure et preuve de restauration OPTI-01](../OPTI-01/SAUVEGARDE.md)

- Exporter schémas, fonctions, migrations, données PostgreSQL et horaires cron. Exclure Vault, le contenu des appels réseau et les définitions de jobs susceptibles de contenir des secrets. Inspecter le dump sur volume chiffré avant diffusion.
- Entre deux sauvegardes, comparer les manifests par clé, taille, ETag et horodatage. Réutiliser les objets vérifiés inchangés. Copier uniquement les nouveaux objets ou les versions révisées, dans un répertoire de génération distinct pour les pointeurs mutables. Resceller l’ensemble visible pour la génération.
- Encadrer la collecte avec les révisions d’archives et des pointeurs avant et après copie. Retraiter les changements intervenus pendant la fenêtre. Restaurer les métadonnées Storage via API et les configurations planifiées à l’arrêt avec des URLs simulées.
- Tester une révision historique et une révision récupérée, les 713 PRA, un masque et sa preuve, les secrets réinjectés via leur gestionnaire et l’accès au bucket privé. Mesurer RPO et RTO et vérifier les empreintes des objets restaurés.

OPTI-01 a restauré une archive du 27 et 713 identifiants de recette dans PostgreSQL 17, et a vérifié trois objets isolés. Le dump hébergé complet, la procédure Windows de bout en bout et la restauration PostgreSQL/PostGIS/Storage de la révision du 1er décembre restent à effectuer.
