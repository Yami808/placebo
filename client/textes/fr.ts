/** Tous les textes de l'interface en français ; en.ts et es.ts ont la même forme. Le nom du jeu est dans shared/config.ts. Les espaces devant « ! ? : » sont insécables. */
import type { Erreur } from "../../shared/protocole.ts";
import type { Equipe } from "../../shared/regles.ts";

const NOMS: Record<Equipe, string> = { A: "Renards", B: "Baleines" };

const les = (e: Equipe) => `Les ${NOMS[e]}`;
const signe = (n: number) => (n > 0 ? `+${n}` : `${n}`).replace("-", "−");
const points = (n: number) => `${signe(n)} point${Math.abs(n) > 1 ? "s" : ""}`;

export const fr = {
  noms: NOMS,
  les,
  score: (n: number) => `${n}`.replace("-", "−"),

  pied: { langue: "Langue", legal: "Mentions légales, conditions et confidentialité" },

  accueil: {
    accroche: "Un mot caché sur la grille. Ton équipe sait-elle comment tu penses ?",
    pseudo: "Ton pseudo",
    code: "Code de la partie",
    creer: "Créer une partie",
    rejoindre: "Rejoindre",
    ou: "ou rejoins des amis",
    invitation: (code: string) => `On t'attend dans la partie ${code}.`,
    autrePartie: "Créer ma propre partie",
    connexion: "Connexion…",
  },

  salon: {
    titre: "Le salon",
    code: "Code de la partie",
    copier: "Copier le lien",
    copie: "Lien copié !",
    choisis: "Choisis ton équipe et ton rôle",
    placeur: "Planqueur",
    devineurs: "Snipers",
    libre: "Place libre",
    personne: "Personne pour l'instant",
    devenirPlaceur: "Être planqueur",
    devenirDevineur: "Être sniper",
    lancer: "Lancer la partie",
    mots: "Les mots de la partie seront en français.",
    attenteHote: (pseudo: string) => `${pseudo} va lancer la partie.`,
    incomplet: "Il faut 1 planqueur connecté dans chaque équipe. Les snipers peuvent arriver en cours de partie.",
    toi: "toi",
    hote: "hôte",
    absent: "absent",
  },

  jeu: {
    toi: (role: "placeur" | "devineur", e: Equipe) => `Toi : ${role === "placeur" ? "planqueur" : "sniper"} des ${NOMS[e]}`,
    tour: "À toi !",
    menu: "Menu",
    grille: "Grille de jeu",
    grilleActive: "Grille de jeu. Touche pour poser la carte, ou utilise les flèches du clavier.",
    choisirMot: "Choisis un mot, puis pose-le près de ce qui lui ressemble.",
    poserMot: (mot: string) => `Pose « ${mot} » là où ton équipe le cherchera.`,
    poser: "Poser ici en secret",
    choisisDabord: "Choisis d'abord un mot",
    placeurReflechit: (pseudo: string, e: Equipe) => `${les(e)} jouent : ${pseudo} cache un mot…`,
    tonPlaceur: (pseudo: string) => `${pseudo} cache un mot pour toi…`,
    chercher: (mot: string) => `Où est « ${mot} » ? Déplacez la carte ensemble, puis validez.`,
    chut: (mot: string) => `On cherche ton mot « ${mot} ». Chut, toi seul vois où il est !`,
    onCherche: (mot: string, e: Equipe) => `${les(e)} cherchent « ${mot} ».`,
    prepareVol: "S'ils ratent, vous pourrez le voler.",
    voler: (mot: string) => `Raté pour eux ! Volez « ${mot} » : un seul essai.`,
    onVole: (mot: string, e: Equipe) => `Raté ! ${les(e)} tentent de voler « ${mot} ».`,
    valider: "Valider ici",
    bougeDabord: "Déplace d'abord la carte",
    rate: "Raté",
    suspense: (mot: string) => `« ${mot} » était…`,
    trouve: (e: Equipe, n: number) => `Trouvé ! ${points(n)} pour les ${NOMS[e]}.`,
    vole: (e: Equipe, n: number) => `Bien volé ! ${points(n)} pour les ${NOMS[e]}.`,
    perdu: (mot: string) => `Personne n'a trouvé. « ${mot} » quitte la grille.`,
    tampon: { trouve: "Trouvé !", vol: "Volé !", rate: "Perdu !" },
    continuer: "Continuer",
    mots: (n: number, max: number) => `${n}/${max} mots`,
    objectif: (n: number) => `Objectif ${n} points`,
  },

  fin: {
    gagne: (e: Equipe) => `${les(e)} gagnent la partie !`,
    egalite: "Égalité ! Tout le monde a gagné, ou personne.",
    rejouer: "Rejouer",
    attente: (pseudo: string) => `${pseudo} peut relancer une partie.`,
  },

  absence: {
    placeur: (e: Equipe) => `${les(e)} n'ont plus de planqueur.`,
    choisir: "Qui le remplace ?",
    attendreHote: (pseudo: string) => `${pseudo} peut choisir un remplaçant.`,
    devineur: (e: Equipe) => `Il faut un sniper de plus chez les ${NOMS[e]}. Partage le code :`,
  },

  menu: {
    titre: "La partie",
    placeur: "Planqueur :",
    fermer: "Fermer",
    retourSalon: "Arrêter et revenir au salon",
    confirmerSalon: "Arrêter la partie en cours pour tout le monde ?",
    quitter: "Quitter la partie",
    confirmerQuitter: "Quitter la partie ? Ta place sera libérée.",
  },

  connexion: {
    perdue: "Connexion perdue, on te ramène…",
    remplaceTitre: "Tu joues dans un autre onglet",
    remplaceTexte: "Cette place vient d'être ouverte ailleurs.",
    reprendreIci: "Reprendre ici",
  },

  erreurs: {
    pseudoVide: "Choisis un pseudo pour entrer.",
    pseudoPris: "Ce pseudo est déjà pris dans cette partie. Si c'est le tien, réessaie dans quelques secondes.",
    codeInconnu: "Aucune partie avec ce code. Vérifie-le auprès de l'hôte.",
    sessionPerdue: "Cette partie n'existe plus. Tu peux en créer une nouvelle.",
    placeurPris: "Il y a déjà un planqueur dans cette équipe.",
    equipesIncompletes: "Il faut 1 planqueur connecté dans chaque équipe. Les snipers peuvent arriver en cours de partie.",
    manqueDevineur: "Il faut garder au moins un sniper dans l'équipe.",
    interdit: "",
  } satisfies Record<Erreur, string>,
};

export type Textes = typeof fr;
