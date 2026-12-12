# Où disparaît le sujet agricole ?

Base ed93d93, fusion de la PR 136. Les dix archives originales ont été consultées en lecture seule. La preuve de fonctionnement concerne les dates examinées. Elle ne permet pas de déduire la configuration future des services.

| Couche | Ce qui existe | Ce qui atteint le Journal |
|---|---|---|
| AGRO-01 à 03 | Qualification du support, descripteurs du blé, catalogue multi-productions et recettes exploratoires | Le catalogue ne garantit ni calcul nocturne ni association publiable. |
| AGRO-04 | Profils PRA et rapprochement territorial avec l’Almanach | Priorité géographique possible. Une concordance de sujet ne suffit pas à attribuer un stade. |
| AGRO-05 et 06 | Indicateurs d’Analyse, dont séquences de précipitations et gel | Le connecteur de faits AGRO-09 construit seulement wet_sequence1 et field_frost en réanalyse. |
| AGRO-07 et 08 | Registre saisonnier, domaines de validité, RPG et associations conditionnelles | Cinq associations admises dans seasonalPublication(false). L’admission dans Analyse ne suffit pas à créer un fait local du Journal. |
| AGRO-09 | Appariement de la source, du support, de la période et du seuil dans agronomic-situations/briefing.ts | Deux situations par jour du 8 au 12, RPG 2025, dix faits distincts des preuves des candidats. Fonctionnement établi sur les archives live. |
| EDIT-11 | rankEditorialEvents, mémoire des 14 éditions antérieures au maximum, références agricoles | Le bonus exige une preuve déjà liée. editorial/briefing.ts tronque la sélection à douze avant ce classement. Aucun bonus agricole possible pour les 60 propositions. |
| EDIT-12 | Méthode de rédaction, connaissances agricoles et territoriales sélectionnées par editorial-skill.ts | Version climacta-editorial-1.1.0 enregistrée cinq jours sur cinq. La présence du corpus ne garantit aucune citation. |
| EDIT-13D | Contrôle du texte, de la portée régionale et des négations | Aucun changement du validateur. Les dates 10 et 12 ont été relues sur les originaux antérieurs au secours. |

Le [bilan EDIT-13D](../EDIT-13D/README.md) distingue les 713 PRA des 645 complètes à la coupure, les cinq stations ponctuelles et la réanalyse à J−7. L’échec des observations du 11 reste distinct de la disponibilité de la réanalyse. Les cinq brouillons ne citaient aucune des dix preuves ni des 25 fenêtres. Dans provider.ts, le corpus complète les instructions EDIT-11. Celles-ci réservent les faits agricoles locaux à key_figures. Une question acceptée par validateDraft ne devient donc pas automatiquement une consigne de rédaction autorisée.
