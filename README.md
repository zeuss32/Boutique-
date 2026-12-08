# Site mocassins femme

Fichiers statiques : index.html, style.css, app.js, config.js, data/products.json, images/.

## Mise en ligne
1. Supabase : créer un projet, ouvrir SQL Editor, exécuter supabase.sql.
2. Copier l'URL du projet et la clé `anon public` dans config.js.
3. Vercel : importer le dossier (ou `npx vercel --prod`) ; aucun build n'est nécessaire.

Les commandes arrivent dans la table `orders` de Supabase. Aucune donnée de carte n'est collectée.
