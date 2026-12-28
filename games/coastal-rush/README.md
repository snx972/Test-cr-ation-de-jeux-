# Coastal Rush

## Identité
- **Pitch :** course arcade en 3D sur une route côtière sinueuse, avec vue arrière sur le véhicule.
- **Genre :** conduite arcade / endless drive.
- **Joueurs :** solo, hors ligne.
- **Direction artistique :** côte ensoleillée, mer turquoise, falaises ocres et voiture sportive rouge corail.

## Boucle de jeu
- Accélérer et maintenir la voiture sur la chaussée.
- Négocier les virages avec les commandes gauche/droite.
- Éviter les véhicules de circulation ; les collisions réduisent fortement la vitesse.
- La sortie de route ralentit le véhicule.
- La distance parcourue établit un record local.

## Plateformes et commandes
- Android en priorité via le shell web puis Capacitor.
- Navigateur pour prévisualisation.
- Paysage recommandé.
- Clavier : flèches ou WASD, Espace pour accélérer, Maj pour freiner, Échap/P pour pause.
- Tactile : boutons gauche/droite, accélérer et frein.
- Une manette pourra être ajoutée dans une itération dédiée.

## Technique
- Three.js chargé uniquement par ce jeu.
- Pas de service distant, compte, télémétrie ou permission native.
- Record stocké localement sur l'appareil ; si le stockage est indisponible, la partie reste jouable.
- Aucun asset externe requis : décor et véhicule sont générés en géométrie procédurale.

## État
- Première tranche jouable : rendu 3D, conduite arcade, six véhicules de circulation, collisions avec pénalité de vitesse, HUD, pause automatique en arrière-plan, contrôles clavier/tactiles et record local.
- À valider : vérification TypeScript, build Vite, performances sur appareils Android et essais tactiles réels.
- Évolutions prévues : circuits et objectifs, effets de route, audio et personnalisation du véhicule.
