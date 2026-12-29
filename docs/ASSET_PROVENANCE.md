# Inventaire et provenance des ressources

Dernière revue : 29 décembre 2026.

Ce document décrit les ressources effectivement présentes dans le dépôt. Il ne constitue pas une garantie juridique d'absence de droits de tiers.

## Inventaire technique du dépôt

| Emplacement | Contenu observé | Ressource autonome à créditer |
| --- | --- | --- |
| `index.html` | Structure et interface du jeu, icônes Unicode | Aucun fichier image ou audio externe référencé |
| `assets/css/style.css` | Mise en page, dégradés et animations CSS | Aucune police, image ou vidéo intégrée par URL ou `@font-face` |
| `src/game.js` | Logique de jeu et illustrations SVG produites par les fonctions JavaScript | Les SVG sont intégrés au code ; leur provenance de création détaillée reste à documenter |
| `src/combat-extension.js` | Extensions de jeu, effets DOM/CSS et symboles Unicode | Aucun fichier audio ou graphique binaire externe référencé |
| `LICENSE` | Licence Apache 2.0 pour le code attribué au projet | Ne remplace pas les licences de ressources tierces éventuelles |

Les effets sonores sont synthétisés à l'exécution avec l'API Web Audio (oscillateur et enveloppe sonore). Aucun fichier musical ou enregistrement audio n'est inclus dans l'arborescence examinée. La police `Georgia` est demandée au système ; aucun fichier de police n'est redistribué.

L'arborescence examinée ne contient pas de dossier d'images, de fichiers audio, de polices embarquées ni de dépendances chargées depuis un CDN. Les emojis et caractères Unicode sont rendus à l'aide des polices disponibles sur l'appareil.

## Contenu assisté ou généré par IA

Le propriétaire a indiqué qu'une partie du projet avait été générée avec une IA. L'outil utilisé, la date de génération, les éléments concernés et les éventuelles références fournies au modèle n'ont pas encore été identifiés.

En conséquence :
- les éléments SVG intégrés dans `src/game.js` sont à inclure dans la revue de provenance ;
- aucune attribution ni condition contractuelle d'un service d'IA ne peut être affirmée sans connaître le service et les conditions applicables à la date de génération ;
- ce dépôt ne doit pas être présenté comme ayant reçu une validation juridique complète de ses ressources sur la seule base de cet inventaire.

## Procédure pour les prochaines ressources

Avant d'ajouter une ressource externe ou générée, documenter dans la pull request :
1. le nom de la ressource et son chemin dans le dépôt ;
2. son auteur, sa source ou le service qui l'a générée ;
3. l'URL source, la licence et la version des conditions applicables, lorsqu'elles existent ;
4. les références, images, polices ou autres œuvres utilisées comme entrée ;
5. les obligations d'attribution, de partage ou les restrictions de redistribution applicables.

Ne pas importer de contenu tiers sans vérifier que ses conditions autorisent l'utilisation et la redistribution prévues par le projet.
