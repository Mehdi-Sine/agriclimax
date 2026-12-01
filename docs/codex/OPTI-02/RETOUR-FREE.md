# Décision de retour à Supabase Free

**NO-GO au 1er décembre 2026.** Les mesures d’egress actuelles, l’état de facturation, la restauration complète et les marges après nettoyage restent à établir. Le barème public donne 500 Mo de base par projet, 1 Go Storage et deux enveloppes distinctes d’egress de 5 Go chacune. Les valeurs du compte et les unités du cycle font foi lors du changement de plan. [Tarifs](https://supabase.com/pricing) · [Egress](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

- [ ] Confirmer le plan, son renouvellement, les liens entre projets, les options Pro et les restrictions de l’alerte Acta.
- [ ] Vérifier sauvegarde indépendante et test de restauration incluant le flux éditorial et PostGIS.
- [ ] Atteindre la marge de fonctionnement visée de 350 Mo PostgreSQL et 700 Mo Storage.
- [ ] Confirmer toutes les acquisitions, le mode léger et le secours historique sur les éditions quotidiennes.
- [ ] Observer 7 à 14 jours après activation et projeter à 30 jours. Inclure les pics de reprise, previews, Analyse et la part des autres projets.
- [ ] Vérifier des egress mensuels projetés inférieurs à 3 Go chacun, une baisse cached d’au moins 75 % sur usage comparable, et la marge de calcul et de stockage de tous les fournisseurs.
- [ ] Confirmer l’éligibilité à Vercel Hobby et l’effet de Free sur sauvegardes gérées, inactivité, rétention des logs et options Pro.
- [ ] Obtenir l’aperçu de facturation et une confirmation fournisseur du traitement de l’ancienne restriction.

Date recommandée à déterminer après observation. Si l’activation qualifiée intervenait le 1er décembre, la fenêtre de décision serait du 8 au 15 décembre, sous réserve d’exports disponibles et de l’échéance confirmée. Pour appliquer la décision, ouvrir Supabase → organisation Acta → Billing → Subscription, choisir Free et vérifier avant validation la date d’effet, le prorata, les projets et les limitations. Enregistrer l’aperçu, confirmer manuellement puis contrôler les quotas, le watchdog et le Journal. [Gestion de l’abonnement](https://supabase.com/docs/guides/platform/manage-your-subscription)
