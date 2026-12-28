# Règles de développement

## Branches

- `test-creation-de-jeux` : branche de référence pour le socle commun et les modèles.
- `game/<identifiant>` : développement isolé d'un jeu.
- `feature/<sujet>` : évolution transversale du socle.
- Les noms de branches utilisent des minuscules, chiffres et tirets (Git n'accepte pas les espaces dans les noms de refs).

## Règles de contribution

- Ne pas modifier un jeu pour corriger un autre jeu : corriger le service commun ou l'adaptateur concerné.
- Documenter les décisions qui affectent plusieurs jeux.
- Préférer les dépendances maintenues, nécessaires et limitées.
- Épingler les versions et conserver un lockfile dès qu'un gestionnaire de paquets est choisi.
- Ne pas ajouter de télémétrie, publicité, achats intégrés ou connexion obligatoire par défaut.
- Ne pas introduire de service payant ou de facturation cloud sans accord explicite.

## Avant toute compilation

Effectuer d'abord une revue statique complète :

- cohérence des signatures et appels ;
- imports, chemins et dépendances ;
- types, configuration et migrations ;
- logique métier, cycle de vie et sauvegardes ;
- sécurité des données et permissions natives ;
- accessibilité, performances et compatibilité mobile ;
- risques de régression et couverture des tests.

Corriger les problèmes identifiés, exécuter les analyses et tests ciblés, puis lancer une seule compilation de validation. Ne pas déclencher de CI automatique pendant la phase de conception.

## Fiche obligatoire par jeu

Chaque jeu doit documenter son identifiant, son genre, son public cible, ses plateformes, son moteur, ses commandes, son mode hors ligne, ses données sauvegardées, ses dépendances et ses tests.
