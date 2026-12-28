# Atelier de création de jeux mobiles

Ce dépôt héberge plusieurs jeux mobiles indépendants partageant un socle technique commun.

## État du socle

- Shell web responsive disponible via Vite.
- Registre central des jeux avec validation des métadonnées et refus des identifiants en doublon.
- Contrats TypeScript pour le cycle de vie, les entrées et les sauvegardes versionnées.
- Adaptateur de sauvegarde locale navigateur avec validation de l'enveloppe JSON.
- Entrées normalisées clavier et tactile multi-contact.
- Catalogue central permettant d'ajouter les jeux sans modifier le shell.
- Configuration TypeScript stricte.
- Aucun moteur de jeu chargé globalement : chaque jeu choisit Phaser, Three.js ou une autre solution adaptée.

## Principes

- Un dossier et une identité propres à chaque jeu.
- Réutilisation des systèmes communs : commandes tactiles, interface, audio, sauvegardes, paramètres et navigation.
- Priorité à Android, avec une architecture portable vers iOS.
- Pas de compilation ni de pipeline CI automatique pendant la phase de conception et de revue statique.

## Structure

- `apps/mobile-shell/` : bibliothèque et point d'entrée commun.
- `shared/` : contrats et services réutilisables.
- `games/` : projets de jeux indépendants.
- `docs/` : architecture, décisions techniques, sécurité et procédures.

## Démarrage (après installation des dépendances)

- `npm install`
- `npm run dev` pour ouvrir l'aperçu navigateur.
- `npm run check` pour vérifier les types.
- `npm run build` pour la validation de production, uniquement après revue statique.

La branche de référence commune est `test-creation-de-jeux` (nom Git sans espaces).
