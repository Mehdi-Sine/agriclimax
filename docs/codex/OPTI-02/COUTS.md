# Coûts et projection de croissance

Le coût fixe d’acquisition, le coût fixe d’exploitation éditoriale hors OpenAI et les usages dev/preview restent à mesurer par période. Le ledger de la cohorte du 27 novembre au 1er décembre totalise 0,340120 € d’OpenAI. Les métriques de facturation Acta restent indispensables pour attribuer les transferts.

Simulation de capacité sur 30 jours. Une consultation Journal par lecteur quotidien, 10 % des visites lisent un index de 45 472 o à l’origine et 5 % lisent les deux images de 75 916 o. Pour Cartes, 10 % ouvrent une carte et 20 % de ces ouvertures lisent un bundle origine de 6 330 949 o. Les tailles de référence proviennent du rejeu du 27 d’OPTI-01. [Base OPTI-01](../OPTI-01/COUTS.md)

| Lecteurs quotidiens | Journal origine mensuelle estimée | Cartes origine mensuelle estimée | Total de ces deux usages |
|---:|---:|---:|---:|
| 1 | 0,25 Mo | 3,80 Mo | 4,05 Mo |
| 10 | 2,50 Mo | 37,99 Mo | 40,49 Mo |
| 100 | 25,03 Mo | 379,86 Mo | 404,89 Mo |
| 1 000 | 250,29 Mo | 3 798,57 Mo | 4 048,86 Mo |

Le coefficient simulé est 4 048 859 o/mois par lecteur. À 3 Go pour ce flux et zéro charge fixe, le plafond théorique est 740 lecteurs. Avec 1 Go de charge fixe sur le même budget, il est 493. Calculer le plafond applicable séparément pour cached et uncached, en prenant pour chacun le budget validé moins l’acquisition, le Journal, Analyse, previews, tests et autres projets, divisé par le coût marginal de l’audience. Les usages Analyse et les archives sans projection sont hors simulation. L’éligibilité à 1, 10, 100 ou 1 000 lecteurs ne peut être déterminée avant observation.

Vercel Hobby est réservé à un usage personnel non commercial. Confirmer l’usage professionnel actuel et prévu ainsi que les modalités de la bêta avant de retenir Hobby. Le dépôt GitHub est public et peut bénéficier des runners standard gratuits. Les artifacts et le compute facturés relèvent des compteurs du compte. [Vercel Hobby](https://vercel.com/docs/plans/hobby) · [Conditions Vercel](https://vercel.com/docs/limits/fair-use-guidelines) · [Facturation GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
