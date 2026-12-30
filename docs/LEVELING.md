# Progression et leveling

## Sources d'expérience
L'expérience est attribuée principalement lors des victoires en combat. Une incantation isolée ne donne plus d'XP : cela empêche de faire monter artificiellement le niveau en répétant des sorts puis en se reposant. La méditation conserve son rôle de récupération de mana (+30 mana) et de réduction des recharges, sans XP.

## Courbe de progression
Le niveau est plafonné à 100. L'XP nécessaire pour le niveau suivant est :
`arrondi(100 + 100 × (niveau − 1) + 3 × (niveau − 1)^1,5)`

| Niveau actuel | XP pour le suivant |
|---:|---:|
| 1 | 100 |
| 2 | 203 |
| 3 | 308 |
| 4 | 416 |
| 5 | 524 |
| 10 | 1 081 |
| 20 | 2 248 |

Ces seuils sont des valeurs de conception ; la courbe sera ajustée selon les retours de parties réelles.

## Récompenses de niveau
Chaque niveau gagné accorde +5 PV maximum et +5 mana maximum, +5 PV et mana actuels, ainsi qu'un point d'ascension à affecter dans « Progression & sceaux ».

## Voies d'ascension
| Voie | Coût | Effet |
|---|---:|---|
| Vitalité | 1 point | +12 PV max et +12 PV actuels |
| Réserve arcanique | 1 point | +18 mana max et +18 mana actuels |
| Maîtrise arcanique | 1 point | +2 % dégâts des sorts offensifs, plafonné à +50 % |

Les points non dépensés sont conservés. La maîtrise arcanique est plafonnée à 25 allocations ; les autres voies restent disponibles.

## Rangs
| Niveau | Rang |
|---:|---|
| 1–2 | Novice |
| 3–5 | Initié |
| 6–9 | Arcaniste |
| 10–19 | Maître |
| 20–34 | Archonte |
| 35–49 | Grand Arcaniste |
| 50–74 | Transcendant |
| 75–100 | Légende |

## Migration des sauvegardes
Les anciennes sauvegardes ne possèdent pas de points d'ascension. Lors de leur lecture ou import, le jeu attribue rétroactivement un point par niveau déjà atteint (niveau − 1). Les attributs et points sont bornés avant d'être réutilisés ; le format est sauvegardé en version 3.
