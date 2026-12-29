# Coastal Rush

## Identité
- **Pitch :** course arcade en 3D sur une route côtière sinueuse, avec vue arrière sur le véhicule.
- **Genre :** conduite arcade / endless drive.
- **Joueurs :** solo, hors ligne.
- **Direction artistique :** côte méditerranéenne à l'heure dorée, lagune, falaises ocres et voitures sportives.

## Boucle de jeu
- Accélérer uniquement en maintenant la commande d'accélération ; relâcher fait progressivement ralentir la voiture.
- Freiner et négocier les virages avec les commandes gauche/droite.
- Éviter les véhicules de circulation ; les collisions réduisent fortement la vitesse.
- La sortie de route ralentit le véhicule.
- La distance parcourue établit un record local.

## Plateformes et commandes
- Android en priorité via le shell web puis Capacitor.
- Navigateur pour prévisualisation.
- Paysage recommandé.
- Clavier : flèches ou WASD, Espace pour accélérer, Maj / flèche bas pour freiner, Échap/P pour pause.
- Tactile : boutons gauche/droite, accélérer et frein.
- Une manette pourra être ajoutée dans une itération dédiée.

## Technique et rendu
- Three.js chargé uniquement par ce jeu.
- Textures de normales et de relief générées procéduralement à l'exécution ; aucun téléchargement d'asset.
- Environnement de réflexion HDRI-like procédural via PMREM, éclairage de fin de journée, ombres de directionnel filtrées, matériaux PBR et vignettage de couleur.
- Ombre de contact simplifiée sous la voiture ; arbres procéduraux, véhicules avec vitrages, phares, feux arrière et détails de carrosserie.
- Particules légères de poussière/feuilles autour de la voiture.
- Les faisceaux de phares sont des cônes transparents stylisés, pas un volume de lumière physiquement intégré à la brume.
- La surface de l'eau utilise un relief animé/stylisé par texture ; ce n'est pas encore une véritable réflexion planaire calculée par seconde caméra.
- L'occlusion ambiante est approchée par des ombres de contact et les ombres de scène ; aucun SSAO screen-space n'est encore activé.
- Aucun motion blur multi-échantillonné temporel n'est encore activé : cette technique reste à évaluer pour le budget GPU mobile.
- Pas de service distant, compte, télémétrie ou permission native.
- Record stocké localement sur l'appareil ; si le stockage est indisponible, la partie reste jouable.

## État
- Tranche actuelle : scène 3D, conduite à accélération manuelle, trafic, collisions, matériaux PBR et textures procédurales, éclairage sunset, ombres, détails de véhicules, particules, HUD, pause et record local.
- À valider : vérification TypeScript, build Vite, rendu visuel, performances sur appareils Android et essais tactiles réels.
- Étapes graphiques restantes : réflexion planaire de l'eau, SSAO réel, translucence de feuillage plus avancée, volumétrie réelle et motion blur temporel.
