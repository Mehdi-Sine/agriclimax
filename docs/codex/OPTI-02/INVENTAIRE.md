# Inventaire du patrimoine et des dépendances

Le relevé couvre chaque objet via les métadonnées Storage. Le détail par préfixe, ses bornes de création et de modification, ainsi que l’inventaire PostgreSQL sont disponibles en JSON. Pour obtenir les clés exactes, exécuter `scripts/opti02_inventory.sql` vers un fichier privé, dans une transaction cohérente, puis le valider avec `scripts/opti01_objects.py keys`. [Métadonnées agrégées](evidence/production-metadata.json)

| Famille | Objets | Octets | Classe et dépendances à vérifier |
|---|---:|---:|---|
| forecast-native | 576 | 338 432 038 | B/C/D selon cycle. Liaisons, pin du dossier, reçus, rejeu, manifestes et sous-arbres de masques |
| forecast-masks | 723 | 316 881 462 | A/B/C. Index, géométries couvertes, liaisons et preuve scientifique |
| editorial-inputs | 23 | 95 129 284 | A/C. Dossiers gelés, registre, reprises et rédaction |
| edition-maps | 42 | 85 120 501 | C/D. Manifeste de chaque révision, bundle et Cartes |
| weather | 24 | 13 453 319 | B/C. Catalogue, prévisions agrégées et édition épinglée |
| era5 | 28 | 6 965 331 | A/C. Réanalyse, séries et preuve |
| support | 28 | 2 302 763 | A/C. Catalogue et support de couverture |
| journal | 26 | 1 095 557 | B/C/D. Index, liens WebP et lecteurs par SHA |
| candidates | 11 | 198 934 | D/E potentiel. Références de promotion et artefacts d’expérimentation |
| catalogues | 43 | 133 814 | B/C. Historique des manifestes |
| catalogue.json | 1 | 29 450 | B. Découverte des archives |
| current.json | 1 | 2 131 | B. Publications courantes |

A désigne le patrimoine irremplaçable, B l’exploitation quotidienne, C l’historique utile, D les données dont la reconstruction doit être prouvée et E les objets dont l’absence de dépendance doit être prouvée. La classification reste une présélection à la famille. Les deux premières familles représentent 655,31 Mo, soit 76,2 % du bucket. Pour relier les objets, partir du catalogue et du pointeur courant, puis du registre, des inputs gelés, des manifestes natifs et des manifestes de cartes. Capturer également les entrées de reprise GitHub, les références des previews et les dépendances hors bucket. Une référence par checksum peut exister sans chemin littéral dans PostgreSQL.

L’export privé par clé a été vérifié sur 1 526 clés uniques et 859 744 584 o, en accord avec l’agrégat SQL. Sous `forecast-native`, les trois groupes observés pèsent 175 470 339 o (293 objets), 162 961 439 o (282 objets) et 260 o (un objet). La jointure exploratoire par taille et ETag associe 36 groupes entre masques racine et sous-arbres natifs, pour au plus 62 046 934 o côté natif. Cette présélection ne démontre ni l’identité SHA ni la possibilité de retirer un chemin. Elle serait insuffisante à elle seule pour atteindre 700 Mo, même si les copies étaient toutes admissibles.

Les trois identifiants de groupe natif figurent chacun dans deux à trois archives éditoriales, un dossier gelé et un checkpoint. Les lecteurs de couverture et d’indicateurs résolvent certains masques sous le préfixe natif certifié. Une copie racine au même ETag laisse ce chemin requis. Ces preuves écartent la suppression par groupe et justifient un examen au niveau de l’objet et de ses lecteurs.
