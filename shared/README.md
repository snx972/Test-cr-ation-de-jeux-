# Socle partagé

Ce dossier accueille les contrats et services indépendants des jeux et des moteurs.

## Éléments disponibles

- `contracts/game.ts` : métadonnées, contexte de plateforme et cycle de vie.
- `contracts/input.ts` : actions et instantanés d'entrée normalisés.
- `contracts/storage.ts` : enveloppes de sauvegarde versionnées et migrations.
- `services/game-registry.ts` : registre validant les identifiants, métadonnées et nombres de joueurs.
- `services/local-save-store.ts` : adaptateur navigateur pour sauvegardes locales.
- `services/keyboard-input-provider.ts` : adaptateur clavier pour l'aperçu et les essais sur ordinateur.
- `services/touch-input-provider.ts` : adaptateur tactile multi-contact pour les jeux mobiles.

Les exports publics sont centralisés dans `src/index.ts`. Les jeux ne doivent pas importer les fichiers internes du socle par des chemins privés.

## Règles

Ne pas extraire prématurément une fonctionnalité utilisée par un seul jeu. Définir une interface publique, documenter son cycle de vie et ajouter des tests avant de partager un nouveau service.

Les adaptateurs doivent traiter le stockage et les entrées comme des ressources faillibles. Aucune synchronisation distante ni collecte de données n'est implicite. Voir `docs/SHARED_SERVICES.md`.
