import type { Equipe } from "../../shared/regles.ts";
import type { Textes } from "./fr.ts";

const NOMS: Record<Equipe, string> = { A: "Foxes", B: "Whales" };

const les = (e: Equipe) => `The ${NOMS[e]}`;
const signe = (n: number) => (n > 0 ? `+${n}` : `${n}`).replace("-", "−");
const points = (n: number) => `${signe(n)} point${Math.abs(n) === 1 ? "" : "s"}`;

export const en: Textes = {
  noms: NOMS,
  les,
  score: (n) => `${n}`.replace("-", "−"),

  pied: { langue: "Language", legal: "Legal notice, terms and privacy" },

  accueil: {
    accroche: "One word hidden on the board. Does your team know how you think?",
    pseudo: "Your nickname",
    code: "Game code",
    creer: "Create a game",
    rejoindre: "Join",
    ou: "or join your friends",
    invitation: (code) => `They're waiting for you in game ${code}.`,
    autrePartie: "Create my own game",
    connexion: "Connecting…",
  },

  salon: {
    titre: "The lobby",
    code: "Game code",
    copier: "Copy link",
    copie: "Link copied!",
    choisis: "Pick your team and your role",
    placeur: "Hider",
    devineurs: "Snipers",
    libre: "Open spot",
    personne: "Nobody yet",
    devenirPlaceur: "Be the hider",
    devenirDevineur: "Be a sniper",
    lancer: "Start the game",
    mots: "The words in this game will be in English.",
    attenteHote: (pseudo) => `${pseudo} will start the game.`,
    incomplet: "Each team needs 1 hider online. Snipers can join during the game.",
    toi: "you",
    hote: "host",
    absent: "away",
  },

  jeu: {
    toi: (role, e) => `You: ${role === "placeur" ? "hider" : "sniper"} for the ${NOMS[e]}`,
    tour: "Your turn!",
    menu: "Menu",
    grille: "Game board",
    grilleActive: "Game board. Tap to place the card, or use the arrow keys.",
    choisirMot: "Pick a word, then place it near whatever it reminds you of.",
    poserMot: (mot) => `Place “${mot}” where your team will look for it.`,
    poser: "Hide it here",
    choisisDabord: "Pick a word first",
    placeurReflechit: (pseudo, e) => `${les(e)} are up: ${pseudo} is hiding a word…`,
    tonPlaceur: (pseudo) => `${pseudo} is hiding a word for you…`,
    chercher: (mot) => `Where is “${mot}”? Move the card together, then confirm.`,
    chut: (mot) => `They're looking for your word “${mot}”. Shh, only you can see where it is!`,
    onCherche: (mot, e) => `${les(e)} are looking for “${mot}”.`,
    prepareVol: "If they miss, you can steal it.",
    voler: (mot) => `They missed! Steal “${mot}”: you get one try.`,
    onVole: (mot, e) => `Missed! ${les(e)} are trying to steal “${mot}”.`,
    valider: "Confirm here",
    bougeDabord: "Move the card first",
    rate: "Miss",
    suspense: (mot) => `“${mot}” was…`,
    trouve: (e, n) => `Found it! ${points(n)} for the ${NOMS[e]}.`,
    vole: (e, n) => `Nice steal! ${points(n)} for the ${NOMS[e]}.`,
    perdu: (mot) => `Nobody found it. “${mot}” leaves the board.`,
    tampon: { trouve: "Found!", vol: "Stolen!", rate: "Lost!" },
    continuer: "Continue",
    mots: (n, max) => `${n}/${max} words`,
    objectif: (n) => `First to ${n} points`,
  },

  fin: {
    gagne: (e) => `${les(e)} win the game!`,
    egalite: "It's a tie! Everybody won, or nobody did.",
    rejouer: "Play again",
    attente: (pseudo) => `${pseudo} can start another game.`,
  },

  absence: {
    placeur: (e) => `${les(e)} have lost their hider.`,
    choisir: "Who takes over?",
    attendreHote: (pseudo) => `${pseudo} can pick a replacement.`,
    devineur: (e) => `The ${NOMS[e]} need one more sniper. Share the code:`,
  },

  menu: {
    titre: "The game",
    placeur: "Hider:",
    fermer: "Close",
    retourSalon: "Stop and go back to the lobby",
    confirmerSalon: "Stop the current game for everyone?",
    quitter: "Leave the game",
    confirmerQuitter: "Leave the game? Your spot will be freed.",
  },

  connexion: {
    perdue: "Connection lost, bringing you back…",
    remplaceTitre: "You're playing in another tab",
    remplaceTexte: "This spot was just opened somewhere else.",
    reprendreIci: "Play here instead",
  },

  erreurs: {
    pseudoVide: "Pick a nickname to join.",
    pseudoPris: "That nickname is already taken in this game. If it's yours, try again in a few seconds.",
    codeInconnu: "No game with this code. Check it with the host.",
    sessionPerdue: "This game no longer exists. You can create a new one.",
    placeurPris: "This team already has a hider.",
    equipesIncompletes: "Each team needs 1 hider online. Snipers can join during the game.",
    manqueDevineur: "The team must keep at least one sniper.",
    interdit: "",
  },
};
