# Progression des expéditions et système de boss

## Parcours de dix étages

La Flèche comporte dix étages. La carte conserve le choix de chaque salle et montre l'étape actuelle ainsi que le nombre de boss vaincus.

- Les étages ordinaires proposent un combat, une élite ou un événement.
- Les étages 4 et 8 de l'index interne (4e et 8e étapes après les premiers choix de carte) sont des haltes de repos ou de trésor.
- Le cinquième étage ajoute un affrontement optionnel contre le Gardien du sceau.
- Le dixième étage impose l'affrontement final contre le Drake du dernier sceau.

Le Gardien intermédiaire renforce le parcours, mais le joueur peut le contourner. Le Drake final est obligatoire pour terminer la Flèche.

## Boss

### Gardien du sceau — cinquième étage

Le Gardien possède davantage de vitalité et de puissance que ses rencontres normales. À chaque troisième tour, il canalise un sceau : l'intention annonce les dégâts et le retrait de 8 mana, qui est ensuite appliqué. À mi-vie, il entre en phase II et ses attaques gagnent 4 dégâts.

### Drake du dernier sceau — dixième étage

Le Drake constitue l'épreuve finale. À chaque troisième tour, son souffle ajoute 9 dégâts et ignore la moitié du blocage du joueur. À mi-vie, sa phase II renforce ses attaques de 6 dégâts.

Les valeurs affichées dans l'intention utilisent le même calcul que l'attaque appliquée. Les états de boss, leur identifiant et la phase d'éveil sont restaurés depuis les sauvegardes.

## Conclusion et reprise

Une victoire finale affiche un bilan de l'expédition et le nombre de gardiens vaincus. Une défaite ou un abandon affiche également un bilan et propose un redémarrage. Le redémarrage restaure les PV et le mana, puis recrée le deck initial et retire les reliques propres à l'expédition.

## Validation automatisée

Les tests Chromium couvrent l'apparition du boss de l'étage 5, l'obligation du boss de l'étage 10, les deux intentions spéciales, l'application réelle des effets, la phase II et sa restauration, le jalon après la victoire contre le Gardien ainsi que l'écran de défaite.

Les taux de victoire et l'équilibre des combats doivent encore être confrontés à des parties réelles.
