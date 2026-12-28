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

## Ordre de validation

1. Revue statique et correction des problèmes.
2. Installation contrôlée des dépendances et génération du lockfile.
3. Ajout du framework de tests retenu et exécution des cas ciblés.
4. Contrôle TypeScript.
5. Une seule compilation de production.
6. Essais tactiles et performances sur les appareils Android visés.

Ne pas ajouter de workflow GitHub Actions par défaut.
