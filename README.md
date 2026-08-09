# Aide engagement CI

Application web progressive (PWA) d'aide à l'engagement pour chef d'intervention.

## Prérequis

- macOS Apple Silicon ou Intel, Linux ou Windows
- Node.js 22.12 LTS ou plus récent recommandé (Node 22.12 à 26 accepté)
- npm 10 ou plus récent

La version Node de référence est déclarée dans `.nvmrc` et `.node-version`.

### Installer Node sur macOS avec Homebrew

```bash
brew install node@22
brew link --overwrite --force node@22
node --version
npm --version
```

Si plusieurs projets nécessitent des versions différentes de Node, utiliser plutôt
un gestionnaire tel que `nvm`, `fnm` ou `mise`, puis activer Node 22 dans ce dossier.

## Première installation

Depuis la racine du projet :

```bash
npm ci
npm run check
npm run dev
```

Ouvrir ensuite l'adresse indiquée par Vite, généralement
`http://localhost:5173/`.

`npm ci` recrée exactement les dépendances décrites dans `package-lock.json`. Il
est recommandé après une copie du projet depuis un autre ordinateur, notamment
entre un Mac Intel et un Mac Apple Silicon.

## Développement quotidien

```bash
npm run dev
```

Avant d'enregistrer une mise à jour dans Git :

```bash
npm run check
npm run build
```

Pour vérifier localement le résultat de production :

```bash
npm run preview
```

## Dépendances

Pour ajouter une dépendance :

```bash
npm install nom-du-paquet
```

Pour examiner les mises à jour disponibles sans modifier le projet :

```bash
npm outdated
```

Mettre à jour les dépendances progressivement, puis exécuter `npm run check` et
`npm run build`. Toujours conserver `package.json` et `package-lock.json` dans le
même commit.

## Déploiement

Le build de production est généré dans `dist/` :

```bash
npm run build
```

L'application est actuellement configurée pour être publiée sous `/appci/`. Cette
valeur apparaît dans `vite.config.ts` et `public/manifest.webmanifest`. Si l'URL de
déploiement change, les deux configurations doivent être adaptées ensemble.

Le fichier `public/.htaccess` est automatiquement copié dans `dist/` pour les
hébergements Apache. Le dossier `dist/` est généré et ne doit pas être versionné.

## Organisation

- `src/apps/` : fonctionnalités métier
- `src/components/` : composants d'interface partagés
- `src/data/` : données statiques
- `src/routes/` : points d'entrée du routeur
- `public/` : ressources copiées telles quelles dans le build
- `ECAir_v2_0/` : application ECAir statique autonome
- `SPECIFICATION.md` : spécification fonctionnelle

## Données et PWA

Les paramètres sont enregistrés dans le stockage local du navigateur. Ils ne sont
pas transférés automatiquement entre ordinateurs, navigateurs ou noms de domaine.

Après un déploiement, un ancien service worker peut temporairement conserver une
version précédente. Pendant les tests, supprimer les données du site et le service
worker dans les outils de développement du navigateur si nécessaire.
