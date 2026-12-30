# Architecture actuelle et feuille de route

## État actuel

Le prototype est un jeu statique exécuté côté navigateur. Il n'a pas de serveur, de compte utilisateur ni de synchronisation cloud.

- `index.html` contient les vues et les éléments de l'interface.
- `assets/css/style.css` contient les styles et animations.
- `src/game.js` contient l'état du jeu, les sorts, la forge, les pactes, la progression, les sauvegardes et le système de combat.
- `src/combat-extension.js` ajoute des cartes, des sorts, des ennemis et des animations au prototype.

L'extension de combat s'appuie sur des fonctions définies dans `game.js`. L'ordre de chargement des scripts est donc important.

## Limites connues à traiter

- Les tests automatisés couvrent désormais aussi le bonus de relique offensif, l'affichage des intentions ennemies, la validation du type d'ennemi à la restauration et la résolution unique et la restauration des récompenses après rechargement ; tous les sorts et effets de cartes ne sont toutefois pas encore couverts.
- Le système de sauvegarde doit encore recevoir des jeux de fixtures historiques plus complets et des scénarios de migration entre versions. Les métadonnées de boss, leur seconde phase et le bilan des gardiens sont désormais préservés.
- Les effets de sorts et les effets de cartes doivent être vérifiés individuellement.
- Une première passe d’équilibrage documentée dans `docs/BALANCE.md` fixe des valeurs de référence et des tests de régression ; les données doivent encore être validées par des parties réelles.
- La Flèche possède maintenant un boss intermédiaire optionnel au cinquième étage et un boss final au dixième ; les mécaniques de phase II et les intentions spécifiques doivent rester synchronisées dans les tests.
- Le balisage clavier, le lien d'évitement, les états de focus, les annonces de journal et la réduction des animations sont amorcés ; un audit lecteur d'écran et mobile reste à faire.
- La logique de combat et les données de contenu sont encore trop couplées à l'interface.
- Le grimoire compte désormais des sceaux à conditions combinées ; les pactes peuvent définir des bonus et des prélèvements post-incantation, restaurés par identifiant canonique.

## Feuille de route proposée

### P0 — Fiabilité
- Ajouter des tests de règles pour les sorts, les cooldowns, les effets de cartes et les victoires/défaites.
- Tester le jeu dans Chromium, Firefox et un navigateur mobile.
- Vérifier les sauvegardes et les transitions entre expéditions.
- Corriger les bugs reproductibles avant d'ajouter du contenu.

### P1 — Maintenabilité
- Séparer progressivement l'état, les règles, le contenu et le rendu.
- Centraliser les constantes de gameplay.
- Ajouter des validations de données pour les sorts et cartes.
- Documenter les règles de progression et de combat.

### P2 — Expérience de jeu
- Améliorer les retours visuels et sonores sans gêner les préférences d'accessibilité.
- Ajouter des outils d'équilibrage et des scénarios de test.
- Recueillir des retours de joueurs et publier les changements importants.

## Application web progressive

Le projet peut être installé comme application web progressive : `manifest.webmanifest` décrit l'application et `service-worker.js` met en cache le shell statique. Le cache hors ligne ne synchronise pas les sauvegardes entre appareils. Le workflow Pages attend l'activation manuelle de GitHub Pages en source « GitHub Actions ».

## Principe

Les fonctionnalités ne doivent être annoncées comme terminées que lorsqu'elles sont implémentées et vérifiées. Les statistiques d'utilisation, les contributions et les retours doivent provenir d'activités réelles.


## Progression et ascension

Le niveau est plafonné à 100. Les points d'expérience sont attribués par les victoires en combat, pas par la simple répétition des incantations ou de la méditation. La courbe augmente progressivement avec le niveau. Chaque niveau accorde un point d'ascension et une petite hausse de base des réserves ; les points se répartissent ensuite entre vitalité, réserve de mana et maîtrise arcanique. Les champs de progression sont bornés et les sauvegardes de l'ancien format reçoivent rétroactivement un point par niveau déjà atteint.
