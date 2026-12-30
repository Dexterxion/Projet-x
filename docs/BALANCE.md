# Première passe d'équilibrage

Cette passe vise à retirer les boucles de ressources gratuites et à rendre les choix plus lisibles. Les chiffres ci-dessous sont des valeurs de référence du prototype, pas encore des résultats d'observation de joueurs.

## Principes

- Une carte gratuite ne doit pas créer d'énergie nette tout en remplaçant sa propre pioche.
- Les sorts de soin et de protection doivent offrir une récupération proportionnelle à leur coût, leur recharge et leur risque.
- Les sorts chaotiques doivent infliger les dégâts indiqués par leur fiche ; les pactes offensifs s'appliquent à tous les sorts qui infligent effectivement des dégâts.
- La forge doit suivre le niveau du mage au lieu de permettre une création de puissance maximale dès le premier niveau.
- Les combats normaux évoluent par paliers ; les ennemis les plus dangereux restent réservés aux élites tardives ou au boss.

## Cartes ajustées

| Carte | Avant | Après | Intention |
|---|---|---|---|
| Concentration absolue | 0 énergie, pioche 1, +1 énergie | 1 énergie, pioche 1 | Retirer la génération d'énergie nette et infinie. |
| Offrande vitale | 0 énergie, -4 PV, +2 énergie, pioche 1 | 0 énergie, -6 PV, +1 énergie, pioche 1 | Rendre le sacrifice réel et limiter le gain d'énergie. |
| Siphon du vide | 7 dégâts, soigne 4 PV | 6 dégâts, soigne 3 PV | Réduire l'avantage sur une attaque standard. |
| Sceau miroir | 9 blocage, Faiblesse 1 | 7 blocage, Faiblesse 1 | Le situer entre garde et contrôle plutôt que dépasser les deux. |
| Forteresse d'éther | 14 blocage pour 2 énergie | 16 blocage pour 2 énergie | Aligner son rendement sur deux gardes simples. |
| Marque incendiaire | 5 dégâts, brûlure 4 | 5 dégâts, brûlure 3 | Diminuer les dégâts différés cumulés. |
| Aiguille spectrale | 4 dégâts, poison 3 | 4 dégâts, poison 2 | Diminuer les dégâts différés cumulés. |

## Sorts et forge

Les soins ne sont plus uniformes : Couture des esprits restaure 18 PV, Graine des mondes 30 PV et Résurrection du néant 45 PV. Les protections restaurent respectivement 8, 12 ou 20 PV selon le sort. Le drain restaure 16 mana pour Chaînes de l'âme. Les sorts chaotiques appliquent aussi leur valeur de dégâts, en plus du coût vital et du gain d'éclats.

La puissance maximale de forge est de deux points par niveau, plafonnée à dix. Les formules de risque sont désormais graduelles : stable = max(5 %, puissance × 3), instable = min(70 %, 10 + puissance × 4), très risqué = min(90 %, 20 + puissance × 6). La puissance d'une création reste liée au coût (10 mana par point), à la recharge (un tour par tranche de deux points) et à son effet.

### Forge d'Ilmar — coûts, risques et progression

La forge est désormais une boucle persistante de récolte, fabrication, maîtrise et démantèlement. Une nouvelle sauvegarde commence avec 5 poussières runiques et 2 fragments libres. Les victoires donnent 2 poussières et 1 essence spécialisée ; une élite donne 3 poussières, 2 essences et 1 noyau de fracture ; un boss donne 5 poussières, 3 essences et 2 noyaux. Les essences proviennent de la signature liée au type d'ennemi : loup = Ombre, cultiste = Âme, chevalier = Réalité, démon = Création, gardien ou dragon = Temps.

| Composant | Coût / fonction |
|---|---|
| Poussière runique | 1 + arrondi supérieur de la moitié de la puissance ; l'Éclat de Fracture demande 1 poussière supplémentaire. |
| Essence de signature | 1 par formule, 2 à partir de puissance 7 ; les fragments libres remplacent les essences spécialisées manquantes. |
| Noyau de fracture | 1 à partir de puissance 6 ; les catalyseurs avancés en consomment également. |
| Éclats | 4 par point de puissance. |
| Mana d'incantation | 10 par point de puissance ; dépensé plus tard au lancement, pas pendant la fabrication. |

Les chances de rupture de matrice sont de 5 % pour la soudure stable, 18 % pour la tension contrôlée et 32 % pour la surcharge, avant bonus de maîtrise et de catalyseur. Chaque fragment libre utilisé à la place d'une essence spécialisée ajoute 4 points au risque de rupture et 2 points au risque d'incantation : il permet de bricoler une recette, mais la rend moins précise. L'échec consomme les composants, restitue 1 poussière et inflige respectivement au moins 2, 4 ou 8 PV selon la méthode. La formule n'est créée que si la fabrication réussit.

Chaque création réussie augmente la maîtrise de son école de 1 point (2 pour une surcharge). La maîtrise réduit le risque d'échec de fabrication de 2 points par niveau, jusqu'à 12 points. Au seuil 2, le Fil d'Écho réduit le risque d'incantation de 10 points et ajoute 1 tour de recharge ; au seuil 4, l'Éclat de Fracture augmente le rendement de 20 %, ajoute 12 points de risque d'incantation et un tribut vital, tout en augmentant le risque de rupture de 14 points. Le Noyau harmonique d'Ilmar est réservé au choix narratif de partage de la formule de Création.

Les affinités modifient la formule : Ombre (+10 % aux projections offensives, +2 risque), Temps (−1 tour de recharge, −4 risque), Âme (+15 % aux soins et +12 % au drain, −2 risque), Réalité (+16 % aux dégâts, +6 risque), Création (+18 % aux protections, +1 recharge, −2 risque). Les effets sont arrondis à l'entier le plus proche. Le démantèlement d'une création rend max(1, partie entière de la puissance / 3) poussière et 1 essence de l'école ; les noyaux et éclats investis ne sont pas restitués.

### Contrecoups et malus des sorts

Tous les sorts qui déclarent un risque utilisent le même jet : le sort applique d'abord son effet, puis le contrecoup n'arrive que si le jet tombe sous le pourcentage affiché. En cas d'échec, la perte dépend du risque effectif après modification par les pactes :

- PV perdus = max(4, arrondi(PV maximum × risque / 125)).
- Mana perdu = max(3, arrondi(coût de mana réel × risque / 200)).

Le Pacte du Voile réduit donc à la fois la probabilité et la gravité du contrecoup. Le tribut personnel d'un sort est distinct : il est prélevé à chaque lancement, même si le jet de risque est favorable. Les fiches de la bibliothèque et du combat affichent la probabilité, la perte estimée en cas d'échec et le tribut garanti.

### Dissonance — puissance et prix

Les trois sorts de Dissonance sont volontairement supérieurs aux sorts ordinaires, mais cumulent des risques élevés (38 à 45 %) et des tributs vitaux garantis (12 à 20 PV). Une **Rupture des cinq sceaux** qui échoue peut donc retirer 20 PV de tribut, puis environ un tiers des PV maximum et une part du mana en contrecoup. **Décret du silence** et **Couronne de l'Unique** ont également leurs propres tributs, en plus de leur risque aléatoire. Un jet favorable laisse le sort puissant sans infliger le contrecoup aléatoire : le risque n'est pas un malus systématique.

Une voie secrète permet de supprimer les effets négatifs intrinsèques de la Dissonance : il faut choisir d'inscrire le nom de Souverain des Sceaux au Palais des Serments, sceller les cinq voix sous son nom dans l'Antichambre du Drake, puis sacrifier le dernier rêve de paix. Ce choix est irréversible. Il neutralise les contrecoups et tributs propres aux sorts de Dissonance, mais ne supprime ni leur coût normal en mana, ni leurs recharges, ni les pénalités d'un pacte actif. Cette maîtrise est une récompense narrative, pas un bonus gratuit de forge.

## Rencontres

| Palier | Combats normaux possibles | Élites possibles |
|---|---|---|
| Étages 1 à 3 | Loup, Cultiste, Araignée | Chevalier, Araignée |
| Étages 4 à 6 | Chevalier, Araignée, Spectre, Sorcière | Démon, Spectre, Sorcière |
| Étages 7 à 9 | Démon, Spectre, Sorcière | Démon, Sorcière, Drake |

Le Gardien du sceau reste le boss de l'étage 10. Les sanctuaires de la carte continuent de restaurer 25 PV ; le repos et la méditation au refuge sont désactivés pendant une expédition.

## Limites et validation

La suite automatisée confirme les valeurs et effets clés dans Chromium. Elle ne simule pas encore des centaines de parcours complets avec des stratégies différentes, et elle ne remplace pas les essais de joueurs. Les taux de victoire, la durée moyenne des combats et les choix de récompenses devront être ajustés à partir de données de parties réelles.


## Récompenses et relique d'énergie

Les rencontres élites conservent leur bonus de vitalité et d'attaque, mais accordent désormais 1,5 fois l'XP et les éclats de leur modèle de base. Le Gardien du sceau du dernier étage conserve son renforcement de boss et accorde deux fois l'XP et les éclats de base. La Bourse maudite peut toujours amplifier les gains d'éclats.

La Batterie runique donne bien une quatrième énergie au début du combat ; les tours suivants reviennent à trois énergies. Elle ne multiplie donc plus par inadvertance la capacité de jeu à tous les tours.
