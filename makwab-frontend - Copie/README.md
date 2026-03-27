 # makwab — Système de gestion d'objets perdus et retrouvés

**makwab** est une plateforme permettant à un utilisateur de sécuriser ses objets via des QR codes uniques. Lorsqu’un objet est perdu, un trouveur peut le scanner et être mis en contact avec le propriétaire pour la restitution, soit directement par divers moyens de communication, soit via un point relais.

---

## Arborescence du projet

makwab/ │ ├── index.html │ ├── app/ │   ├── auth/ │   │   ├── login.html │   │   └── inactive.html │   │ │   ├── objects/ │   │   ├── fiche-objet.html │   │   └── fiche-consultative.html │   │ │   ├── restitution/ │   │   ├── fiche-formulaire.html │   │   └── point-relais.html │   │ │   ├── pages/ │   │   ├── assistance.html │   │   ├── CGU.html │   │   └── politique-confidentialite.html │   │ │   ├── system/ │   │   └── 404.html │   │ │   ├── assets/ │   │   ├── css/ │   │   ├── js/ │   │   ├── images/ │   │   └── icons/ │ ├── admin/ │   ├── login-admin.html │   ├── index.html │   ├── css/ │   └── js/ │ ├── api/ │   └── send-finder-mail.php │ ├── docs/ │ └── README.md


---

## Description des dossiers

- **index.html** : Page de landing principale pour tous les utilisateurs.  
- **app/** : Contient toutes les pages frontend de l’application.  
  - **auth/** : Gestion de l’authentification des utilisateurs (login, inactive).  
  - **objects/** : Pages liées aux objets scannés (fiche-objet et fiche-consultative).  
  - **restitution/** : Pages pour restituer un objet via formulaire ou point relais.  
  - **pages/** : Pages publiques comme assistance, CGU et politique de confidentialité.  
  - **system/** : Page 404 et autres pages systèmes.  
  - **assets/** : Contient CSS, JS, images et icônes utilisées par l’app.  
- **admin/** : Pages d’administration avec dashboard et login admin, CSS et JS associés.  
- **api/** : Contient les scripts backend, par exemple `send-finder-mail.php` pour gérer les notifications et mises en relation.  
- **docs/** : Dossier réservé à la documentation supplémentaire.  
- **README.md** : Ce fichier.

---

## Workflow simplifié de makwab

1. **Enregistrement d’un objet :**  
   - L’utilisateur scanne un QR vierge → fiche d’enregistrement → inscription + création d’objet → fiche consultative → accès dashboard.

2. **Re-scan par le propriétaire :**  
   - Si l’utilisateur possède déjà un QR enregistré → fiche consultative affichée.

3. **Trouveur :**  
   - Si le QR appartient à un autre utilisateur → fiche-objet affichée.  
   - Choix de la méthode de restitution :  
     - **Directe** → fiche-formulaire → envoi des informations du trouveur via `send-finder-mail.php`.  
     - **Point relais** → point-relais.html → le point relais contacte directement le propriétaire.

4. **Navigation visiteurs :**  
   - Accès aux pages publiques (landing, CGU, politique, assistance, devenir vendeur/investisseur) sans création de compte.

---

## Installation locale

1. Cloner le dépôt ou télécharger le projet.  
2. Placer le projet dans votre serveur local (ex. XAMPP, WAMP, MAMP).  
3. Accéder à `index.html` via le navigateur.  
4. Pour tester les notifications de trouveur, le serveur PHP doit être actif pour `send-finder-mail.php`.

---

## Notes importantes

- Tous les noms de marque **makwab** sont écrits en minuscule pour respecter l’identité visuelle.  
- Les fichiers JS sont regroupés dans `app/assets/js/` pour centralisation et maintenance facile.  
- Les objets et pages liées à la restitution sont situés dans `app/objects/` et `app/restitution/`.  
- Toute modification dans l’arborescence doit être répercutée dans les liens relatifs des fichiers HTML et JS.

---

## Contribuer

1. Créer une branche à partir de `main`.  
2. Ajouter vos modifications.  
3. Créer une Pull Request pour révision.  

---

## Licence

Projet interne makwab — Usage réservé à l’équipe de développement.