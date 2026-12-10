# PRONO EXPERT — MVP web

## Contenu
- `index.html` : site responsive, filtres multi-sports, interface de pronostics, zone VIP et console de démonstration.
- `supabase/schema.sql` : schéma PostgreSQL de départ avec RLS pour Supabase.

## Tester
Ouvrir `index.html` dans un navigateur. Code de démonstration de l'écran admin : `DEMO-PRONO`.
Les pronostics ajoutés et leurs résultats sont enregistrés dans le stockage local du navigateur.

## Important avant une vraie mise en production
Cette livraison est un MVP front-end. La console admin locale n'est PAS une sécurité réelle.
Aucun compte utilisateur réel, flux sportif live, calcul de probabilité réel ou paiement n'est activé.
Ne collectez jamais de PIN Mobile Money et n'encaissez pas de paiement via cette maquette.

Pour la production, il faut :
1. Créer un projet Supabase, exécuter `supabase/schema.sql`, configurer Auth et attribuer le rôle admin au compte du propriétaire depuis un environnement sécurisé.
2. Développer les fonctions serveur/Edge Functions pour protéger les pronostics VIP, vérifier les rôles et traiter les notifications de paiement.
3. Obtenir une clé API d'un fournisseur de données sportives, puis implémenter ingestion, normalisation et modèle statistique vérifiable.
4. Obtenir les accès marchands MTN MoMo et Moov Money (ou un agrégateur agréé) et configurer les webhooks signés côté serveur. Le prix VIP est fixé à 1 000 XOF, accès à vie après confirmation serveur uniquement.
5. Tester sécurité, paiement, remboursements/erreurs et affichage mobile avant d'ouvrir au public.

## Publication rapide du front-end sur Netlify
Le site est statique et peut être publié pour une prévisualisation :
- Extraire l'archive ZIP.
- Ouvrir https://app.netlify.com/drop
- Déposer le dossier `PRONO_EXPERT_MVP` (ou son contenu) dans la zone de dépôt.
- Netlify fournit une URL publique en `netlify.app`.
Cette URL publiera le front-end de démonstration seulement, pas les services backend listés ci-dessus.
