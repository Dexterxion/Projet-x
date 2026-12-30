# Audio du Codex — provenance et licence

## Création

La version audio de cette évolution est générée de manière procédurale dans le navigateur par `src/audio-engine.js`, au moyen de la Web Audio API. Les sons ne contiennent aucun extrait prélevé dans un jeu commercial, aucune boucle musicale tierce et aucun fichier audio téléchargé.

Les formes d'onde, enveloppes, hauteurs, motifs mélodiques et séquences d'événements ont été composés spécialement pour le Codex :
- ambiance musicale sombre et cyclique, pensée pour l'exploration d'un roguelite ;
- incantations, impacts, victoire et défaite ;
- montée de niveau, récompense, boss, pacte et potion ;
- retours d'interface.

## Licence

Le code de synthèse et les motifs originaux sont distribués avec le projet sous **Apache License 2.0**, conformément au fichier `LICENSE` du dépôt. La licence Apache 2.0 autorise notamment l'utilisation, la modification et la redistribution, sous réserve de ses conditions (conservation des notices et du texte de licence, notamment).

Il ne s'agit pas d'un pack d'échantillons CC0 : aucun fichier audio tiers n'est intégré dans le dépôt. Les sons sont produits à l'exécution par le code source. Cette approche évite d'avoir à reprendre des licences ou crédits de banques audio externes.

## Commandes

- Le bouton « Effets » active ou désactive les effets ponctuels.
- Le bouton « Ambiance » contrôle séparément la musique d'atmosphère.
- Le navigateur exige une interaction de l'utilisateur avant d'autoriser l'audio.
- L'ambiance est suspendue lorsque l'onglet est masqué.

Aucune ressource audio externe ni aucun service tiers n'est requis.
