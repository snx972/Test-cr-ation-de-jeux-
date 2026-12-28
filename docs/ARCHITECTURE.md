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
| 3D | Three.js | À ajouter seulement dans le jeu concerné |
| Mobile natif | Capacitor | Après cadrage du premier jeu |

Les plages de versions installables sont déclarées dans `package.json`. Le lockfile sera créé lors d'une installation contrôlée. Ne pas ajouter les moteurs 2D/3D au shell par défaut.

## Services implémentés

- `GameRegistry` : contrôle l'identifiant, les métadonnées, l'orientation, les joueurs, le point d'entrée et les doublons.
- `LocalSaveStore` : stockage local navigateur avec clés isolées par jeu/emplacement et validation du schéma, du timestamp et du payload.
- `KeyboardInputProvider` : actions normalisées, transitions d'appui/relâchement, gestion du focus et libération des écouteurs.
- `TouchInputProvider` : commandes tactiles multi-contact, annulation de pointeur et libération de capture.
- Contrats de cycle de vie, contexte de plateforme, entrées normalisées et migrations.
- Shell responsive qui affiche les jeux enregistrés dans `games/catalog.ts`.

Voir `docs/SHARED_SERVICES.md` pour les règles d'utilisation des services.

## Sécurité et confidentialité

- Aucun secret, jeton ou identifiant privé dans le client.
- Aucune synchronisation distante, télémétrie ou collecte de données implicite.
- Le stockage local peut être indisponible, saturé ou corrompu : chaque appel doit pouvoir échouer et une sauvegarde invalide ne doit pas être écrasée silencieusement.
- Les métadonnées injectées dans le DOM doivent être échappées ; les textes d'erreur passent par `textContent`.
- Les permissions natives seront demandées au cas par cas et documentées.
- Aucun service cloud payant sans accord explicite.

## Validation

1. Revue statique des signatures, imports, dépendances, types, stockage, sécurité et régressions.
2. Tests ciblés du registre, des sauvegardes et des transitions d'entrée.
3. Une seule compilation de validation, après revue satisfaisante.
4. Essais Android sur appareil avant distribution.

Aucun workflow GitHub Actions n'est ajouté par défaut afin de préserver les minutes CI.
