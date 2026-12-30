# Codex des Sorts Interdits

[![Quality checks](https://github.com/Dexterxion/Projet-x/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/Dexterxion/Projet-x/actions/workflows/quality.yml)

**Un RPG roguelike de navigateur autour d'un grimoire vivant, de magie interdite et de combats tactiques.**

Projet-x est le dépôt de développement du *Codex des Sorts Interdits*. Le jeu est un prototype solo en HTML, CSS et JavaScript natifs, sans framework ni dépendance externe à installer.

## État du projet

Le dépôt contient un prototype solo en évolution. Les fonctionnalités décrites ci-dessous sont présentes dans le code ; l'équilibrage, la couverture complète des règles et les vérifications sur plusieurs navigateurs restent à approfondir.

## Fonctionnalités du prototype

- Bibliothèque de sorts, rangs, coûts en mana, risques et temps de recharge.
- Déblocage de sorts par progression et conditions.
- Campagne roguelike persistante « Les Routes de la Première Aube » avec personnages récurrents, épreuves de signature, choix narratifs et résonances.
- Forge de sorts personnalisés.
- Pactes occultes avec bonus et contreparties fictives.
- Progression du personnage : niveau, expérience, vitalité, mana et éclats.
- Expédition roguelike avec rencontres, repos, trésors et événements.
- Choix d’une signature magique initiale, éveil d’une seconde école et voie secrète Axiomance.
- Combat tactique par cartes : attaque, défense, énergie, effets et récompenses.
- Reliques, potions, export et import de sauvegarde JSON locale.
- Interface responsive, animations CSS et illustrations SVG intégrées.

## Campagne et signatures magiques

La campagne persistante **Les Routes de la Première Aube** se déroule dans le monde de Néréa après la Fracture. Le joueur, appelé le Sans-Trace, choisit une première signature parmi Ombre, Temps, Âme, Réalité et Création. Après le niveau 2 et trois victoires, une seconde signature peut être éveillée. Les choix narratifs, les expériences de combat, d’exploration, de création et de pacte nourrissent les cinq résonances. Une voie secrète, **Axiomance — la Signature de l’Unisson**, peut être révélée en remplissant toutes ses conditions. Le lore complet et les conditions sont détaillés dans [`docs/CAMPAIGN_LORE.md`](docs/CAMPAIGN_LORE.md).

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
├── manifest.webmanifest
├── service-worker.js
├── assets/
│   ├── css/style.css
│   └── icons/codex.svg
├── src/
│   ├── game.js
│   ├── combat-extension.js
│   ├── audio-engine.js
│   ├── vfx-engine.js
│   └── campaign.js
├── docs/
│   ├── CAMPAIGN_LORE.md
│   ├── ARCHITECTURE.md
│   └── ASSET_PROVENANCE.md
├── tests/
│   ├── smoke.test.mjs
│   └── browser.test.mjs
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── quality.yml
│       └── pages.yml
├── .gitignore
├── SECURITY.md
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

La suite vérifie la syntaxe JavaScript, la structure HTML, le démarrage du jeu, le lancement d'un sort, la sauvegarde et la restauration, un tour de combat, l'import JSON valide ou invalide, la persistance des préférences et des filtres, le manifeste PWA, le dialogue clavier et la résistance du rendu à une sauvegarde contenant du HTML malveillant. La même suite est exécutée automatiquement dans GitHub Actions.

## Application installable et mode hors ligne

Le Codex fournit un manifeste PWA et un service worker. Une fois ouvert sur une origine HTTPS et chargé une première fois, le shell de l'application peut être conservé pour un usage hors ligne. Le stockage de progression reste local au navigateur ; le mode hors ligne n'ajoute aucune synchronisation cloud.

### Déploiement GitHub Pages

Le workflow `.github/workflows/pages.yml` prépare uniquement les fichiers nécessaires au jeu et les publie après activation de Pages. Pour l'activer une première fois :

1. Ouvre **Settings → Pages** dans le dépôt.
2. Dans **Build and deployment → Source**, sélectionne **GitHub Actions**.
3. Sur le prochain push dans `main`, le workflow publiera le jeu. Tu peux aussi le lancer depuis l'onglet **Actions** avec **Deploy browser game to GitHub Pages** après activation de Pages. Le déploiement est déclenché après la réussite du workflow **Quality checks**.

Le site sera accessible à l'adresse `https://dexterxion.github.io/Projet-x/` après le premier déploiement réussi. Le dépôt ne doit pas contenir de données privées : un site GitHub Pages est public.

## Sauvegarde

La progression est enregistrée dans le stockage local du navigateur. Elle reste propre à ce navigateur et à cet appareil. Dans le Journal du mage, tu peux exporter une copie JSON ou importer une sauvegarde (1 Mo maximum) après confirmation. L'import remplace la partie courante ; exporte-la avant de la remplacer.

## Feuille de route

Les prochaines priorités sont suivies dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) et dans les issues GitHub. Les priorités immédiates sont les tests de combat, l'équilibrage, l'accessibilité et la séparation progressive de la logique métier et de l'interface.

## Provenance des ressources

Consulte [docs/ASSET_PROVENANCE.md](docs/ASSET_PROVENANCE.md) pour l'inventaire des ressources et les points de provenance qui restent à confirmer, notamment pour les éléments assistés par IA.

## Contributions

Les rapports de bugs et propositions d'amélioration sont les bienvenus. Consulte [CONTRIBUTING.md](CONTRIBUTING.md) et [SECURITY.md](SECURITY.md).

## Licence

Le code original de ce projet est distribué sous licence Apache-2.0. Consulte le fichier [LICENSE](LICENSE) pour les conditions complètes. Les ressources tierces éventuelles peuvent être soumises à des licences distinctes ; leurs crédits et conditions devront être indiqués séparément.

La campagne secrète comprend deux signatures incompatibles : l'Axiomance (Unisson) et la Dissonance (Rupture). Leurs conditions d'éveil, sorts et épilogues sont détaillés dans [docs/CAMPAIGN_LORE.md](docs/CAMPAIGN_LORE.md).

## Console administrateur propriétaire

La console administrateur est réservée au compte GitHub `Dexterxion`. L'accès est vérifié en direct via `GET https://api.github.com/user` avec un jeton personnel GitHub à granularité fine, sans permission supplémentaire sur les dépôts, l'organisation ou le compte. GitHub maintient toutefois l'accès en lecture seule aux dépôts publics prévu pour les jetons à granularité fine. Le jeton est effacé immédiatement après la vérification et n'est jamais stocké par le jeu. Une nouvelle vérification est nécessaire après rechargement.

Les commandes agissent uniquement sur la sauvegarde locale ouverte : XP, éclats, victoires, restauration des ressources, déblocage des sorts des signatures choisies et éveil de l'Axiomance ou de la Dissonance. Il ne s'agit pas d'une console serveur ni d'un contrôle des sauvegardes des autres joueurs : le jeu est hébergé comme application statique GitHub Pages.
