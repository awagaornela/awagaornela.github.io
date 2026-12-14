/* ============================================================
   PHOTOS, VIDÉOS ET FORMULAIRE : c'est le seul fichier à modifier.

   - Les photos vont dans  assets/photos/
   - Les GIFs  vont dans   assets/gifs/   (.gif, ou .mp4 plus léger)
   - Un fichier listé ici mais absent du dossier est ignoré.
   - Attention aux majuscules : "Photo-1.JPG" et "photo-1.jpg"
     sont deux fichiers différents une fois en ligne.
   ============================================================ */
window.MEDIAS = {

  // Nombre de secondes pendant lesquelles chaque photo reste affichée
  secondesParPhoto: 3,

  // Même réglage pour les images du projet "poster"
  secondesParProjet: 5,

  // "cadrage" est facultatif : "center top", "center", "left center"...
  photos: [
    { fichier: "photo-1.jpg", description: "Portrait professionnel d'Ornela Awaga, bras croisés" },
    { fichier: "photo-2.jpg", description: "Ornela Awaga au comptoir de l'officine, devant les rayons de médicaments" },
    { fichier: "photo-3.jpg", description: "Ornela Awaga devant son poster scientifique sur les GLP-1" },
    { fichier: "photo-4.jpg", description: "Portrait d'Ornela Awaga souriante, en extérieur" },
    { fichier: "photo-5.jpg", description: "Ornela Awaga en toge, main levée" },
    { fichier: "photo-6.jpg", description: "Ornela Awaga en toge sous une pluie de confettis" },
    { fichier: "photo-7.jpg", description: "Ornela Awaga recevant un diplôme et un trophée, entourée de deux personnes" }
  ],

  // Vidéos Instagram : coller le lien de chaque reel, entre guillemets,
  // séparés par des virgules. Le compte doit être public.
  instagram: [
    "https://www.instagram.com/reel/C-AdnlKN4ZN/",
    "https://www.instagram.com/reel/DBqn8H0NDjX/",
    "https://www.instagram.com/reel/DCOnF6otcmr/",
    "https://www.instagram.com/reel/C9mQfv8NGIL/"
  ],

  // Vitesse de défilement des GIFs, en pixels par seconde
  vitesseGifs: 45,

  // Pour ajouter un GIF : déposer le fichier dans assets/gifs/ puis ajouter
  // une ligne entre les crochets, par exemple :
  //   { fichier: "gif-1.gif", titre: "Officine" },
  gifs: [
  ],

  // Formulaire de contact : clé Web3Forms, reçue par e-mail sur
  // https://web3forms.com (elle peut être publique, ce n'est pas un mot de passe).
  // Sans clé, le bouton "Envoyer" ouvre la messagerie du visiteur avec le message prêt.
  cleFormulaire: "f5dc2004-6bc1-47c4-94e9-1e7f463b8444"
};
