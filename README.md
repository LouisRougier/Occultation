# Occultation

Un jeu de cartes aux allures de tarot cosmique, jeu frère de [Syzygie](https://github.com/LouisRougier/Syzygie), dans un seul fichier HTML, jouable hors ligne sur ordinateur.

## Jouer

Téléchargez `Occultation.html` et ouvrez-le dans votre navigateur (testé dans Edge et Firefox).

Chaque joueur a douze cartes faces cachées, en trois lignes et quatre colonnes, de −2 à 12. À son tour, il prend la carte de la pioche ou celle de la défausse, puis la pose dans sa grille ; une carte piochée peut aussi être défaussée pour retourner une des siennes. Une colonne de trois cartes identiques disparaît. Le plus petit total l'emporte.

- Un à trois adversaires, quatre niveaux, de Facile à Expert, et six figures de tarot qui ont chacune leur caractère.
- Manche rapide, partie en 100 points et défi du jour.
- Souris (glisser ou simple clic) et clavier : `P` pioche, `D` prend la défausse, les flèches choisissent une carte, `Entrée` pose ou retourne, `N` ouvre une nouvelle partie, `M` coupe le son.
- Statistiques, dos de cartes et ciels à débloquer.
- Dix morceaux entièrement synthétisés, dont cinq repris de Syzygie, plus tendus au dernier tour.

La progression est enregistrée dans le navigateur.

## Développer

Le code est dans `src/`. Pour reconstruire `Occultation.html` (Node.js, sans dépendance) :

```
node build.js
node test/engine.test.js
```
