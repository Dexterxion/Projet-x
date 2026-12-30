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
