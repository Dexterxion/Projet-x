# Codex des Sorts Interdits

**Un RPG roguelike de navigateur autour d'un grimoire vivant, de magie interdite et de combats tactiques.**

Projet-x est le dépôt de développement du *Codex des Sorts Interdits*. Le jeu est un prototype solo en HTML, CSS et JavaScript natifs, sans framework ni dépendance externe à installer.

## État du projet

Cette branche importe et structure le prototype local existant. Les fonctionnalités décrites ci-dessous sont présentes dans le code, mais leur équilibrage, leur couverture de tests et leur validation sur plusieurs navigateurs restent à approfondir.

## Fonctionnalités du prototype

- Bibliothèque de sorts, rangs, coûts en mana, risques et temps de recharge.
- Déblocage de sorts par progression et conditions.
- Forge de sorts personnalisés.
- Pactes occultes avec bonus et contreparties fictives.
- Progression du personnage : niveau, expérience, vitalité, mana et éclats.
- Expédition roguelike avec rencontres, repos, trésors et événements.
- Combat tactique par cartes : attaque, défense, énergie, effets et récompenses.
- Reliques, potions et sauvegarde locale dans le navigateur.
- Interface responsive, animations CSS et illustrations SVG intégrées.

## Lancer le jeu

Aucune compilation n'est nécessaire.

1. Clone le dépôt.
2. Ouvre un terminal dans le dossier du projet.
3. Lance un serveur HTTP local :

```bash
python -m http.server 8000
```

4. Ouvre http://localhost:8000.

Tu peux aussi ouvrir `index.html` directement, mais le serveur local est préférable pour les tests.

## Structure

```text
Projet-x/
├── index.html
├── assets/css/style.css
├── src/
│   ├── game.js
│   └── combat-extension.js
├── docs/ARCHITECTURE.md
├── tests/
│   ├── smoke.test.mjs
│   └── browser.test.mjs
├── .github/workflows/quality.yml
├── CHANGELOG.md
├── CONTRIBUTING.md
└── package.json
```

## Vérifications locales

Node.js 22 ou plus récent est nécessaire pour les vérifications automatisées. Installe les dépendances de développement et le navigateur Chromium de Playwright :

```bash
npm install
npx playwright install chromium
npm test
```

La suite vérifie la syntaxe JavaScript, la structure HTML, le démarrage du jeu, le lancement d'un sort, la sauvegarde et la restauration de la progression, un tour de combat et la résistance du rendu à une sauvegarde contenant du HTML malveillant. La même suite est exécutée automatiquement dans GitHub Actions.

## Sauvegarde

La progression est enregistrée dans le stockage local du navigateur. Elle reste propre à ce navigateur et à cet appareil. Utilise la fonction d'export du journal pour conserver une copie JSON de ta partie.

## Feuille de route

Les prochaines priorités sont suivies dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) et dans les issues GitHub. Les priorités immédiates sont les tests de combat, l'équilibrage, l'accessibilité et la séparation progressive de la logique métier et de l'interface.

## Provenance des ressources

Consulte [docs/ASSET_PROVENANCE.md](docs/ASSET_PROVENANCE.md) pour l'inventaire des ressources et les points de provenance qui restent à confirmer, notamment pour les éléments assistés par IA.

## Contributions

Les rapports de bugs et propositions d'amélioration sont les bienvenus. Consulte [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Le code original de ce projet est distribué sous licence Apache-2.0. Consulte le fichier [LICENSE](LICENSE) pour les conditions complètes. Les ressources tierces éventuelles peuvent être soumises à des licences distinctes ; leurs crédits et conditions devront être indiqués séparément.
