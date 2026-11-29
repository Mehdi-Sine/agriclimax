# Moteur de situations

Le moteur prolonge `seasonality-1.2.0` avec la version de calcul, la version du résultat météo, la couverture, le cycle et le seuil. Il valide l’alignement PRA, la fenêtre, l’unité et le support météo, puis recherche une surface positive documentée pour un millésime admissible. Il conserve la portée de groupe lorsqu’elle est utilisée. Une déclaration RPG conserve son année source.

| État | Interprétation |
| --- | --- |
| `weather_unqualified` | Météo insuffisante ou support incompatible avec la règle |
| `no_signal` | Valeur météo qualifiée égale à zéro |
| `presence_unqualified` | Signal disponible et présence RPG insuffisamment documentée pour le rapprochement |
| `conditional` | Signal, déclaration et association admise. Les prérequis agronomiques locaux restent à vérifier. |

Les périodes civiles sont inclusives. Décembre–mars traverse le changement d’année. Pour la vigne, le repère n’est résolu dans ce moteur qu’en Occitanie. L’arrachage de la betterave requiert un bassin des enquêtes ITB et la pomme de terre une destination conservation confirmée. Les dates mobiles, les calendriers de campagne et les cycles pluriannuels sans règle qualifiée produisent une abstention.

Le regroupement conserve production, association, région, période, nature, cycle, seuil, versions et unité. Les régions sont triées par nombre de PRA avec rapprochement. La valeur météo départage les cas à l’intérieur d’un même groupe comparable. Le dénominateur est le nombre de PRA évaluables côté météo pour le groupe. Le classement sert à la consultation. [Code](../../../apps/web/features/agronomic-situations/model.ts)
