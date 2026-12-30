# Journal des modifications

## En préparation — refonte du leveling

- L'expérience n'est plus attribuée par incantation ni par méditation répétée ; les victoires en combat restent la source principale d'XP.
- La courbe d'expérience devient progressive et le rang du mage évolue par paliers jusqu'au niveau 100.
- Chaque niveau donne un point d'ascension et une petite hausse de base des réserves ; le joueur choisit entre vitalité, réserve de mana et maîtrise arcanique.
- Ajout d'un plafond de +50 % pour la maîtrise arcanique, d'un affichage des points non dépensés et d'un indicateur de progression vers le niveau suivant.
- Les sauvegardes existantes sont migrées et récupèrent rétroactivement les points d'ascension correspondant aux niveaux déjà atteints.
- Ajout de tests Chromium sur les sources d'XP, les montées de niveau, les trois voies, la persistance et la migration.


## En préparation — phase 4 : extension du grimoire et des pactes

- Six nouveaux sorts sont ajoutés avec des écoles, coûts, risques, recharges et conditions de déverrouillage distincts.
- Les sceaux de ces sorts vérifient désormais plusieurs critères de progression (niveau, incantations, éclats et pactes conclus), au lieu du seul niveau.
- Trois nouveaux contrats occultes introduisent le remboursement partiel de mana, une amplification offensive avec prélèvement périodique et une amélioration des soins avec tribut vital.
- Les coûts à la conclusion et les prélèvements après incantation sont affichés explicitement ; les pactes actifs et leurs charges restent restaurés depuis la sauvegarde.
- Ajout de tests Chromium sur les sceaux, les effets des trois nouveaux pactes et leur persistance.


## En préparation — phase 3 : progression des expéditions et boss

- La carte affiche le nom des dix étapes, le parcours déjà choisi et le bilan des gardiens vaincus ; le cinquième étage propose un boss intermédiaire optionnel et le dixième impose le boss final.
- Le Gardien du sceau possède une attaque de canalisation qui draine le mana ; le Drake du dernier sceau utilise un souffle qui perce la moitié du blocage.
- Les deux boss passent en phase II à mi-vie et renforcent leurs attaques ; les intentions affichées annoncent le comportement et les dégâts réels.
- La victoire, la défaite et l’abandon disposent de bilans distincts et d’une action de redémarrage ; le bilan de boss et l’état de phase sont conservés dans les sauvegardes.
- Les créatures disposent d’icônes dédiées dans l’arène, et les tests couvrent les paliers, les mécaniques de boss et la restauration de partie.

## En préparation — phase 2 : équilibrage

- Les sorts de soin et de protection restaurent désormais des montants différenciés selon leur rang et leur coût ; les sorts chaotiques infligent leurs dégâts annoncés et les pactes offensifs renforcent aussi les effets de drain et de chaos.
- La forge limite la puissance accessible au niveau du mage et utilise une progression de risque plus graduelle ; les nouvelles valeurs des créations sont bornées lors de la restauration des sauvegardes.
- Les cartes gratuites à pioche et génération d’énergie ont été rééquilibrées ; l’Offrande vitale demande une contrepartie plus importante, tandis que les altérations et cartes de défense ont été ajustées.
- Les ennemis sont désormais sélectionnés dans des groupes adaptés aux premiers, moyens et derniers étages ; les rencontres élites tardives peuvent inclure le Drake du dernier sceau. Les élites accordent 1,5 fois l’XP et les éclats de base, le boss final 2 fois ; la Batterie runique ne donne son énergie supplémentaire qu’au premier tour.
- Les actions de repos et de méditation sont réservées au refuge, afin de ne pas contourner les choix de récupération pendant une expédition.
- Ajout de tests Chromium sur les cartes rééquilibrées, les soins, les sorts chaotiques, la limite de forge, les rencontres par palier et les actions de récupération.

## En préparation — audit de fiabilité du combat

- La relique offensive ne renforce désormais que les cartes d'attaque qui infligent des dégâts ; les cartes défensives ne causent plus de dégâts involontaires.
- L'intention ennemie partage désormais le même calcul que les dégâts réellement infligés, y compris les attaques renforcées et l'effet de Faiblesse.
- Les types d'ennemis restaurés depuis une sauvegarde sont filtrés avant leur insertion dans le balisage.
- Les récompenses de carte et de relique sont résolues une seule fois, même en cas de double activation ; le trésor de secours crédite également les 20 éclats annoncés.
- Les récompenses en attente et le nœud de l'expédition sont restaurés après rechargement, sans rejouer le combat ni créditer deux fois un trésor.
- Ajout de cinq tests de régression Chromium consacrés à ces cas.

## En préparation — prochaine évolution

- Ajout de l'import de sauvegardes JSON avec limite de taille, validation, normalisation et confirmation avant remplacement.
- Mémorisation du réglage sonore et du filtre de bibliothèque.
- Ajout d'un manifeste PWA, d'une icône SVG et d'un service worker pour le shell hors ligne.
- Ajout d'un workflow de déploiement GitHub Pages conditionné à l'activation de Pages et à la réussite des contrôles qualité.
- Amélioration de l'accessibilité clavier, du focus des fenêtres de dialogue, des annonces dynamiques et de la réduction des animations.
- Extension des tests Chromium sur les imports valides/invalides, les préférences, les filtres, le manifeste, le blocage en combat et les potions.

## Non publié — import initial du prototype

- Import de la version existante du Codex dans le dépôt.
- Séparation du document HTML, des styles et des deux scripts JavaScript.
- Correction du contrôle de niveau pour les sorts ajoutés par l'extension.
- Suppression de la double fenêtre de confirmation lors de la sauvegarde.
- Ajout de documentation de démarrage et de contribution.
- Ajout de vérifications automatiques de syntaxe et de structure.

Aucune version publiée n'est associée à cette entrée.
