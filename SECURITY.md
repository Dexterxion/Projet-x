# Sécurité

Merci de contribuer à la sécurité du Codex des Sorts Interdits.

## Signaler une vulnérabilité

Ne publie pas de jeton, de mot de passe, de sauvegarde contenant des données personnelles ni de détail exploitable dans une issue publique.

Utilise la fonction **Report a vulnerability** de l'onglet Security du dépôt GitHub lorsque cette fonction est disponible. À défaut, contacte le propriétaire du dépôt par un canal privé GitHub avant toute divulgation publique.

## Périmètre actuel

Le jeu est une application statique exécutée dans le navigateur. Les sauvegardes et préférences restent sur l'appareil. Il n'existe ni compte joueur, ni serveur de jeu, ni synchronisation cloud.

Les sauvegardes JSON importées sont des données non fiables : elles sont limitées en taille, normalisées et leurs textes sont échappés avant affichage. Cela ne remplace pas la prudence lors de l'ouverture de fichiers inconnus.
