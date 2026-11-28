# Acquisition bornée AGRO-07B

| Artefact source | Octets | Lignes normalisées | Attribution et licence |
| --- | ---: | ---: | --- |
| PHETEC Versailles, fichier Dataverse 168558 | 219 463 | 166 | Cécile Ripoche, Iñaki García de Cortázar-Atauri et Ambre Troussel–Delort, INRAE. Licence Ouverte 2.0. [Dépôt](https://doi.org/10.15454/1OJHVS) |
| PHETEC FERLUS, fichier Dataverse 168705 | 218 175 | 163 | Guillaume Audebert et Iñaki García de Cortázar-Atauri, INRAE. Licence Ouverte 2.0. [Dépôt](https://doi.org/10.15454/JFVDNX) |
| Daux et al., *Climate of the Past* 8, 1403–1418, supplément | 364 225 | 19 statistiques annuelles | Valérie Daux, Iñaki García de Cortázar-Atauri, Pascal Yiou, Isabelle Chuine, Eric Garnier, Emmanuel Le Roy Ladurie, Olivier Mestre et Javier Tardaguila. CC BY 3.0. [Dépôt](https://doi.org/10.5194/cp-8-1403-2012) |

Acquis le 28 novembre 2026. Les trois téléchargements de données totalisent 801 863 octets. Les fichiers d’origine restent dans le cache de travail. Les transformations sont le filtrage, la sélection et le renommage de colonnes, l’appariement conditionnel des campagnes et le calcul des résumés. [Licence Ouverte 2.0](https://spdx.org/licenses/etalab-2.0.html) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

Depuis la racine du dépôt, avec Python et `openpyxl` 3.1, exécuter `python scripts/agro07b_observations.py /chemin/cache`. Le script vérifie les trois empreintes SHA-256, écrit le [CSV](evidence/observations.csv) et le [résumé statique](../../../apps/web/features/seasonality/history.json) utilisés pour la recette. Les deux fichiers sont versionnés sous forme texte. Le résumé reste dans le composant serveur de la route existante. L’étape d’acquisition est manuelle et indépendante du rendu.

Aucune facturation OpenAI. Aucun accès Supabase supplémentaire pour ce panneau. Les sources consultées sans licence de redistribution vérifiée sont citées dans [l’inventaire](SOURCES-DONNEES.md).
