# EditorialBriefingBundle — editorial-briefing-1

Schéma canonique strict : `contracts/jsonschema/editorial-briefing-1.schema.json`. Validation Ajv TypeScript avec formats, Python jsonschema depuis le même fichier, puis contrôle des références, empreinte, budget et séparation prévisions/histoire. Chaque objet déclaré refuse les champs inconnus.

Identité : date éditoriale Europe/Paris, timestamp de génération/replay, versions moteur et Almanach, SHA du maître, empreinte complète des lignes climatiques qualifiées, mémoire d'épisodes, édition T31 éventuelle, lot T34, contributions, contexte de nouveauté et pont de signaux. La génération par défaut utilise le dernier timestamp des entrées pour être reproductible ; elle n'antidate pas l'acquisition à la date historique analysée.

Le dossier contient la validité, les faits et comparaisons retenus, la mémoire référencée, la couverture et les diagnostics nationaux. Les diagnostics couvrent J3, J7, J14 et J30, avec J1 en mode EDIT-11. Les autres sections regroupent les candidats, les références aux faits agricoles, l’Almanach, les publications et liens documentaires, les propositions de rédaction et les limites scientifiques.

Chaque fait transporte unité, période, règle, provenance, qualité et fraîcheur. Les séries PRA et observations d'épisodes restent dans l'archive annexe, pas dans le dossier IA. Le dossier référence l'empreinte de cette mémoire et les IDs vérifiables. Le payload brut de toutes les données n'est jamais transmis à un futur modèle.

Limites : 12 candidats, 20 références d'indicateurs, 16 IDs d'épisodes en exemple, 20 publications, 40 liens, 40 fenêtres maximum, 96 KiB JSON compact. L'exemple est un replay du 30 octobre, généré avec des entrées acquises ultérieurement, et non une édition publiée ce jour-là.

Une future IA doit utiliser ce seul dossier comme entrée factuelle bornée ; le moteur T35 doit conserver dossier, modèle, template, timestamp et marquage IA. Aucune API IA n'est intégrée ici.
