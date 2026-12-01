# Décision d’architecture · OPTI-02

**Décision du 1er décembre 2026.** Conserver GitHub Actions, Vercel, PostgreSQL, PostGIS et Supabase Storage. Publier les projections dans le bucket Supabase privé existant. Le retour à Free dépend des mesures, de la restauration et de l’échéance affichée sur le compte.

## Architecture en service

```mermaid
flowchart LR
  MF["Météo-France"] --> ACT["GitHub Actions · ordonnancement et reprise"]
  CDS["Copernicus · ERA5-Land"] --> ACT
  ACT --> PY["Python · calcul et qualification"]
  PY --> PG["Supabase · PostgreSQL et PostGIS"]
  PY --> ST["Supabase Storage · archives et masques privés"]
  PG --> CR["Watchdog · pg_cron et pg_net"]
  CR --> ACT
  PG --> ED["Production éditoriale · dossier gelé"]
  ST --> ED
  ED --> AI["OpenAI · appel payant unique"]
  AI --> ED
  ED --> PG
  ED --> ST
  PG --> NX["Vercel · Next.js"]
  ST --> NX
  NX --> WEB["Navigateur · Journal, Cartes et Analyse"]
```

GitHub porte le code et les exécutions. PostgreSQL conserve le registre, les références et l’archive éditoriale, Storage conserve les objets scientifiques et les rendus immuables. Les géométries publiques stables sont déjà servies par Next depuis `public/maps`. Le watchdog est une tâche SQL. La liste des Edge Functions était vide lors d’OPTI-01. Le mail utilise les états du pipeline et une sonde publique distincte. Les dépendances optionnelles incluent la recette locale et l’adaptateur S3, sans rôle dans l’exploitation initiale. [Audit](AUDIT.md) · [Architecture](ARCHITECTURE.md)

```mermaid
flowchart LR
  A["Acquérir et calculer"] --> B["Conserver et référencer"]
  B --> C["Produire et publier"]
  C --> D["Index éditorial + WebP vérifiés"]
  D --> E["Journal · rendu léger"]
  B --> F["Cartes et Analyse · à la demande"]
  E --> F
  B --> G["Archives antérieures · secours"]
  G --> E
```

| Complexité constatée | Utilité et risque | Simplification |
|---|---|---|
| Découverte de l’édition, liste d’archives et sonde peuvent consulter le même registre | La disponibilité et les révisions doivent rester fraîches | Grouper les lectures concurrentes et cibler une date dans l’API. Conserver le registre comme autorité. |
| Les dates historiques sans projection peuvent lire des bundles pour valider leur accès | Le contrôle protège la cohérence des cartes et des révisions | Rétroalimenter par date et par identifiant. Réserver toute évolution du catalogue à une validation ultérieure. |
| Cache HTTP, cache de processus et cache Storage enregistrent des métriques différentes | Le cache Storage compte toujours en egress Supabase lors d’une lecture en amont | Utiliser les URL immuables au CDN et réutiliser l’index pour les réponses conditionnelles. |
| Watchdog, rattrapage manuel et budget éditorial ont des rôles proches | Ils protègent des pannes différentes, notamment un appel au statut incertain | Conserver verrous et états. Réutiliser le workflow INT-01 pour la projection. |
| Masques copies entre racine et cycles et checkpoints GitHub temporaires | Leur provenance ou les références historiques peuvent diverger | Vérifier SHA et graphe avant toute décision de rétention. |

## Exploitation et décision de plan

L’adaptateur S3 reste dormant. Le bucket privé Supabase demeure l’origine des publications. Le support Windows du propriétaire sert aux sauvegardes et à la restauration. Le pipeline quotidien reste sur GitHub Actions.

Les scénarios de stockage ou d’hébergement alternatifs étudiés dans OPTI-01 sont caducs. Le propriétaire décide du changement de plan après sept à quatorze jours d’observation après activation des changements OPTI-02 et validation des conditions. [Décision Free](../OPTI-02/RETOUR-FREE.md)
