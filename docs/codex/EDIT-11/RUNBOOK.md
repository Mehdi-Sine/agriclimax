# Recette et activation

Le travail part de main à 2063a09, qui inclut OPTI-03 et OPTI-03A. UX-02B est fusionnée via la PR 86 et AGRO-09 via la PR 123. Les vraies archives de décembre contiennent des situations admises, ce qui vérifie que l’enrichissement était effectif pour ces éditions. La lecture des variables Actions par l’intégration a répondu HTTP 403. La valeur de configuration actuelle n’a pas été vérifiée indépendamment.

## Reprise des articles

Les quatre sources sont identifiées ci-dessous. Préparer la révision dans une sortie privée. Les commandes de préparation n’écrivent rien dans Supabase et ne contactent pas OpenAI.

```bash
while read -r date id checksum; do
  NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx \
    scripts/edit11_recovery.ts "$date" "$id" "$checksum" "work/edit11/recovery/$date" || break
done <<'REJEUX'
2026-12-02 2a931966d4b8a3907969281ae8e8056ec5f8a3263c74b17ae521176396627313 3acc462c9de2b70a96e8f588556f2268d0462433d33e1ab7aec20b9758adcd2f
2026-12-03 0a1601f16b3dfdd3868f389726444890e403bea60bb7f40c26240ef0e4dedb55 a4131c0e9c3f266bacc83be714b5fe02e7c1e957f9f3943deb3ee30ef1c76e90
2026-12-04 b1128b2ac1ad9f14059863ff34256aab5fb21a516b8e08f35537663be11b4515 e634950f4dd0207e16b937d0c2620f46c51a1ab269772082a3a80942c7ba0fc5
2026-12-05 1a7aaba4b875adc3e71541d5b150991a5e3c094e1e7cf8e73db298d8ab6896aa a1b26100250acd3249b0e294db283d8c5dc3f8199786485836db98665ce82495
REJEUX
```

Lire changes.json et candidate.json pour chaque date. Vérifier les suppressions, le titre, le chapeau, l’article, les cartes, l’attribution et la mention de revue. Les sorties privées ne doivent pas être publiées avec la PR.

Après review, migration testée et déployée, relancer la même commande par date avec l’argument final --stage-reviewed pour enregistrer la copie immuable. La RPC vérifie la source et le périmètre des modifications. Elle refuse une date déjà publiée au registre. Après contrôle de l’identifiant et du checksum, la projection expérimentale peut être publiée avec la commande ci-dessous, en passant l’identifiant candidat produit par la commande, puis contrôlée sur le Journal daté. Le brouillon rejeté, le secours et le reçu restent consultables dans leurs archives respectives.

```bash
NODE_OPTIONS=--conditions=react-server apps/web/node_modules/.bin/tsx \
  scripts/int01_maps.ts publish-experimental "$candidate_id"
```

## Activation progressive

Déployer les migrations après recette SQL. Conserver AGRICLIMAX_EDIT11_ENABLED absent ou sur false pendant la revue. Relire les cinq maquettes avec le propriétaire. Une fois la ligne approuvée, activer sur une première édition autorisée, vérifier le reçu, la sélection des cartes, la navigation et la projection, puis suivre les rejets et la volumétrie sur une semaine. Pour revenir au chemin précédent, retirer la variable avant la préparation de la prochaine édition. Une tentative déjà commencée se rejoue avec son dossier archivé et sans nouvel appel.

## Verdicts

| Décision | Verdict |
|---|---|
| Fusion technique | NO-GO jusqu’aux checks Quality et Security audits et recette SQL et navigateur de la branche |
| Récupération historique | GO pour la préparation hors ligne des quatre révisions. NO-GO pour l’écriture et la projection avant revue, migration et recette |
| Activation de la ligne | NO-GO jusqu’à l’accord du propriétaire et à la qualification des comparaisons, des cartes et de la fraîcheur sur la recette opérationnelle |
