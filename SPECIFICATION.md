# Spécification complète - Aide engagement CI

Version application : v0.59  
Date : 6 juin 2026  
Statut : version de travail stabilisée avant nouveaux modules

## 1. Objectif général

**Aide engagement CI** est une application PWA locale destinée à fournir des outils rapides d'aide à l'engagement pour un chef d'intervention.

L'application doit rester simple, lisible, rapide à utiliser et adaptée à une consultation en intervention sur smartphone, tablette ou ordinateur.

Point essentiel : l'application est un support d'aide. Elle ne remplace jamais la doctrine opérationnelle, les procédures locales, les directives cantonales, ni le jugement du chef d'intervention.

## 2. Périmètre fonctionnel

L'application regroupe plusieurs modules indépendants :

1. Surveillance ARI
2. Taux d'application mousse
3. Mesures d'urgence
4. Message radio opérationnel
5. Pertes de charge
6. Aide mémoire
7. Paramètres généraux

Chaque module doit pouvoir évoluer séparément sans casser les autres parties de l'application.

## 3. Périmètre technique

Stack utilisée :

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- vite-plugin-pwa
- jsPDF pour les rapports PDF

Contraintes techniques :

- Pas de backend
- Pas d'authentification
- Pas de base de données serveur
- Données conservées localement uniquement si nécessaire
- Compatible Safari iPhone
- Compatible installation PWA sur écran d'accueil
- Fonctionnement offline de base après chargement
- Build statique déployable sur serveur web classique

## 4. Navigation

Page d'accueil :

- Titre : Aide à l'engagement
- Sous-titre : Outils rapides pour chef d'intervention
- Cartes de navigation larges et lisibles

Ordre actuel des modules :

1. Surveillance ARI
2. Taux d'application mousse
3. Mesures d'urgence
4. Message radio opérationnel
5. Pertes de charge
6. Aide mémoire

Chaque page secondaire dispose d'un bouton retour dans l'en-tête.

Le bas de page affiche uniquement la version de l'application.

## 5. Design général

Principes :

- Interface claire, sobre et professionnelle
- Mobile-first
- Optimisée smartphone et tablette
- Fond clair
- Cartes simples
- Boutons hauts et espacés
- Texte centré sur les boutons
- Contraste élevé
- Peu de texte à l'écran
- Utilisation possible avec des gants autant que possible
- Pas de surcharge visuelle

Contraintes responsive :

- Aucun texte ne doit se chevaucher
- Les cartes ne doivent pas déborder
- Les tableaux et résultats doivent rester lisibles sur smartphone
- Les boutons doivent pouvoir passer à la ligne
- Les champs de saisie doivent rester entièrement visibles

## 6. Module Surveillance ARI

Objectif :

Permettre le suivi d'équipes engagées sous ARI avec chronomètres, alarmes, contrôles de pression et export PDF.

### 6.1 Onglets

Ordre des onglets :

1. Équipes
2. Surveillance
3. Alertes
4. Réglages

Sur mobile, la navigation doit rester accessible sans bouton de réglage en haut à droite.

### 6.2 Équipes

Au démarrage :

- Une équipe est créée par défaut.
- Aucun chronomètre n'est actif.
- Les temps sont à `00:00`.

Chaque équipe :

- Peut être nommée ou renommée.
- Contient au minimum deux porteurs.
- Peut recevoir des porteurs supplémentaires.
- Ne peut pas descendre sous deux porteurs.
- Peut être supprimée.

Chaque porteur contient :

- Nom / prénom
- NIP
- Pression

Les champs nom et NIP sont en autocomplete désactivé.

### 6.3 États d'équipe

États possibles :

- Prête
- Engagée
- Pause

Commandes :

- Commencer
- Pause / Reprendre
- Stop

Le bouton Recommencer a été supprimé.

Si l'option "Noms obligatoires" est active, le chronomètre ne peut pas démarrer tant que les noms des porteurs ne sont pas saisis.

Message attendu :

> Chronomètre bloqué - mettre les noms des porteurs avant de commencer.

### 6.4 Alarmes

Chaque équipe possède trois alarmes configurables.

Valeurs par défaut :

- Alarme 1 : 10 minutes
- Alarme 2 : 20 minutes
- Alarme 3 : 30 minutes

Les temps des trois alarmes doivent s'afficher sur une ligne lorsque la largeur le permet.

Lorsqu'une alarme est atteinte :

- Une alerte visuelle est affichée.
- Une alarme sonore continue est lancée si le navigateur l'autorise.
- Le son continue jusqu'à validation.
- Si le flash est activé et supporté, le flash appareil peut clignoter.
- La permission caméra ne doit être demandée qu'au moment utile.
- Après validation, l'utilisateur est dirigé vers le contrôle de pression.

### 6.5 Surveillance

L'onglet Surveillance affiche uniquement les équipes engagées ou en pause.

Pour chaque équipe :

- Affichage du temps restant.
- Jauge circulaire / manomètre.
- Progression vers les alarmes.
- Barre de progression vers la prochaine alarme.

Couleurs :

- Vert jusqu'à 70 %
- Orange de 70 % à 90 %
- Rouge de 90 % à 100 %

Les informations "chrono" et "pression" ne sont pas affichées dans cet onglet.

### 6.6 Alertes

L'onglet Alertes contient :

- Historique des alarmes.
- Statut Active / Validée.
- Heure de déclenchement.
- Heure de validation.
- Contrôles de pression après alarme.
- Bouton "Générer un rapport".

Le bouton PDF est dans l'onglet Alertes, pas sur la première page du module.

Un contrôle de pression contient :

- Heure du contrôle.
- Pression contrôlée pour chaque porteur.
- Nom du porteur.
- NIP du porteur.

### 6.7 Rapport PDF

Le rapport PDF doit contenir :

- Titre ECAir ou Surveillance ARI selon libellé retenu
- Rapport de surveillance ARI
- Données d'intervention utiles si conservées
- Date de génération
- Liste des équipes
- Mission
- Type de bouteille
- Volume
- Pression départ
- Alarmes configurées
- Temps engagé
- Statut traduit en français
- Liste des porteurs
- Historique des alarmes
- Contrôles de pression
- Date et signature en bas de dernière page

Le texte anglais `validated` ne doit jamais apparaître dans le PDF. Utiliser `Validée`.

Si jsPDF n'est pas disponible, l'application doit basculer vers `window.print()`.

### 6.8 Réglages Surveillance ARI

Réglages disponibles :

- Type de bouteille
- Mode bouteille
- Volume
- Pression initiale
- Alarme 1
- Alarme 2
- Alarme 3
- Noms obligatoires Oui / Non
- Flash d'alerte Oui / Non

La liste déroulante de langue est supprimée.

## 7. Module Taux d'application mousse

Objectif :

Préparer un calcul indicatif de débit mousse et de volume de solution moussante.

Champs :

- Surface concernée en m²
- Type de produit
- Taux d'application
- Durée d'application
- Concentration

Valeurs actuelles :

- Taux par défaut : 6 L/min/m²
- Autre taux disponible : 10 L/min/m²
- Durée par défaut : 20 minutes
- Concentration par défaut : 3 %

Information métier affichée :

- 6 L/min/m² : hydrocarbures
- 10 L/min/m² : produits polaires

Résultats :

- Débit mousse requis en L/min
- Volume total de solution moussante
- Volume d'émulseur selon concentration

Un bouton permet d'accéder à la page Aide mémoire du module mousse.

Le texte "Aide mémoire" doit être centré.

## 8. Aide mémoire mousse

Objectif :

Regrouper les éléments importants à retenir pour le module mousse.

Contenu actuel :

- Stock cantonal vaudois
- Nombre de remorques mousse
- Contenu de la berce cantonale mousse

Le contenu reste modifiable et complétable.

## 9. Module Mesures d'urgence

Objectif :

Fournir un assistant local basé sur une directive intégrée, sans backend.

Texte d'introduction :

> Assistant local basé sur la directive intégrée. Support d'aide uniquement.

Fonctionnement :

- Recherche locale dans les fiches intégrées.
- Lancement de la recherche avec Entrée sur ordinateur.
- Catégories repliées par défaut.
- Catégories déroulables si nécessaire.
- Affichage du nombre exact de fiches trouvées.
- Liste des fiches trouvées avec numéro et titre.
- Clic sur une fiche pour afficher la mesure complète.

Affichage d'un résultat :

Exemple :

> MU 122  
> Mise hors d'eau et étanchéité de toiture plate

Les résultats doivent être cohérents avec le nombre annoncé.

## 10. Module Message radio opérationnel

Objectif :

Aider à structurer un message radio opérationnel simple.

Sections :

- Identification
- Localisation
- Nature de l'intervention
- Situation
- Moyens engagés
- Besoins / renforts
- Risques particuliers
- Message synthétique

Actions :

- Générer le message
- Copier le message

Le bouton Copier utilise l'API Clipboard si disponible.

Si l'API Clipboard n'est pas disponible, l'application ne doit pas planter.

## 11. Module Pertes de charge

Objectif :

Aider à préparer un déploiement hydraulique à partir d'un tableau source de pertes de charge.

Le module reste un support indicatif à valider selon la configuration du terrain, le matériel, les procédures et la doctrine locale.

### 11.1 Entrées principales

Champs :

- Débit en L/min
- Pression de départ pompe
- Pression minimale voulue en bout de ligne
- Tronçons hydrauliques

Pour chaque tronçon :

- Longueur en mètres
- Diamètre
- Dénivelé du tronçon
- Pression de sortie si le tronçon commence par un relais

Le diamètre par défaut est 75.

La longueur est arrondie à la dizaine.

Les champs numériques n'acceptent que des chiffres.

Exception :

- Le dénivelé accepte un signe `+` ou `-`.

En cas d'erreur de saisie, un message doit expliquer clairement le problème.

Libellé du dénivelé :

> Dénivelé tronçon (+ montée / - descente)

Le libellé doit rester visible sur smartphone.

### 11.2 Tronçons et relais

Le bouton d'ajout est libellé :

> Faire un relais

Signification :

- Ajoute un nouveau tronçon.
- Représente la mise en place d'une pompe relais.
- Permet de saisir une pression de sortie pour ce relais.
- Permet de saisir le dénivelé propre au nouveau tronçon.

Lorsqu'un relais existe, la pression conseillée globale ne doit plus être affichée car chaque relais dispose de sa propre pression de sortie.

### 11.3 Méthode de calcul

La perte de charge s'appuie sur le tableau source intégré.

Méthodes possibles :

- Valeur exacte si la combinaison existe dans le tableau.
- Interpolation si la valeur se situe entre deux références du tableau.
- Extrapolation si la valeur est hors plage connue.

Le module doit indiquer clairement la méthode utilisée, par exemple :

- Méthode : valeur exacte du tableau
- Méthode : interpolation entre deux références du tableau
- Méthode : extrapolation hors plage du tableau

Les messages doivent éviter les formulations ambiguës.

### 11.4 Règles métier intégrées

Règle liée au 110 :

- Pression maximum : 10 bar

Dénivelé :

- Dénivelé positif : réduit la pression disponible.
- Dénivelé négatif : augmente la pression disponible.
- Référence utilisée : 1 bar pour 10 mètres de dénivelé.

Pression minimale :

- Si la pression en bout de ligne descend sous 2 bar, l'affichage devient rouge.
- L'application doit proposer une position indicative de relais.

La position de relais doit indiquer :

- Distance depuis le départ.
- Tronçon concerné.
- Distance à l'intérieur du tronçon.

### 11.5 Résultats

Résultats affichés :

- Débit de sortie
- Pression départ pompe
- Longueur totale
- Nombre de tronçons
- Nombre de relais
- Pression en bout de ligne
- Pression minimale attendue
- Perte totale estimée
- Position indicative de relais si nécessaire

Les résultats doivent être synthétisés sur deux colonnes lorsque l'écran le permet.

Les blocs résultats doivent s'aligner sous la zone de saisie et ne pas dépendre de la hauteur du schéma.

### 11.6 Codes couleur pression

Pour la pression départ pompe :

- Vert jusqu'à 15 bar
- Orange entre 15 et 17 bar
- Rouge au-dessus de 17 bar

Pour la pression en bout de ligne :

- Rouge si inférieur à 2 bar

### 11.7 Schéma graphique

Le schéma doit représenter le déploiement sur la hauteur afin de rester lisible avec plusieurs tronçons.

Contraintes :

- Point de départ aligné avec le point d'attaque.
- Débit de sortie visible.
- Tronçons affichés clairement.
- Relais visibles.
- Bouton Aide mémoire placé sous le schéma, séparé visuellement.

### 11.8 Aide mémoire hydraulique

Une page Aide mémoire doit contenir :

- Distances des modules tuyaux.
- Informations sur la berce 110.

Le contenu peut être complété progressivement.

## 12. Module Aide mémoire général

Objectif :

Regrouper des informations utiles sur les véhicules et les moyens.

Le module doit pouvoir être enrichi progressivement sans modifier la structure principale de l'application.

## 13. Paramètres généraux

Objectif :

Centraliser les réglages simples de l'application.

Le menu paramètres doit être accessible sans encombrer l'en-tête principal.

Les paramètres ne doivent pas contenir de bloc intervention obsolète.

## 14. PWA et installation

L'application est une PWA.

Manifest :

- Nom : Aide engagement CI
- Nom court : Engagement CI
- Mode : standalone
- Couleur thème : `#0f172a`
- Couleur de fond : `#f8fafc`

Installation iPhone :

1. Ouvrir l'application dans Safari.
2. Appuyer sur Partager.
3. Choisir Ajouter à l'écran d'accueil.
4. Valider.

Le fonctionnement offline de base est assuré par le service worker généré au build.

Après une mise à jour, il peut être nécessaire de fermer / rouvrir l'application ou de vider le cache PWA si l'ancienne version reste affichée.

## 15. Déploiement

Commandes locales :

```bash
npm install
npm run dev
npm run build
npm run preview
```

Déploiement serveur :

1. Lancer `npm run build`.
2. Copier le contenu du dossier `dist`.
3. Déposer le contenu dans le dossier web distant prévu, par exemple `/httpdocs/appci`.
4. Conserver le fichier `.htaccess` si le serveur Apache doit rediriger les routes React vers `index.html`.

Configuration actuelle Vite :

- En développement : base `/`
- En build : base `/appci/`

L'URL distante attendue est donc du type :

```text
https://domaine.ch/appci/
```

## 16. Sécurité

Principes :

- Pas de backend.
- Pas d'envoi de données vers serveur.
- Pas de stockage serveur.
- Données locales uniquement si nécessaire.
- Pas d'utilisation de HTML injecté pour les données utilisateur.
- React échappe par défaut les textes affichés.
- Pas de `eval`.
- Pas de `new Function`.
- Pas de `dangerouslySetInnerHTML`.

Points sensibles :

- Les champs utilisateur doivent rester traités comme non fiables.
- Le PDF doit éviter d'afficher des données non maîtrisées sous forme HTML.
- Le flash appareil doit rester optionnel et ne jamais bloquer l'application.
- L'audio peut être bloqué par navigateur et doit être géré sans crash.
- Le presse-papiers peut être indisponible et doit être géré sans crash.

Contrôle récent :

- Aucun usage direct de `innerHTML`, `dangerouslySetInnerHTML`, `eval` ou `new Function`.
- Audit npm exécuté sans vulnérabilité connue au niveau modéré.
- Le point de montage React est vérifié avant rendu.

## 17. Robustesse

L'application doit :

- Ne pas planter si jsPDF ne charge pas.
- Ne pas planter si Clipboard est indisponible.
- Ne pas planter si la caméra ou le flash ne sont pas supportés.
- Ne pas planter si l'audio navigateur est bloqué.
- Préserver la lisibilité sur smartphone.
- Éviter les fermetures intempestives de champs pendant la saisie.

## 18. Versionnage

La version visible est affichée en bas de l'application.

Règle projet :

- Toute modification fonctionnelle ou visible doit incrémenter la version.
- Les corrections de design, modules et comportements suivent cette règle.
- La présente spécification correspond à la version v0.59.

Fichiers concernés par la version :

- `src/data/appInfo.ts`
- `package.json`
- `package-lock.json`

## 19. Critères de contrôle avant publication

Avant publication :

- `npm run build` doit réussir.
- L'application doit s'ouvrir en local.
- Aucune erreur console bloquante.
- La version affichée doit être correcte.
- L'accueil doit afficher les modules dans le bon ordre.
- Les boutons doivent être lisibles et centrés.
- Le mode smartphone doit être contrôlé.
- Le mode tablette doit être contrôlé.
- Le mode ordinateur doit être contrôlé.
- La PWA doit être installable sur iPhone.
- Les routes doivent fonctionner après rechargement serveur.

Surveillance ARI :

- Une équipe par défaut.
- Chronomètres à `00:00`.
- Démarrage possible si conditions remplies.
- Noms obligatoires bloquent le démarrage si activés.
- Alarmes déclenchées correctement.
- Validation d'alarme ouvre le contrôle pression.
- PDF généré depuis l'onglet Alertes.
- PDF affiche `Validée`.

Pertes de charge :

- Saisie longueur stable, même avec de grandes valeurs.
- Longueur arrondie à la dizaine.
- Diamètre par défaut 75.
- Ajout de relais fonctionnel.
- Pression sortie relais prise en compte.
- Dénivelé par tronçon pris en compte.
- Alerte sous 2 bar visible.
- Position indicative de relais affichée si nécessaire.
- Schéma vertical lisible.

Mesures d'urgence :

- Recherche avec Entrée.
- Nombre de résultats cohérent.
- Fiches affichées par numéro et titre.
- Clic sur fiche affiche la mesure complète.

Taux mousse :

- Valeurs par défaut correctes.
- Résultats cohérents.
- Aide mémoire accessible.

## 20. Évolutions prévues

Axes possibles :

- Stabiliser encore le module Surveillance ARI.
- Compléter les aides mémoire véhicules.
- Enrichir les mesures d'urgence.
- Ajouter une recherche plus guidée pour les directives.
- Améliorer les exports PDF.
- Ajouter des tests automatisés.
- Ajouter des scénarios de contrôle métier validés localement.

Toute évolution métier doit être relue et validée selon doctrine, procédure locale ou source officielle.
