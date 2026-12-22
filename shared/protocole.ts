/** Ce qui circule entre le navigateur et le serveur. */
import type { Langue } from "./config.ts";
import type { Equipe, Pos, Role, VuePartie } from "./regles.ts";

export type JoueurPublic = { id: string; pseudo: string; equipe: Equipe; role: Role; connecte: boolean };

export type Vue = { code: string; moi: string; hote: string; joueurs: JoueurPublic[]; partie: VuePartie | null };

export type Erreur = "pseudoVide" | "pseudoPris" | "codeInconnu" | "sessionPerdue" | "placeurPris" | "equipesIncompletes" | "manqueDevineur" | "interdit";

export type Action =
  | { type: "choisir"; equipe: Equipe; role: Role }
  /** La langue des mots est celle de l'hôte. */
  | { type: "lancer"; langue: Langue }
  | { type: "placer"; indice: number; pos: Pos }
  | { type: "valider"; pos: Pos }
  | { type: "suivant" }
  | { type: "remplacer"; id: string }
  | { type: "salon" }
  | { type: "quitter" };

export type Session = { code: string; jeton: string };
export type Entree = { session: Session } | { erreur: Erreur };

export type VersServeur = {
  creer: (pseudo: string, rep: (r: Entree) => void) => void;
  rejoindre: (code: string, pseudo: string, rep: (r: Entree) => void) => void;
  reprendre: (session: Session, rep: (r: Entree) => void) => void;
  action: (action: Action, rep: (erreur: Erreur | null) => void) => void;
  /** L'accusé de réception dit au navigateur à partir de quand réécouter les déplacements des autres. */
  deplacer: (pos: Pos, rep: () => void) => void;
};
export type VersClient = {
  etat: (vue: Vue) => void;
  curseur: (pos: Pos) => void;
  /** Adresse sur le Wi-Fi, envoyée seulement à qui a ouvert le jeu via localhost. */
  adresse: (origine: string) => void;
  /** La même place a été ouverte dans un autre onglet. */
  remplace: () => void;
};

const compter = (joueurs: JoueurPublic[], equipe: Equipe, role: Role) =>
  joueurs.filter((j) => j.connecte && j.equipe === equipe && j.role === role).length;

/** Deux placeurs suffisent : les devineurs peuvent arriver en cours de partie. */
export const peutLancer = (joueurs: JoueurPublic[]) => (["A", "B"] as const).every((e) => compter(joueurs, e, "placeur") === 1);

export const placeurAbsent = (joueurs: JoueurPublic[], equipe: Equipe) => compter(joueurs, equipe, "placeur") === 0;

/** Il doit rester au moins un devineur une fois le remplaçant nommé. */
export const peutRemplacer = (joueurs: JoueurPublic[], equipe: Equipe) =>
  placeurAbsent(joueurs, equipe) && compter(joueurs, equipe, "devineur") >= 2;
