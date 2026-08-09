# ECAir v2.0

Application web statique de surveillance ARI pour équipes de porteurs d’appareils respiratoires.

## Contenu

```text
ECAir_v2_0/
├── index.html
├── assets/
│   └── logo-eca.png
├── src/
│   ├── app.js
│   └── styles.css
└── docs/
    └── DEPLOIEMENT.md
```

## Lancer en local

Les modules JavaScript doivent être servis par un petit serveur local.

```bash
cd ECAir_v2_0
python3 -m http.server 5173
```

Puis ouvrir :

```text
http://localhost:5173
```

## Déployer sur un serveur

Copie tout le dossier `ECAir_v2_0` sur ton serveur web.

Exemple :

```text
https://ton-domaine.ch/ecair/
```

Le fichier d’entrée est `index.html`.

## Notes

- Version : 2.0
- HTML, CSS et JavaScript sont séparés.
- Le logo est dans `assets/logo-eca.png`.
- L’export PDF utilise jsPDF via CDN.
- Si jsPDF ne charge pas, l’application utilise l’impression navigateur.
- Aucune donnée n’est envoyée au serveur.
- Les données restent côté navigateur pendant la session.
- Les noms, NIP, missions personnalisées et données générales sont échappés avant injection HTML.
- Le flash d’alerte est demandé seulement lors d’une alarme et uniquement si le navigateur le permet.
