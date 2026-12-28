# Architecture du studio de jeux mobiles

## Objectif et plateformes

Monorepo TypeScript pour plusieurs jeux mobiles indépendants. Android est prioritaire ; iOS reste envisageable et Vite fournit un aperçu navigateur.

## Structure

- `apps/mobile-shell/` : bibliothèque et point d'entrée commun.
- `shared/` : contrats et services génériques indépendants des moteurs.
- `games/<game-id>/` : code, ressources, tests et documentation propres au jeu.
- `games/catalog.ts` : registre central des définitions à afficher dans le shell.
- `docs/` : décisions, architecture et procédures.

Les jeux ne doivent pas importer les modules internes d'un autre jeu. Les échanges passent par les contrats publics de `shared/`.

## Technologies

| Élément | Choix | Portée |
|---|---|---|
| Langage | TypeScript strict | Tout le socle |
| Serveur / bundler | Vite 6.x | Shell web |
| Vérification des types | TypeScript 5.x | Sans émission |
| 2D | Phaser | À ajouter seulement dans le jeu concerné |
| 3D | Three.js 0.180.x | Coastal Rush uniquement pour le moment |
| Mobile natif | Capacitor | Après validation du premier jeu |

Three.js est une dépendance d'exécution du dépôt, mais son import reste confiné à `games/coastal-rush/`. Aucun moteur n'est importé par le shell ou les services partagés.

## Coastal Rush

Le premier jeu est un prototype de conduite arcade 3D en vue arrière. Le décor côtier, la voiture du joueur et six véhicules de circulation sont générés procéduralement, sans ressources distantes. La circulation est cyclique et les collisions pénalisent la vitesse. Le jeu prend en charge les commandes AZERTY/QWERTY, les commandes tactiles multi-contact, la pause et le record local. Il est conçu pour le paysage et reste jouable hors ligne après chargement des dépendances de l'application.

Voir `games/coastal-rush/README.md` pour la fiche détaillée et les limites de cette première tranche.

## Services implémentés

- `GameRegistry` : contrôle l'identifiant, les métadonnées, l'orientation, les joueurs, le point d'entrée et les doublons.
- `LocalSaveStore` : stockage local navigateur avec clés isolées par jeu/emplacement et validation du schéma, du timestamp et du payload.
- `KeyboardInputProvider` : actions normalisées, transitions d'appui/relâchement, gestion du focus et libération des écouteurs ; AZERTY et QWERTY.
- `TouchInputProvider` : commandes tactiles multi-contact, annulation de pointeur et libération de capture.
- Contrats de cycle de vie, contexte de plateforme, entrées normalisées et migrations.
- Shell responsive qui affiche les jeux enregistrés dans `games/catalog.ts`.

Voir `docs/SHARED_SERVICES.md` pour les règles d'utilisation des services.

## Sécurité et confidentialité

- Aucun secret, jeton ou identifiant privé dans le client.
- Aucune synchronisation distante, télémétrie ou collecte de données implicite.
- Le record Coastal Rush est stocké localement ; l'indisponibilité du stockage ne bloque pas la partie.
- Le stockage local partagé peut être indisponible, saturé ou corrompu : chaque appel doit pouvoir échouer et une sauvegarde invalide ne doit pas être écrasée silencieusement.
- Les métadonnées injectées dans le DOM doivent être échappées ; les textes d'erreur passent par `textContent`.
- Les permissions natives seront demandées au cas par cas et documentées.
- Aucun service cloud payant sans accord explicite.

## Validation

1. Revue statique des signatures, imports, dépendances, types, stockage, sécurité et régressions.
2. Tests ciblés du registre, des sauvegardes et des transitions d'entrée.
3. Une seule compilation de validation, après revue satisfaisante.
4. Essais Android sur appareil avant distribution.

Aucun workflow GitHub Actions n'est ajouté par défaut afin de préserver les minutes CI.
