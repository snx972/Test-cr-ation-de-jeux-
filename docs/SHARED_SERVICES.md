# Contrats et services partagés

## Catalogue des jeux

Ajouter chaque définition dans `games/catalog.ts`. Un jeu doit fournir un manifeste complet et une fonction `createSession`. Le registre refuse les identifiants invalides ou dupliqués, les métadonnées manquantes, une orientation inconnue et des limites de joueurs incohérentes.

## Sauvegardes

Utiliser `SaveStore` plutôt que d'accéder directement à `localStorage`. Chaque jeu choisit ses emplacements et versionne son propre payload avec `schemaVersion`. Une migration doit être explicite et testée. Les erreurs de lecture, de quota ou d'accès au stockage doivent être traitées par le jeu ; ne jamais remplacer automatiquement une sauvegarde illisible.

L'adaptateur actuel est local à l'appareil et au navigateur. Il ne synchronise rien entre appareils et ne doit pas être considéré comme un système de sauvegarde cloud.

## Entrées

Le contrat `InputProvider` expose les actions normalisées `pressed`, `justPressed` et `justReleased`. Le fournisseur clavier sert aux aperçus navigateur et aux essais sur ordinateur. Utiliser `TouchInputProvider` pour les contrôles tactiles ; les manettes et contrôleurs natifs auront leurs propres adaptateurs, sans dépendre directement du clavier.

Toujours appeler `dispose()` à la fin d'une session pour libérer les écouteurs et ressources. Le fournisseur clavier libère également les touches maintenues quand la fenêtre perd le focus ou devient masquée.

## Cycle de vie

Chaque jeu doit gérer pause, reprise et destruction de façon idempotente autant que possible. Une session ne doit pas conserver de boucle d'animation, écouteur ou ressource après `dispose()`.

## Commandes tactiles

Le shell partagé fournit aussi `TouchInputProvider`. Les contrôles d'un jeu peuvent porter un attribut `data-game-action` dont la valeur est une action autorisée (par exemple `move-left`, `primary` ou `pause`). Le fournisseur suit plusieurs contacts simultanés, les annulations de pointeur et libère la capture lors de la destruction.

Associer le fournisseur au conteneur racine de la session, pas à `document`, afin de limiter les événements au jeu concerné. Prévoir des zones tactiles suffisamment grandes et empêcher les gestes de navigateur uniquement sur les contrôles du jeu.
