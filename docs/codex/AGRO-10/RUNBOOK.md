# Rejeu supervisé

La branche ne change aucune exécution de production. Aucun nouvel interrupteur. Aucun appel réseau dans le rejeu. Utiliser Node 22 ou 24 et pnpm 10.0.0, dépendances du verrou installé.

1. Dans un espace privé hors Git, préparer par date le JSON exact de l’archive originale et un fichier voisin portant le suffixe supplémentaire .memory contenant le tableau recent de cette date. Utiliser les lectures serveur existantes edition_context, archive_read, recent. Suivre supersedes en cas de secours ou de revalidation. Conserver l’ordre des clés pour les empreintes. Ne jamais déposer les entrées, les reçus ou les secrets dans la PR.
2. Depuis la racine, lancer les commandes ci-dessous. Le script accepte plusieurs chemins explicites. Le rapport contient les faits proposés et doit être relu avant partage.
3. Comparer les rangs, périodes, identifiants, facteurs, profil des cartes et bornes. Arrêter si une référence manque, si un dossier est refusé, si la simulation échoue ou si la borne dépasse 0,105873 €. Le profil actuel accepte au maximum un appel quotidien. Le rejeu n’en fait aucun.

```sh
pnpm --filter @agriclimax/web exec vitest run features/agronomic-situations/model.test.ts
pnpm typecheck
pnpm editorial-ai:typecheck
pnpm lint
pnpm test
python scripts/quality/security.py
cd apps/web
node --conditions=react-server --import tsx features/editorial-ai/agro10-replay.ts /chemin/prive/orig*.json
```

Après décision explicite, préparer une modification revue de la préparation nocturne avant gel du briefing, avec la même mémoire que celle du comité. Comparer en parallèle hors génération puis valider le secours, les projections légères, les 713 PRA et les garde-fous EDIT-13D. Conserver les acquisitions, le watchdog, OPTI-01 à 03 et la consultation inchangés. Aucun branchement à la lecture. Revenir au constructeur existant en annulant le raccord si une vérification échoue. Pour cette PR, il suffit d’arrêter le rejeu.
