# Contribuer

Merci de t'intéresser au Codex des Sorts Interdits.

## Avant de contribuer

- Vérifie les issues ouvertes pour éviter les doublons.
- Pour une modification importante, ouvre d'abord une issue afin de discuter de la solution.
- Ne soumets pas de données personnelles, de secrets ou de fichiers de sauvegarde de joueurs.

## Signaler un bug

Indique :
1. Le navigateur et sa version.
2. Les étapes précises pour reproduire le problème.
3. Le résultat attendu et le résultat observé.
4. Les messages de la console, si disponibles.
5. Si le problème persiste après une nouvelle partie.

## Proposer une modification

- Garde les changements ciblés et faciles à relire.
- Préserve le fonctionnement sans dépendances externes, sauf discussion préalable.
- Mets à jour la documentation si le comportement ou les commandes changent.
- Installe les dépendances de développement avec `npm install` et Chromium avec `npx playwright install chromium`.
- Lance `npm test` avant d'envoyer une pull request ; cette commande exécute les tests de syntaxe, de structure et les scénarios Chromium.
- Décris honnêtement ce qui a été testé et ce qui ne l'a pas été.

## Style

Le projet utilise actuellement JavaScript natif et des fichiers statiques. Évite d'introduire un framework ou un outil de compilation sans justification et discussion préalable.
