# Recette EDIT-11A · 6 décembre 2026

Le propriétaire a validé le principe de la ligne éditoriale. AGRO-10 traitera l’enrichissement agroclimatique. La recette EDIT-11A s’est déroulée sans appel OpenAI, sans acquisition et en lecture seule sur les environnements distants.

## SQL · GO

Le script tests/task36/run-ledger.sh a exécuté les migrations sur PostgreSQL 17 isolé avec les tables, les contraintes et les rôles du registre. Le test ajouté refuse le 6 décembre, un mauvais checksum source, une archive mal sérialisée ou au checksum falsifié, les chemins hors périmètre et dupliqués, la suppression d’un fait national et la réécriture de texte. Il valide deux enregistrements successifs avec service_role, le contenu exact des archives source et candidate après écriture, le montant nul de la reprise ainsi que le refus d’accès aux rôles publics.

Le test complémentaire dans PostgreSQL isolé via PGlite utilise les quatre vraies paires archive et révision. Il confirme l’idempotence, la conservation de chaque source, le refus sur checksum candidat falsifié, en arrêt d’urgence et sur une date déjà publiée. La mémoire y respecte la borne et l’antériorité des dates.

## Navigateur · GO

Chromium a vérifié la preview du Journal du 6 décembre à 390 et 1440 px, avec six références de vignettes dans le carrousel, les archives, les liens des cartes et les entrées Journal, Cartes du jour, Analyse et Aide et documentation. Le rendu HTTP 200 et l’absence de débordement horizontal ont été vérifiés. [Preview technique](https://agriclimax-git-codex-edit-11-mehdi-sines-projects.vercel.app/journal?date=2026-12-06)

## Moteur et exclusions · GO en simulation

Le test du commutateur vérifie zéro lecture de la RPC lorsque la variable est false et une lecture privée bornée lorsqu’elle vaut true. Préparation et génération utilisent ce même contrôle. L’étape qualify expose la présence et la taille de la mémoire, ainsi que l’admission budgétaire du dossier sans cartes. Les cinq simulations opérationnelles font chacune un appel au fournisseur simulé. Le rejeu idempotent le ramène à zéro appel supplémentaire. Les secours ont passé la validation sur les six dossiers du 1ᵉʳ au 6 décembre.

Le rejeu du dossier compact sur ces six dates transmet uniquement les faits et les candidats qualifiés du briefing. Il écarte les comparaisons non comparables ou insuffisantes. Ni normale non qualifiée ni instantané Météo-France ponctuel non admis ne devient un fait. Les fenêtres glissantes ne deviennent pas des révisions de prévision.

## Budget et transferts

La preview et la production ont rendu les mêmes octets et les mêmes SHA-256 pour la projection légère du 6 décembre (42 563 octets), la vignette WebP (38 382 octets) et la carte à 713 PRA (996 718 octets). Ce relevé compare les réponses HTTP sur le même secours, avec un MISS CDN de chaque côté. Il ne mesure pas directement les octets facturés par Supabase.

La borne maximale sur les six dossiers est de 0,103477 € avec dix cartes, pour un plafond de 0,105873 €. Le 6 décembre, le dossier fournisseur compact fait 34 354 octets avant le dossier des cartes, contre 65 940 octets pour le chemin précédent. Le JSON de mémoire simulée contient 8 175 octets sur 14 dates. Ce résultat porte sur la taille du dossier et une borne prudente de la requête, distinctes du coût réellement facturé.

Le chemin public de lecture n’est pas modifié par EDIT-11A. La préparation V11 substitue une réponse bornée de mémoire à la lecture intégrale des archives publiées. La génération ajoute une lecture de la même RPC, soit environ 16,4 ko au total pour les deux lectures dans le rejeu du 6 décembre, avant en-têtes et compression. Aucun bundle scientifique supplémentaire n’est requis par ces lectures. Le trafic facturé et le coût réel du fournisseur avec V11 activé seront observables à la première édition autorisée. [Mesures EDIT-11](COUTS-ET-PERFORMANCES.md)

## Audit de la chaîne de vérification

Le premier audit Python du 6 décembre signale 30 avis pour filelock 4.2.1 dans les dépendances des outils Quality. Le verrou de ces outils passe à 4.3.0, qui couvre les versions corrigées indiquées. Le changement porte sur le fichier de dépendances des outils Quality.

## Décision de mise en service

GO pour la recette isolée et la revue de fusion, sous réserve de Quality et Security audits verts sur le dernier commit. GO pour préparer la première édition supervisée à un appel. Les écritures et le lancement restent soumis à autorisation. [Déploiement, reprise et activation](RUNBOOK.md)
