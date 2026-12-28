# Journal des décisions techniques

## 2026-12-28 — Monorepo multi-jeux

**Décision :** un dépôt unique héberge plusieurs jeux mobiles indépendants et un socle partagé.

**Raison :** mutualiser les services transversaux sans imposer les mêmes mécaniques ou le même moteur à tous les jeux.

## 2026-12-28 — Architecture multi-moteur

**Décision :** autoriser Phaser pour les jeux 2D et Three.js pour les jeux 3D.

**Raison :** éviter de forcer un moteur inadapté à un genre. Le choix reste propre à chaque jeu et les services communs restent découplés.

## 2026-12-28 — Priorité mobile

**Décision :** Android d'abord, architecture portable vers iOS, aperçu navigateur pour accélérer les essais.

**Raison :** faciliter les tests et la distribution mobile tout en gardant un environnement de développement rapide.

## 2026-12-28 — CI

**Décision :** aucun workflow GitHub Actions automatique au démarrage.

**Raison :** préserver les minutes CI. La revue statique et les validations locales précèdent toute compilation.
