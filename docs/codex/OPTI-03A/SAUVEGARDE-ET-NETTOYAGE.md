# Sauvegarde et nettoyage ciblé

## Preuve de restauration et ordre de décision

Le cycle natif associé au dossier du 30 novembre représente 162 961 439 octets. Ses 282 objets ont été exportés puis rétablis dans une arborescence locale isolée, sous leurs clés exactes. Les SHA-256 sont identiques, la liaison est valide et les 70 entrées de l'index restauré renvoient à des objets présents de taille et de SHA conformes. Ce test porte sur le sous-arbre Storage du cycle. Le rejeu complet de l'application avec le dossier gelé et la sauvegarde indépendante du propriétaire restent à valider. [Résultat](evidence/restauration-30.json) · [Clés et empreintes](evidence/restauration-30.sha256.ndjson)

Les correspondances ETag/taille aboutissent à 36 paires de masques par cycle lourd, avec un ensemble racine commun. Les 72 paires ont la même empreinte SHA-256 calculée sur les objets lus, pour 62 046 934 octets de copies natives. Le partage requiert une résolution explicite de la référence et une vérification d'intégrité. Le lecteur actuel résout le chemin sous le préfixe du cycle lorsque `layout=cycle`. Il faut donc conserver les copies tant qu'un lecteur en production dépend du préfixe. L'identité des octets ne suffit pas à autoriser la suppression. [Preuve du 1er décembre](evidence/masques-01.json) · [Résolution des index](../../../apps/web/lib/server/forecast-index.ts)

Le cycle natif récent du 1er décembre reste en ligne. Le candidat principal est le cycle du 30 novembre une fois retiré de l'exploitation quotidienne. Pour permettre un archivage hors ligne, garder les agrégats PRA, les éditions et les publications de cartes, préserver la liaison authentique et l'index, puis définir un mode de restauration qui remet les clés avant le rejeu du dossier gelé. Tester le chemin historique, les références de reprise et les dépendances serveur avant autorisation. Le troisième groupe, 260 octets, n'apporte pas de gain significatif.

| Scénario | Gain brut | Condition |
|---|---:|---|
| Cycle du 30 novembre, sous-arbre complet | 162,96 Mo | Sortie de la fenêtre active, restauration indépendante et rejeu applicatif concluants |
| Copies de masques natives à terme | 62,05 Mo maximum | Résolution d'un objet partagé et recette des chemins scientifiques |
| Anciens candidats | 0,199 Mo maximum | Validation des références et des artefacts de reprise |
| Gain autorisable aujourd’hui | 0 Mo | Manifeste inchangé, aucune suppression |

Les 31,02 Mo de copies du cycle du 30 sont inclus dans son volume brut et ne s'additionnent pas. À stock initial constant, un retrait de 162,96 Mo laisserait 696,78 Mo. Pour libérer 160 Mo nets dans ce scénario, index, WebP et autres ajouts ne doivent pas dépasser 2,96 Mo au total. Comparer à l'inventaire exact après reprise. Une augmentation du stock peut retirer cette marge.

Le workflow nocturne existant emploie `--retain-within-budget`. Il peut retirer un groupe plus ancien de plus de 36 heures lorsque le nouveau cycle dépasserait la garde. Cette politique préexistante doit être rapprochée du manifeste avant d'autoriser une future purge. OPTI-03A n'a ni déclenché ni modifié le workflow pour le Journal du 2 décembre. [Workflow opérationnel](../../../.github/workflows/operational-journal.yml)

## Commande Windows

Sur un volume BitLocker, utiliser PowerShell 7.4+, PostgreSQL client 17, Git, rclone et Python 3.11+. Configurer une seule fois le service libpq de lecture `climacta_backup` et le profil S3 rclone de lecture `supabase-private`, avec les secrets hors du dépôt. Le service libpq est nécessaire au dump logique et permet de rester indépendant du connecteur de consultation. [Configuration Windows](../OPTI-01/SAUVEGARDE.md#opti-01a--poste-windows)

```powershell
# Plan seul, aucune connexion ni écriture
pwsh -File scripts/opti03a_backup.ps1 -Destination 'D:\Climacta\OPTI-03A'

# Sauvegarde complète, vérification et restauration locale des clés
pwsh -File scripts/opti03a_backup.ps1 -Destination 'D:\Climacta\OPTI-03A' -Execute
```

Pour limiter la copie aux objets d'un cycle, ajouter `-ObjectPrefix 'forecast-native/v1/1ce3c7a6ba89579ec626cf2d9e0b3937a05865df25f340b05a415d9c606f3417/'`. Le dump reste intégral. Le script compare les inventaires avant et après copie, scelle les fichiers et restaure les objets dans une seconde arborescence locale pour relire leurs SHA-256. Pour inclure une restauration PostgreSQL transactionnelle, préparer un service local isolé `climacta_restore_isolated` et un TOC revu, puis ajouter `-RestoreToc 'D:\Climacta\toc-reviewed.txt'` lors de l'exécution vers un nouveau répertoire. Vérifier la destination du service avant l'exécution. Copier l'ensemble scellé sur un deuxième support chiffré contrôlé par le propriétaire.

Le manifeste final ne peut contenir que des objets restaurés et jugés retirables. Le script Windows produit les preuves et ne génère ni n'applique une autorisation de suppression. Une fois les dépendances, sauvegardes et candidats approuvés, préparer le manifeste au format OPTI-02 et utiliser sa simulation en premier.

```powershell
python scripts/opti02_cleanup.py manifeste-final.json inventaire-courant.ndjson 'D:\Climacta\OPTI-03A\objects'
Get-FileHash manifeste-final.json -Algorithm SHA256
```

La simulation et l'orchestration ont été exercées avec PowerShell 7.4 sur Linux, un profil rclone local et des commandes PostgreSQL simulées. La copie et la vérification d'empreinte ont utilisé les outils réels. Le dump et la restauration PostgreSQL réels exigent le service libpq du propriétaire et la cible isolée.
