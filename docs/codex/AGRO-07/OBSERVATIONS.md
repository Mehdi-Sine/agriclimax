# Corpus et support

| Production | Zone source | Lignes | Campagnes distinctes identifiées |
| --- | --- | ---: | --- |
| Blé tendre | Versailles / Lusignan | 80 / 58 | 22 (2000–2021) / 11 (1999–2009) |
| Colza | Versailles / Lusignan | 30 / 41 | 10 (2000–2021) / 11 (1999–2009) |
| Orge | Versailles | 28 | 9 (2003–2019) |
| Maïs | Versailles / Lusignan | 28 / 44 | 14 (2000–2019) / 11 (1999–2009) |
| Tournesol | Lusignan | 20 | 9 (1997–2005) |
| Vigne, relevés | Bergheim / Domaine de Vassal | 16 / 20 | 5 / 5 (2000–2004) |
| Vigne, composites | Alsace / Bordeaux / Bourgogne / Languedoc | 4 / 5 / 5 / 5 | 2002–2006, lacune alsacienne en 2006 |

Le CSV porte production, campagne, date, code et échelle de stade, zone, support spatial, type de ligne, effectif éventuel, variété, semis, dispositif, traitement, valeur et unité éventuelles, DOI, ligne source, licence, confiance, limites et date d’acquisition. Une cellule vide représente une information indisponible. La précocité reste à documenter à partir du catalogue variétal. Les codes BBCH sont ceux des classeurs respectifs. Dans les feuilles « Stades BBCH », le code 00 décrit la graine sèche. Pour les lignes retenues comme semis, la colonne de justification du semis étaye cette lecture opérationnelle dans le jeu. En tournesol, le code 92 décrit la sur-maturation des akènes à 90 % de matière sèche. Il ne fournit aucune date de chantier.

Les relevés PHETEC sont rapportés au site et au dispositif déclarés, avec agrégation inconnue. Le schéma permet d’identifier une observation individuelle dès lors que le producteur documente ce support. Aucun relevé PHETEC n’est déclaré individuel ici. La date de campagne est un millésime dérivé du semis. Le script rapproche site, taxon, variété et dispositif exacts dans les 365 jours précédents. Il exige un seul candidat. Pour le blé, le colza et l’orge semés à partir d’août, le millésime est l’année suivante. Six lignes gardent un millésime et un semis vides. Les effectifs de plants et la cadence des visites restent inconnus.

Les 19 valeurs de vigne sont des statistiques régionales. Le classeur publie une valeur composite par bassin et campagne, avec des fractions et parfois des valeurs négatives. Le CSV conserve la valeur dans son unité originale et laisse la date d’observation vide. Le composite peut différer de la date de chacune des vendanges. Une PRA ne reçoit aucune de ces données par propagation géographique.

Les 36 relevés viticoles PHENOCLIM ont une date, un site et un cépage. Ils portent sur le Chasselas et le Pinot noir. L’effectif et l’agrégation restent inconnus. Le code BBCH 65 désigne environ 50 % de fleurs épanouies dans TEMPO. Le libellé du code 85 décrit au moins 50 % de fruits matures. Une observation BBCH 65 tardive du Pinot noir en 2002 à Bergheim survient après la date BBCH 85 publiée. Les deux lignes gardent leur valeur d’origine et sont signalées dans le CSV. Les résumés excluent cette paire.

## Exclusions des résumés

- Versailles, blé tendre Premio, La Cage 15,2, `Données!127`. Le classeur confirme la date 2010-10-25 et le code BBCH Poaceae 55 (mi-épiaison). La date et le stade sont conservés, avec campagne vide et qualité « chronologie à vérifier ». Le commentaire « Humidité = 15% » ne suffit pas à requalifier le relevé. La notice Dataverse v1.1 borne la couverture 1999–2021. L’écart de borne signalé en 07B est clos pour cette version. [Métadonnées du dépôt](https://entrepot.recherche.data.gouv.fr/api/datasets/:persistentId/?persistentId=doi:10.15454/1OJHVS)
- Bergheim, Pinot noir, 2002. La floraison BBCH 65 du 16 septembre (cache 1365515996) suit la maturation BBCH 85 du 12 août (cache 1365515985). Les deux lignes sont conservées et exclues des résumés. Effectif et protocole d’agrégation inconnus. [TEMPO](https://data.pheno.fr/api/pheno/stage?id=103&id=104)

Les cinq fichiers source ont été comparés aux empreintes d’AGRO-07B. Les 365 observations et 19 statistiques restent au corpus, avec leurs identifiants source.
