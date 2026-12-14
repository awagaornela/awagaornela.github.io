PORTFOLIO DE DR ORNELA AWAGA
============================

Ouvrir index.html dans un navigateur pour voir le site.


1. AJOUTER LES PHOTOS (elles défilent en haut de la page)
---------------------------------------------------------
Déposer les fichiers dans  assets/photos/  en les nommant :
    photo-1.jpg, photo-2.jpg ... photo-7.jpg
L'ordre des numéros est l'ordre de passage. Pour en ajouter d'autres, ajouter
aussi une ligne dans medias.js.
Format conseillé : portrait 4:5, environ 960 x 1200 px, moins de 400 Ko chacune.
Les photos d'origine, en grand format, restent dans res/img/ (non publiées).


2. AJOUTER LES GIFS (ils défilent dans la section Vidéos)
---------------------------------------------------------
Déposer les fichiers dans  assets/gifs/  puis ajouter une ligne par fichier
dans la liste "gifs" de medias.js (un exemple y est écrit).
Format conseillé : vertical 9:16, environ 400 px de large, moins de 5 Mo chacun.
Les fichiers .mp4 marchent aussi (lecture automatique, sans le son) et sont
bien plus légers : il suffit d'écrire leur nom dans medias.js.

Tant qu'il n'y a ni GIF ni lien Instagram, la section Vidéos est masquée sur le site en ligne.


VIDÉOS INSTAGRAM
Coller les liens des reels dans la liste "instagram" de medias.js.
Le compte doit être public. Si la vidéo est supprimée ou passe en privé,
elle disparaît aussi du site.


IMAGES DES PROJETS ET VIDÉO PODOSENTINELLE
Elles sont dans  assets/projets/  (versions allégées des fichiers de res/projet/).
Pour en remplacer une, garder le même nom de fichier.


3. CHANGER LES NOMS, LES TITRES OU LA VITESSE
---------------------------------------------
Tout se règle dans  medias.js : liste des photos et des GIFs, titres,
durée d'affichage des photos (3 secondes), vitesse de défilement des GIFs.
Un fichier listé mais absent est simplement ignoré.


4. METTRE À JOUR LE CV
----------------------
Remplacer  assets/cv/CV-Ornela-Awaga.pdf  en gardant le même nom.
Le dossier res/ (CV d'origine) n'est pas envoyé sur GitHub.


5. FORMULAIRE DE CONTACT
------------------------
Sans réglage, "Envoyer" ouvre la messagerie du visiteur avec le message prêt.
Pour recevoir les messages directement, sans passer par sa messagerie :
a. Aller sur https://web3forms.com, saisir ornelaawaga@gmail.com et demander
   une clé (Access Key). Elle arrive par e-mail.
b. La coller dans medias.js :  cleFormulaire: "la-cle-recue"
c. Remettre le site en ligne, puis s'envoyer un message pour vérifier.
La clé peut être publique. Offre gratuite : 250 messages par mois.


6. METTRE EN LIGNE SUR GITHUB PAGES
-----------------------------------
MÉTHODE AUTOMATIQUE (il faut git et GitHub CLI : https://cli.github.com)

    gh auth login -s workflow       (une seule fois, avec le compte GitHub d'Ornela)
    bash deployer.sh                (site à la racine : https://COMPTE.github.io/)

Le dépôt créé s'appelle alors COMPTE.github.io, par exemple awagaornela.github.io.
Pour une adresse du type https://COMPTE.github.io/portfolio/, lancer plutôt :
    bash deployer.sh portfolio

Le script crée le dépôt public, envoie le site et active GitHub Pages.
Pour chaque mise à jour ensuite :  bash deployer.sh


MÉTHODE MANUELLE
a. Créer un dépôt public vide nommé COMPTE.github.io, par exemple
   "awagaornela.github.io" (ce nom exact met le site à la racine).
b. Dans le dépôt : Settings > Pages > Source > choisir "GitHub Actions".
c. Dans ce dossier, lancer :

    git init -b main
    git config user.name "Ornela Awaga"
    git config user.email "ornelaawaga@gmail.com"
    git add .
    git commit -m "Portfolio"
    git remote add origin https://github.com/awagaornela/awagaornela.github.io.git
    git push -u origin main

d. L'onglet Actions montre la publication. Le site est ensuite ici :
   https://awagaornela.github.io/

Pour une mise à jour :  git add . && git commit -m "Mise à jour" && git push
Le site est republié tout seul (voir .github/workflows/pages.yml).

À savoir : .github, .gitignore et .nojekyll sont des fichiers cachés. Ils sont
nécessaires : ne pas les oublier si vous copiez le dossier.
