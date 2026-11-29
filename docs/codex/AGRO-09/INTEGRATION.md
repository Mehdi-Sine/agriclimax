# Intégration quotidienne

Le raccordement se situe dans `prepareDossier`, après les calculs et la constitution des faits du briefing. Les archives ERA5-Land déjà lues pour le dossier alimentent `historicalWheatInputs` et `calculateQualified`. Les déclarations RPG sont résolues par l’index des fichiers embarqués. L’exécution appelle ensuite `plansFor`, `evaluateSituation`, `regionalGroups` et `editorialSelection`. Le supplément validé est inclus dans le snapshot du jour, puis transmis au circuit existant de génération, archivage et projection.

| Acquis | Usage dans le Journal |
| --- | --- |
| AGRO-02 et AGRO-03 | Les contributions validées du registre, les calculs descriptifs déjà qualifiés et les références d’Analyse restent mobilisables via les voies existantes. |
| AGRO-04 | Le référentiel officiel de 713 PRA fournit le libellé et le support. La prévisualisation territoriale expérimentale conserve son circuit isolé. |
| AGRO-05 et AGRO-06 | Les synthèses descriptives `agro_field` et leurs liens Analyse restent disponibles. La séquence humide et le gel météorologique alimentent désormais les rapprochements exacts. |
| AGRO-07 et AGRO-08B | Les déclarations historiques RPG, les fiches de sensibilité admises et les calendriers indicatifs compatibles sont représentés séparément. L’Almanach continue d’éclairer les questions saisonnières. Les historiques de stade restent des repères d’Analyse. |
| Associations et modèles | Le raccordement quotidien initial évalue `cereal-wet-sowing` et `cereal-frost`. Le remplissage du grain, le semis de fin d’été et les organes verts de la vigne demandent une fenêtre éditoriale applicable qui reste à qualifier. Les cinq fiches restent consultables dans Analyse. Les candidats prairies, pommier et bovins, les pilotes phénologiques et les calculs FAO 56 restent hors du Journal. |

La fenêtre humide est constituée des sept journées UTC jusqu’à la dernière date historique qualifiée du dossier. Le gel des céréales utilise la dernière journée UTC. La première mise en service s’appuie exclusivement sur la réanalyse. Le rapprochement avec les prévisions exigerait un fait local qualifié et une validation de bout en bout du cycle. Les opérations d’acquisition, la commande nocturne et les contrôles de publication restent ceux d’OPS.
