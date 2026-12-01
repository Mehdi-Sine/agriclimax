# Exploitation et surveillance

Les reprises se font sur l’édition et le checksum existants en suivant INT-01. Vérifier la révision, le dossier et le manifeste exacts. L’écriture du WebP contrôlé précède celle de l’index. Un échec de projection produit `JOURNAL_PROJECTION_PENDING`. Reprendre une date à la fois après budget d’entrée et confirmation du propriétaire. La procédure historique pour les anciennes dates continue à protéger la cohérence de l’article et des cartes. [Reprise et arrêt d’urgence](../OPTI-01/RUNBOOK.md)

Pour une première reprise du 27, partir du relevé OPTI-01 de 6,33 Mo de bundle et 121 388 o de projection de référence. Fixer au préalable un budget origine de 25 Mo et une seule date. Compter aussi les lectures RPC, entre vérification, publication et contrôle final. Interrompre en cas d’écart ou de nouvelle restriction. L’appel OpenAI est absent du workflow INT-01 de reprise.

## Bilan administratif hebdomadaire

Exécuter depuis un poste avec accès PostgreSQL en lecture. Garder les instantanés dans le même espace privé que les relevés d’exploitation.

```bash
umask 077
psql 'service=climacta_backup' -X -qAt -v ON_ERROR_STOP=1 \
  -f scripts/opti02_snapshot.sql -o snapshot-current.json
python scripts/opti02_weekly.py snapshot-previous.json snapshot-current.json \
  --usage usage-confirmed.json
```

Le fichier d’usage optionnel associe des métriques telles que `cached_egress_bytes` à des objets `{"value":100,"quota":5000000000,"period":"2026-12-01/2026-12-31","scope":"Acta"}`. Utiliser les périodes, unités et quotas confirmés. Sans export, omettre l’option. Documenter les anomalies avec fenêtre, service, chemin et octets. Le rapport fournit deltas observés, projections linéaires à 30 et 365 jours, tailles, index légers, coûts connus et distances aux quotas. Pendant les premiers jours, utiliser le snapshot sans comparaison hebdomadaire.

Joindre le résultat au circuit administratif existant. Ajouter les résultats watchdog et les anomalies de transfert, puis les actions prioritaires selon les seuils de la politique de rétention. La collecte est utilisable manuellement. Son intégration périodique au watchdog et au mail reste à réaliser après validation du format et des accès en lecture.

Premier relevé SQL validé le 1er décembre à 12 h 01 (Paris). Il recense 5 index, 1 095 557 o de projections et 0,511314 € inscrits au ledger sur les sept dates couvertes, pour 12 lignes et aucun coût manquant. Une seconde mesure compatible est requise pour le premier delta.
