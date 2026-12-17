# Site des associations de la faculté — mode d'emploi

## Tester sur son PC
1. Ouvre le dossier dans VSCode, installe l'extension **Live Server**, clic droit sur `index.html` > *Open with Live Server*.
2. Pour tester l'administration : dans un terminal ouvert dans le dossier, lance `npx decap-server` (Node.js requis), puis ouvre `http://127.0.0.1:5500/admin/`.

## Mettre à jour les données (administrateur)
- Via l'interface : `/admin` > Associations > Toutes les associations. Modifier, puis **Publier**.
- Sans interface (plan B) : modifier `content/associations.json` directement sur GitHub.
- Postes : chaque élection liste ses postes (la structure du bureau peut varier) avec au moins 1 candidat par poste.
- Photos : compressées avant envoi (squoosh.app). Elles vont dans `img/uploads/`.

## Mise en ligne
1. Crée un dépôt GitHub, envoie tous les fichiers à la racine, active **Pages** (branche main).
2. Dans `admin/config.yml` : mets `local_backend: false` et remplace `REPO` par `compte/depot`.
3. Configure la connexion GitHub de Decap CMS (voir la documentation officielle de Decap CMS, rubrique GitHub backend : la méthode dépend de l'hébergeur).
4. Ajoute le deuxième gestionnaire comme collaborateur du dépôt.

## À personnaliser
- `js/main.js` : nom du site et e-mail de contact (`SITE`).
- `css/style.css` : couleurs en haut du fichier.

## Règles conseillées
Un seul administrateur valide les informations. Les responsables d'association envoient leurs infos par un formulaire de collecte. Chaque année, transmettre ce README au nouvel administrateur.
