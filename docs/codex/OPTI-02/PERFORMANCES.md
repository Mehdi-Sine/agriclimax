# Performances avant et après

| Indicateur | Valeur initiale | Dernière mesure | Gain | Objectif | Statut et preuve | Action restante |
|---|---:|---:|---:|---:|---|---|
| PostgreSQL | ≈205 Mo historiques | 207,05 Mo | Hausse ≈2 Mo | <350 Mo | Sous cible, SQL | Suivre la croissance |
| Storage | ≈828 Mo historiques | 859,74 Mo | Hausse ≈32 Mo | <700 Mo | Au-dessus, métadonnées | Dépendances et sauvegarde |
| Objets | ≈1 487 | 1 526 | +39 environ | — | Mesuré | Ventiler la croissance |
| Cached egress | Alerte 13,44 Go | Indisponible | Indisponible | <3 Go/mois et −75 % | Non vérifié | Export par projet et fenêtre comparable |
| Uncached egress | Indisponible | Indisponible | Indisponible | <3 Go/mois | Non vérifié | Export séparé |
| Vercel Function Storage | Alerte 10 Go | Indisponible | Indisponible | <7 Go | Non vérifié | Export Vercel par déploiement |
| LCP mobile | OPTI-01 2,19 s médiane locale, froid indexé | Indisponible en production | Indisponible | <2,5 s | Rejeu OPTI-01 uniquement | P75 froid et chaud |
| Requêtes WebP identiques et simultanées | 2 GET origine sur deux demandes | 1 GET simulé, y compris au nouvel essai | −50 % sur ce cas | 1 par groupe | Test automatisé, une instance | Compter les GET origine à trafic comparable |
| Ledger OpenAI | Objectif d’un appel quotidien | Une ligne de coût positif sur chacune des cinq dates | — | 1 appel/jour au plus | Ledger, 0,340120 € sur la fenêtre | Rapprocher de l’usage OpenAI |
| Couverture, données et UX | 713 PRA contractuelles | Recette ciblée | Indisponible | Couverture et UX conservées | Contrats hors du patch web | Recette globale isolée |

Mesure HTTP de départ, une requête par date vers l’API publique, sans contrôle du CDN ni acquisition de métriques navigateur. TTFB 8,236 / 1,193 / 1,023 / 1,124 / 0,753 s du 27 novembre au 1er décembre. Corps 41 343 / 43 364 / 42 736 / 49 771 / 41 508 octets. L’échantillon ne mesure ni LCP, ni la durée d’affichage de l’article, ni les lectures Storage derrière Vercel.

Sur le Journal public du 1er décembre, une visite par largeur a relevé 2,368 s à 390 px, 0,720 s à 768 px et 0,888 s à 1 440 px pour le LCP observé au chargement. Le débit, le CPU et le cache CDN étaient non contrôlés. Cette mesure ponctuelle sert à la recette d’affichage, la cible LCP du profil de référence reste non vérifiée.

Reprendre le profil OPTI-01 390 × 844, CPU ×4, latence 150 ms et 1,6 Mbit/s. Comparer les mêmes éditions et les mêmes assets aux trois tailles, au moins cinq paires par état sur fixture locale avant sondage ciblé en production. Fixer la région et distinguer navigateur neuf, CDN et instance. Exporter HAR épuré, TTFB, LCP p75, apparition du chapeau, événements de chargement des vignettes, octets et requêtes web, GET Storage et RPC, lectures des bundles, et traces par fonction avec mêmes dépendances. Une réponse WebP à SHA et un titre visibles ne qualifient pas seuls le parcours. [Protocole OPTI-01](../OPTI-01/PERFORMANCES.md)

Le traçage existant isole les ressources locales montées et les contours détaillés servis en statique. Le rendu Sharp reste utile au carrousel historique. Aucun fichier supplémentaire n’a été ajouté aux dépendances web. La ventilation Vercel réelle reste nécessaire pour prioriser les previews et les traces.

Les traces locales courantes totalisent 60 397 327 o pour l’accueil, 60 397 151 o pour Journal, 31 414 171 o pour Cartes et 85 931 210 o pour WebP. Les fichiers sont dédupliqués par chemin dans une trace, puis comptés à leur taille réelle. Ces traces ne mesurent pas Vercel Function Storage. Les différences avec les traces historiques comprennent les évolutions du dépôt entre OPTI-01 et EDIT-10B.
