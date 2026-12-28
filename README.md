# Atelier de création de jeux mobiles

Ce dépôt héberge plusieurs jeux mobiles indépendants partageant un socle technique commun.

## Principes

- Un dossier et une identité propres à chaque jeu.
- Réutilisation des systèmes communs : commandes tactiles, interface, audio, sauvegardes, paramètres et navigation.
- Priorité à Android, avec une architecture portable vers iOS.
- Pas de compilation ni de pipeline CI automatique pendant la phase de conception et de revue statique.

## Structure cible

- `shared/` : systèmes et composants communs.
- `games/` : projets de jeux indépendants.
- `docs/` : architecture, décisions techniques, sécurité et procédures.

La branche de référence commune est `Test création de jeux`.
