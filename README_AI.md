# PRONO EXPERT AI – intégration serveur

Ce dossier ajoute deux fonctions Netlify et une table Supabase. Il ne remplace pas le `index.html` actuel du site.

## 1. Copier les fichiers dans le dépôt GitHub existant

Copiez le dossier `netlify` à la racine du dépôt et le dossier `supabase` à la racine. Ajoutez aussi `README_AI.md`.
Ne supprimez ni ne remplacez les fichiers déjà présents. Si `netlify.toml` existe déjà, ne l'écrasez pas : vérifiez simplement que sa configuration des fonctions est compatible.

## 2. Créer la table Supabase

Dans Supabase > SQL Editor, ouvrez une nouvelle requête, collez `supabase/ai_reports.sql`, puis cliquez sur Run.

## 3. Variables Netlify

Dans Netlify > votre site > Site configuration > Environment variables, ajoutez :

- `SUPABASE_URL` : URL du projet Supabase
- `SUPABASE_ANON_KEY` : clé publique anon/publishable
- `SUPABASE_SERVICE_ROLE_KEY` : clé secrète service_role (serveur uniquement)
- `OPENAI_API_KEY` : clé API OpenAI
- `SPORTS_DATA_URL` : URL d'un fournisseur de données sportives retournant `{ "fixtures": [...] }`
- `SPORTS_DATA_API_KEY` : facultatif, selon le fournisseur
- `OPENAI_MODEL` : facultatif, valeur par défaut `gpt-4.1-mini`

Ne mettez JAMAIS `SUPABASE_SERVICE_ROLE_KEY` ou `OPENAI_API_KEY` dans le code du navigateur, GitHub ou le HTML. Ne les partagez pas dans le chat.

## 4. Format attendu du fournisseur sportif

`SPORTS_DATA_URL` doit retourner du JSON avec `fixtures` (ou directement un tableau). Chaque rencontre devrait inclure au minimum `sport`, `competition`, `home`, `away`, ainsi que les statistiques disponibles. La couverture dépend du fournisseur choisi et de son abonnement : « tous les sports » ne signifie pas tous les événements existants.

## 5. Déploiement et affichage

Après avoir ajouté les fichiers, faites un commit GitHub puis relancez le déploiement Netlify. La fonction planifiée tourne à 05:00 UTC (06:00 au Bénin). L'endpoint de lecture sera `/.netlify/functions/get-daily-ai`.

Cette archive prépare les fonctions serveur et la table. Elle ne connecte pas automatiquement l'interface actuelle : il faudra ensuite ajouter l'affichage des rapports dans le `index.html` existant.

Les probabilités produites sont des estimations incertaines, pas des garanties de résultat.
