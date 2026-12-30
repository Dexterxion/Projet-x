# Grimoire étendu et contrats occultes

Cette phase enrichit le contenu disponible dans la Bibliothèque et rend les pactes plus variés. Les valeurs sont des références de conception du prototype ; elles devront être validées par des parties réelles.

## Nouveaux sorts

| Sort | École | Coût | Effet | Condition de déverrouillage |
|---|---|---:|---|---|
| Brisure des sceaux | Temps | 28 mana | 24 dégâts | Niveau 2, 4 incantations |
| Tempête des âmes | Âme | 45 mana | 34 dégâts et 20 mana absorbés | Niveau 3, 8 incantations, 25 éclats |
| Floraison du premier monde | Création | 40 mana | Restaure 32 PV | Niveau 3, 7 incantations, 30 éclats |
| Égide des vérités brisées | Réalité | 52 mana | Restaure 26 PV protecteurs | Niveau 4, 10 incantations, 1 pacte conclu |
| Cœur paradoxal | Temps | 64 mana | 54 dégâts, +14 éclats, −10 PV | Niveau 4, 15 incantations, 1 pacte conclu |
| Dernière aube noire | Ombre | 90 mana | 84 dégâts | Niveau 5, 22 incantations, 100 éclats, 2 pactes conclus |

Les conditions sont cumulatives. Le niveau ne suffit donc plus à lui seul pour briser ces six nouveaux sceaux. Les sorts restent soumis à leur risque de contrecoup et à leur recharge affichés dans leur fiche.

## Nouveaux pactes

| Pacte | Prix | Faveur | Durée |
|---|---|---|---:|
| Pacte du Miroir | 12 PV à la conclusion | Rend 25 % du mana dépensé après chaque sort | 4 incantations |
| Pacte de la Dette | 8 mana après chaque sort | +30 % aux dégâts | 3 incantations |
| Pacte de la Chair | 10 PV à la conclusion, puis 3 PV après chaque sort | +50 % aux soins et protections | 3 incantations |

Les trois pactes antérieurs restent disponibles. Un seul pacte peut être actif. Le Pacte de la Dette n'exige pas de paiement immédiat : sa contrepartie est prélevée après chaque incantation. Les prélèvements vitaux ne peuvent pas faire tomber le mage sous 1 PV.

## Sauvegarde et tests

Les données persistées des pactes sont reconstruites depuis leur définition canonique, puis leur nombre de charges est restauré. Les sauvegardes déjà existantes qui contiennent l'un des trois anciens pactes conservent donc leur identifiant et leur nombre de charges. La suite Chromium vérifie les nouveaux sceaux, le remboursement du Miroir, la Dette en mana, le tribut de la Chair et la persistance d'un pacte actif.

Les effets restent fictifs et le jeu demeure entièrement exécuté dans le navigateur.
