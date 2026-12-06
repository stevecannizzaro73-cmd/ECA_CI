# Versions et journal des modifications

Pour chaque mise à jour du projet, augmente la version dans `package.json` et synchronise `package-lock.json`. La version affichée dans l’application suit `package.json`.

- Incrémente le troisième nombre pour une correction ou une mise à jour technique.
- Incrémente le deuxième nombre pour une nouvelle fonctionnalité ou une évolution majeure avant la version 1.0 et remets le troisième à zéro.
- À partir de la version 1.0, réserve le premier nombre aux changements incompatibles et remets les deux autres à zéro.

Ajoute en haut de `CHANGELOG.md` une entrée datée pour chaque version, avec un résumé en français des changements livrés. Vérifie la mise à jour avec `npm run check` et `npm run build`.
