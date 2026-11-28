# Acquisition bornée AGRO-07B

| Artefact source | Octets | Lignes normalisées | Attribution et licence |
| --- | ---: | ---: | --- |
| PHETEC Versailles, fichier Dataverse 168558 | 219 463 | 166 | Cécile Ripoche, Iñaki García de Cortázar-Atauri et Ambre Troussel–Delort, INRAE. Licence Ouverte 2.0. [Dépôt](https://doi.org/10.15454/1OJHVS) |
| PHETEC FERLUS, fichier Dataverse 168705 | 218 175 | 163 | Guillaume Audebert et Iñaki García de Cortázar-Atauri, INRAE. Licence Ouverte 2.0. [Dépôt](https://doi.org/10.15454/JFVDNX) |
| Daux et al., *Climate of the Past* 8, 1403–1418, supplément | 364 225 | 19 statistiques annuelles | Valérie Daux, Iñaki García de Cortázar-Atauri, Pascal Yiou, Isabelle Chuine, Eric Garnier, Emmanuel Le Roy Ladurie, Olivier Mestre et Javier Tardaguila. CC BY 3.0. [Dépôt](https://doi.org/10.5194/cp-8-1403-2012) |
| PHENOCLIM AgroClim INRAE via TEMPO, source 2, sites 7460 et 7464 | 5 334 | 36 | Unité AgroClim INRAE et unités expérimentales de Colmar–Bergheim et Vassal. Licence Ouverte 2.0. [TEMPO](https://doi.org/10.57745/NQ9HRV) |

Acquis le 28 novembre 2026. Les cinq téléchargements de données totalisent 807 197 octets. Les fichiers d’origine restent dans le cache de travail. Les transformations sont le filtrage, la sélection et le renommage de colonnes, l’appariement conditionnel des campagnes et le calcul des résumés. [Licence Ouverte 2.0](https://spdx.org/licenses/etalab-2.0.html) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

Depuis la racine du dépôt, avec Python et `openpyxl` 3.1, exécuter `python scripts/agro07b_observations.py /chemin/cache`. Le script vérifie les cinq empreintes SHA-256, écrit le [CSV](evidence/observations.csv) et le [résumé statique](../../../apps/web/features/seasonality/history.json) utilisés pour la recette. Les deux fichiers sont versionnés sous forme texte. Le résumé reste dans le composant serveur de la route existante. L’étape d’acquisition est manuelle et indépendante du rendu.

Aucune facturation OpenAI. Aucun accès Supabase supplémentaire pour ce panneau. Les sources consultées sans licence de redistribution vérifiée sont citées dans [l’inventaire](SOURCES-DONNEES.md).

Les deux requêtes API sont limitées aux sites de Bergheim et Vassal, aux cépages Chasselas et Pinot noir et aux stades 65 et 85, de 2000 à 2004. Le script vérifie l’intégralité de chaque page et la licence de chaque ligne. Le cache TEMPO peut évoluer. Une divergence d’empreinte demande de revoir le nouvel extrait avant intégration. [Source PHENOCLIM et licence](https://data.pheno.fr/api/pheno/source) · [Identifiants BBCH](https://data.pheno.fr/api/pheno/stage?id=103&id=104)
