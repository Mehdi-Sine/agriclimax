# Nettoyage exécutable

Le manifeste final comporte zéro objet admissible. SHA-256 `84ec66b847f8b2f63e172da6fc1023a09b31f847eeb68cd359e0994d9e4219df`. Les preuves actuelles maintiennent les trois groupes natifs et les révisions associées. Les 11 objets `candidates/` représentent au plus 198 934 octets en OPTI-02 et exigent une vérification des promotions et des artefacts de reprise. Les 36 correspondances taille/ETag de masques pourraient couvrir au plus 62 046 934 octets, sous réserve d'identité SHA et de résolution du même objet par tous les lecteurs. [Manifeste](evidence/cleanup-manifest.json) · [Empreinte](evidence/cleanup-manifest.sha256) · [Inventaire OPTI-02](../OPTI-02/INVENTAIRE.md)

En PowerShell depuis le dépôt, exécuter la simulation contre un inventaire récent et un répertoire de sauvegarde vérifié.

```powershell
Get-FileHash docs/codex/OPTI-03/evidence/cleanup-manifest.json -Algorithm SHA256
python scripts/opti02_cleanup.py docs/codex/OPTI-03/evidence/cleanup-manifest.json storage-inventory.ndjson D:/Sauvegarde/objects
```

Pour un futur candidat, déposer la clé exacte, la taille, l'ETag et la date d'inventaire, la preuve de retrait, les dépendances, le SHA et le résultat de restauration à la clé exacte. Le chemin de sauvegarde correspond au répertoire de base suivi de la clé. Après accord explicite du propriétaire sur l'empreinte du futur manifeste et restauration vérifiée, revérifier l'inventaire courant et donner au script le profil rclone et le SHA approuvé via `--remote` et `--execute`. Jusqu'à cette décision, le rapport hebdomadaire sert à l'examen manuel des candidats.
