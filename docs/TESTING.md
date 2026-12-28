# Stratégie de validation

## État actuel

Le dépôt possède un contrôle TypeScript (`npm run check`) et une compilation de production (`npm run build`). Aucun framework de test ni dépendance de test n'a encore été ajouté : le choix sera fait lorsque le premier jeu permettra de définir un besoin concret, afin d'éviter d'alourdir inutilement le socle.

Aucun résultat de compilation ou de test n'est revendiqué à ce stade.

## Cas à couvrir

### Registre des jeux

- accepte un manifeste valide ;
- refuse un identifiant invalide et les doublons ;
- refuse les métadonnées manquantes, l'orientation inconnue et les limites de joueurs incorrectes ;
- renvoie les jeux triés sans exposer la Map interne.

### Sauvegardes

- lecture d'un emplacement absent ;
- écriture puis lecture d'une enveloppe valide ;
- rejet d'un JSON corrompu ou d'un schéma/timestamp invalide ;
- rejet d'un identifiant ou emplacement invalide ;
- propagation propre des erreurs de quota et d'accès au stockage ;
- vérification des migrations d'un jeu lorsqu'elles sont ajoutées.

### Entrées

- transitions `justPressed` et `justReleased` ;
- touches multiples mappées sur la même action ;
- plusieurs contacts simultanés ;
- annulation de pointeur, perte de focus et masquage de page ;
- destruction sans écouteur ni capture résiduelle.

### Shell et sessions

- catalogue vide et catalogue rempli ;
- métadonnées affichées sans injection HTML ;
- démarrage, pause, reprise et destruction d'une session ;
- absence de ressources actives après fermeture d'un jeu.

### Coastal Rush — vérifications manuelles à effectuer

- Le shell affiche Coastal Rush dans la bibliothèque et le bouton lance une session.
- Le rendu WebGL affiche la chaussée, la mer, les falaises et le véhicule sans erreur console.
- Le véhicule suit la route sans commande ; gauche/droite permettent de changer de trajectoire.
- Les commandes clavier AZERTY (Q/D, Z/S), QWERTY (A/D, W/S) et flèches répondent.
- Les boutons tactiles gauche/droite, accélération et frein fonctionnent simultanément sur écran tactile.
- La sortie de chaussée ralentit le véhicule et le retour sur route retire l'avertissement.
- Pause/reprise fonctionnent au bouton et au clavier ; Échap/P puis Échap/P reprennent la partie.
- Le record local progresse, survit au rechargement et ne bloque pas la partie si localStorage est indisponible.
- Le bouton retour détruit la session et ramène à la bibliothèque ; une erreur WebGL ramène également au shell.
- En mode portrait, le message d'orientation s'affiche ; en paysage, le HUD et les commandes restent accessibles.
- Après plusieurs entrées/sorties, aucune boucle d'animation, écouteur ou ressource WebGL ne reste active.

- Les six véhicules de circulation apparaissent sur la route ; les collisions réduisent la vitesse une seule fois par véhicule et par passage.
- Après un tour complet de décor, la route, les marquages et les éléments côtiers reprennent sans saut visuel important.
- Le jeu se met automatiquement en pause lorsque l’onglet ou l’application passe en arrière-plan.

## Ordre de validation

1. Revue statique et correction des problèmes.
2. Installation contrôlée des dépendances et génération du lockfile.
3. Ajout du framework de tests retenu et exécution des cas ciblés.
4. Contrôle TypeScript.
5. Une seule compilation de production.
6. Essais tactiles et performances sur les appareils Android visés.

Ne pas ajouter de workflow GitHub Actions par défaut.
