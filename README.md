# Jeu de mots en équipes, en temps réel

Le nom du jeu se change à un seul endroit : `NOM_DU_JEU` dans `shared/config.ts`.

## Lancer

Il faut [Node.js](https://nodejs.org) 24 ou plus récent.

```
npm start
```

Cette commande installe ce qui manque, construit la page et démarre le jeu. Elle affiche deux adresses : une pour ce PC, une pour les téléphones sur le même Wi-Fi. Au premier lancement, si Windows demande d'autoriser Node.js sur le réseau, accepte pour les réseaux **privés**, sinon les téléphones ne pourront pas entrer.

Pour jouer seul à plusieurs, ouvre le lien de la partie dans plusieurs onglets : chaque onglet est un joueur.

Autre port : `$env:PORT=8080; npm start` dans PowerShell.

## Tester

```
npm test
```

Vérifie les types, les règles, puis joue une partie complète avec 4 joueurs sur un vrai serveur, en contrôlant chaque message reçu : la position secrète ne doit jamais y figurer avant la révélation.

## Modifier

Après chaque changement, arrête le jeu (Ctrl+C) et relance `npm start`.

| Quoi | Où |
| --- | --- |
| Rayon, points, score cible, limite de mots, délais | `shared/config.ts` |
| Mots par langue (14 caractères maximum, sans doublon) | `shared/mots.ts` |
| Textes et noms d'équipe par langue | `client/textes/` |
| Pages légales par langue | `client/legal/` |
| Adresse e-mail des pages légales | `CONTACT` dans `shared/config.ts` |
| Couleurs et animations | `client/style.css` |

## Langues

Français, anglais, espagnol. Chacun voit l'interface dans la langue de son navigateur, ou celle choisie en bas de page. Les mots, communs à tous, suivent la langue de l'hôte au lancement.

Pour en ajouter une : `LANGUES` dans `shared/config.ts`, une liste dans `shared/mots.ts`, un fichier dans `client/textes/` et un dans `client/legal/`. `npm test` signale ce qui manque dans les deux premiers.

## Organisation

- `shared/regles.ts` : les règles, en fonctions pures. `vuePour` décide de ce que chaque joueur a le droit de voir.
- `server/` : parties en mémoire, connexions (`jeu.ts`, commun à Node et Cloudflare), envoi de la page.
- `client/` : l'interface. Le code est du React, exécuté par Preact (plus léger).

## Sur Cloudflare

Adresse : https://placebo.larplab.dev, réglée par `routes` dans `wrangler.jsonc`. Cloudflare sert la page ; un seul Durable Object (`server/worker.js`) garde toutes les parties en mémoire.

- Essayer en local : `npm run cf:dev`
- Mettre en ligne : un push sur `main` suffit, Cloudflare construit et publie tout seul. Lance `npm test` avant. À la main : `npm run cf:deploy`

Une mise en ligne efface les parties en cours. Si tous les joueurs se déconnectent en même temps, Cloudflare peut effacer la partie avant les 10 minutes prévues.

## Sur un VPS

`npm ci && npm run build`, puis `npm run serve`. Avec HTTPS derrière un proxy (nginx, Caddy), autorise les WebSockets. Un redémarrage du serveur efface les parties en cours.
