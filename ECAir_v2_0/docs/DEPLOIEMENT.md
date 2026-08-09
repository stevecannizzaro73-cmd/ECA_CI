# Déploiement ECAir v2.0

## Hébergement simple

Copie le dossier `ECAir_v2_0` ou son contenu dans le dossier web de ton serveur.

Exemples :

```text
public_html/ecair/
```

ou :

```text
/var/www/ecair/
```

Puis ouvre :

```text
https://ton-domaine.ch/ecair/
```

Si tu renommes le dossier de destination, aucun build n’est nécessaire : les chemins sont relatifs.

## Test local

Depuis le dossier de l’application :

```bash
python3 -m http.server 5173
```

Puis ouvre :

```text
http://localhost:5173
```

## Nginx

```nginx
server {
    listen 80;
    server_name ton-domaine.ch;

    root /var/www;
    index index.html;

    location /ecair/ {
        try_files $uri $uri/ /ecair/index.html;
    }
}
```

## HTTPS

HTTPS est recommandé pour l’usage du son, de la caméra et du flash.

Avec Certbot :

```bash
sudo certbot --nginx -d ton-domaine.ch
```

## Sécurité

- Ne publie pas l’application sur une URL publique non protégée si tu l’utilises en intervention.
- L’application ne sauvegarde pas les données sur le serveur.
- Les données restent dans le navigateur pendant la session.
- Les fonctions son, caméra et flash nécessitent généralement HTTPS hors localhost.
