# Jeux

Chaque jeu possède son propre dossier : `games/<game-id>/`.

Un jeu est autonome : identité, ressources, logique, tests et documentation lui appartiennent. Les éléments réellement communs doivent être extraits dans `shared/` après vérification de leur réutilisabilité.

## Jeux intégrés

- **Coastal Rush** (`coastal-rush/`) : prototype de course arcade 3D à la troisième personne, décor côtier procédural, commandes clavier/tactiles, pause et record local. Three.js reste chargé uniquement dans ce jeu.

## Ajouter un jeu

1. Créer `games/<game-id>/` avec une fiche `README.md` basée sur `docs/GAME_TEMPLATE.md`.
2. Implémenter une définition conforme à `GameDefinition`.
3. Choisir un moteur adapté au jeu et le garder dans son périmètre.
4. Ajouter la définition dans `games/catalog.ts`.
5. Ajouter des tests sur la logique métier, les sauvegardes et le cycle de vie.
6. Effectuer la revue statique avant toute validation de build.
