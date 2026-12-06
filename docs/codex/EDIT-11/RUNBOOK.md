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

## Déploiement et première édition autorisée

Le propriétaire a validé le principe de la ligne éditoriale. AGRO-10 traitera l’enrichissement agroclimatique. Les opérations suivantes restent soumises à l’autorisation d’écriture et d’appel en production.

1. Fusionner manuellement la PR #130 après validation du dernier commit. Déployer l’application et appliquer les deux migrations EDIT-11 avec le circuit Supabase habituel. Vérifier en lecture seule que la RPC mémoire répond au rôle service_role et que la projection OPTI-03A est servie.
2. Relire le diff exact des quatre révisions, puis utiliser --stage-reviewed pour enregistrer chaque révision autorisée. Vérifier l’ID et le checksum du retour et publier sa projection avec la commande ci-dessus. Vérifier la révision sur le domaine public et le lien de retour depuis Cartes. [Diffs exacts](DIFF-RECUPERATION.md)
3. Pour la prochaine édition nocturne autorisée, utiliser la cadence habituelle. Après fusion du correctif d’activation, une variable Actions absente, vide ou à `true` active EDIT-11. Seule la valeur explicite `false` désactive le moteur. Retirer cet interrupteur après la première édition nocturne V11 vérifiée en production et la clôture de sa fenêtre de retour arrière. Le verrou d’édition fait foi. Dans l’option d’exécution supervisée ci-dessous, utiliser le snapshot déjà gelé et déclencher seulement si le registre ne contient aucune tentative payante pour cette date. Une tentative qui a déjà commencé appelle le circuit de reprise, sans réémission.
4. Contrôler le reçu unique, le modèle, le coût, la révision, le titre, les cartes et le secours. Comparer les lectures de bundles et les octets de projection avec les relevés OPTI-03A. En cas d’écart, positionner la variable sur `false` avant la préparation suivante. Un dossier de tentative reste rejouable avec la mémoire déjà enregistrée.

Pour une exécution supervisée autorisée et uniquement sur le snapshot gelé de la date, sans acquisition supplémentaire :

```bash
gh workflow run operational-journal.yml --ref main \
  -f stage=run -f edition_date="$date" \
  -f generation_only=true -f authorized_snapshot="$snapshot_id"
```

Le mode generation_only laisse le résultat en revue. Vérifier ensuite la projection selon la procédure existante. Éviter de lancer ce mode et la génération normale en parallèle. Le verrou reste une protection contre un démarrage concurrent.

## Statut du 1ᵉʳ et du 6 décembre

Le 1ᵉʳ décembre, le registre relie la tentative au secours de révision 2 et le domaine public sert ce même secours. Le brouillon IA d’origine a un statut stocké rejeté, mais passe le validateur actuel sans retouche. Après autorisation, utiliser la commande existante pnpm editorial:nightly revalidate avec la date, l’identifiant 96f7e5961c9b5e0043238d16ae24d766ea293d41ce1d8f8bac2d23bba3986720 et le checksum c33c588f87059e7b37e79f2da1e2041e60c352fe1faa1622012a2afc30316df6. [Domaine public](https://agriclimax.vercel.app/journal?date=2026-12-01) · [Procédure de revalidation](../EDIT-10/README.md)

Le 6 décembre, le registre et le domaine public désignent le même secours de révision 2. Le brouillon IA 772d3668c1e4e414476879f3b4313dc8ca114dc067e1e161a881a901b5484a4e échoue avec PRODUCTION_REFERENCE et AGRONOMIC_QUESTION_SCOPE. Il faut une reprise ciblée si l’on veut publier son texte IA. La RPC des 2 au 5 décembre refuse cette date. Le reçu d’origine indique 0,040466 €. [Domaine public](https://agriclimax.vercel.app/journal?date=2026-12-06)
