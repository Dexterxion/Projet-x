# Effets visuels du Codex

## Moteur

Les effets de combat sont produits à l'exécution par `src/vfx-engine.js` avec Canvas 2D. Aucun sprite, texture, son ou autre ressource artistique tierce n'est téléchargé. Le moteur utilise des particules, des traînées, des anneaux et des impulsions de couleur.

## Profils disponibles

- `cast` : énergie arcanique violette et dorée.
- `impact` : éclat d'impact lors d'une frappe.
- `critical` : explosion plus dense pour les attaques puissantes.
- `heal` et `shield` : particules ascendantes vertes et anneau protecteur bleu.
- `poison` et `burn` : effets distincts pour les altérations.
- `boss` : vague rouge et particules renforcées lors de l'éveil d'un boss.
- `victory` et `death` : retours visuels spécifiques à l'issue d'un affrontement.

## Signatures des écoles

Chaque incantation réussie déclenche une mise en scène propre à son école dans le détail du sort :
- **Ombre** : noyau obscur violet, anneaux runiques et halo d'ombre.
- **Temps** : cadran doré, anneau double et orbite inclinée.
- **Âme** : aura turquoise, sceau vertical et lueur vitale.
- **Réalité** : prisme irisé, losange et géométrie instable.
- **Création** : sceau solaire doré, cercle floral et noyau lumineux.

Les éléments sont créés avec des formes CSS locales et supprimés automatiquement après l'incantation. Ils n'utilisent aucun média téléchargé.

## Performance et accessibilité

Le moteur limite le nombre de particules selon les capacités matérielles, plafonne le ratio de pixels du canvas, ne demande des images d'animation que pendant un effet actif et nettoie les particules lorsque l'onglet est masqué. Les animations de particules et les rotations de sceaux sont désactivées lorsque `prefers-reduced-motion: reduce` est activé. Le canvas ne reçoit jamais les interactions de souris ou de clavier.

## Licence

Le moteur et les effets procéduraux originaux sont distribués avec le code du projet sous Apache License 2.0. Aucune ressource graphique tierce n'est incorporée ; il n'y a donc pas de licence d'asset ni de crédit externe à ajouter pour ces effets.
