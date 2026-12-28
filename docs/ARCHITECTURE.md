# Architecture du studio de jeux mobiles

## Objectif

Héberger plusieurs jeux mobiles indépendants dans un dépôt unique, en partageant les services transversaux sans coupler les jeux entre eux.

## Cibles

- Android en priorité.
- iOS envisageable sans réécriture du cœur métier.
- Exécution navigateur pour les tests rapides et les aperçus.
- Jeux 2D et 3D : le choix du moteur se fait jeu par jeu.

## Architecture retenue

Monorepo TypeScript avec trois zones :

- `shared/` : contrats et services génériques réutilisables.
- `games/<game-id>/` : code, ressources, règles et tests propres à chaque jeu.
- `apps/mobile-shell/` : point d'entrée commun et intégration native Capacitor, lorsque le premier jeu sera prêt à être emballé.

Les jeux ne doivent pas importer directement les modules internes d'un autre jeu. Les échanges passent par des contrats publics de `shared/`.

## Moteurs

Ne pas imposer un moteur unique à tous les genres :

- Phaser pour les jeux 2D qui en tirent parti.
- Three.js pour les expériences 3D WebGL.
- Les services mobiles, sauvegardes, paramètres et menus restent indépendants du moteur.

Le moteur est choisi et justifié dans la fiche technique de chaque jeu. Éviter d'embarquer simultanément plusieurs moteurs dans une même application si le jeu n'en a pas besoin.

## Services communs prévus

1. Contrats de cycle de vie et métadonnées des jeux.
2. Gestion des paramètres et préférences.
3. Sauvegardes versionnées, avec migrations explicites.
4. Audio et gestion du focus/silence.
5. Navigation, pause, reprise et sortie.
6. Commandes tactiles configurables et prise en charge manette/clavier si utile.
7. Accessibilité : tailles, contrastes, réduction des animations.
8. Localisation.
9. Mesure locale des performances et journalisation sans données personnelles.
10. Adaptateurs de stockage, réseau et capacités natives.

## Principes de séparation

- Un jeu doit pouvoir être développé et testé isolément.
- Les services partagés exposent des interfaces stables.
- Toute dépendance native est derrière un adaptateur.
- Aucune donnée personnelle ou clé secrète ne doit être intégrée au client.
- Aucun service cloud payant ne sera ajouté sans validation explicite.
- Les jeux solo doivent rester jouables hors ligne si leur conception le permet.

## Cycle d'intégration

1. Décrire le jeu et ses exigences.
2. Choisir le moteur et les capacités natives nécessaires.
3. Créer son dossier depuis le modèle documenté.
4. Développer et tester le jeu isolément.
5. Effectuer une revue statique des dépendances, imports, types, sécurité et régressions.
6. Exécuter les tests/analyzes ciblés.
7. Effectuer une seule validation de build lorsque la revue est satisfaisante.
8. Préparer l'intégration Android et les essais sur appareil.

Aucun workflow GitHub Actions n'est ajouté par défaut : les validations locales sont privilégiées afin de préserver les minutes CI.
