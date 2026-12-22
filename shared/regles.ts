/** Règles du jeu : fonctions pures, sans réseau ni interface. */
import { CONFIG } from "./config.ts";

export type Equipe = "A" | "B";
export type Role = "placeur" | "devineur";
/** Pour ajouter des images : `| { type: "image"; valeur: string }`, puis les afficher dans client/Grille.tsx. */
export type Carte = { type: "mot"; valeur: string };
export type Pos = { x: number; y: number };
export type CartePosee = { carte: Carte; pos: Pos };
export type Phase = "placement" | "devinette" | "vol" | "revelation" | "fin";
export type Resultat = "trouve" | "vol" | "rate";
export type Hasard = () => number;

/** État complet, réservé au serveur : il contient les secrets. */
export type Partie = {
  phase: Phase;
  equipeActive: Equipe;
  scores: Record<Equipe, number>;
  grille: CartePosee[];
  pioche: Carte[];
  propositions: Carte[];
  secret: (CartePosee & { placeurId: string }) | null;
  /** Carte que les devineurs déplacent ; null tant que personne n'y a touché. */
  curseur: Pos | null;
  essai: Pos | null;
  essaiVol: Pos | null;
  resultat: Resultat | null;
};

/** Ce qu'un joueur donné a le droit de voir. */
export type VuePartie = {
  phase: Phase;
  equipeActive: Equipe;
  scores: Record<Equipe, number>;
  grille: CartePosee[];
  carte: Carte | null;
  curseur: Pos | null;
  essai: Pos | null;
  essaiVol: Pos | null;
  resultat: Resultat | null;
  gagnant: Equipe | null;
  /** Est-ce à ce joueur d'agir ? */
  aMoi: boolean;
  /** Vraie position : pour tous à la révélation, pour le seul placeur avant. */
  vraiePos: Pos | null;
  /** Vide sauf pour le placeur qui doit choisir. */
  propositions: Carte[];
};

export const autre = (equipe: Equipe): Equipe => (equipe === "A" ? "B" : "A");
export const equipeAuJeu = (p: { phase: Phase; equipeActive: Equipe }) => (p.phase === "vol" ? autre(p.equipeActive) : p.equipeActive);

const { grille: G, carte: C } = CONFIG;
const MIN = { x: C.largeur / 2, y: C.hauteur / 2 };
const MAX = { x: G.largeur - MIN.x, y: G.hauteur - MIN.y };
export const CENTRE: Pos = { x: G.largeur / 2, y: G.hauteur / 2 };

const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));
export const distance = (a: Pos, b: Pos) => Math.hypot(a.x - b.x, a.y - b.y);
export const estTrouve = (essai: Pos, vraie: Pos) => distance(essai, vraie) <= CONFIG.rayonZone;

/** Dans la grille, en unités entières, sans chevaucher une carte posée. Accepte des données non fiables. */
export function estPlaceValide(grille: CartePosee[], pos: Pos): boolean {
  return (
    Number.isInteger(pos?.x) && Number.isInteger(pos?.y) &&
    pos.x >= MIN.x && pos.x <= MAX.x && pos.y >= MIN.y && pos.y <= MAX.y &&
    grille.every((c) => Math.abs(c.pos.x - pos.x) >= C.largeur || Math.abs(c.pos.y - pos.y) >= C.hauteur)
  );
}

/**
 * Place libre la plus proche de `pos`, ou null si la grille est bouchée.
 * Le point le plus proche est toujours sur `pos` elle-même ou au ras d'une carte.
 */
export function placeLaPlusProche(grille: CartePosee[], pos: Pos): Pos | null {
  const voulu = { x: borner(pos.x, MIN.x, MAX.x), y: borner(pos.y, MIN.y, MAX.y) };
  const xs = [voulu.x, ...grille.flatMap((c) => [c.pos.x - C.largeur, c.pos.x + C.largeur])];
  const ys = [voulu.y, ...grille.flatMap((c) => [c.pos.y - C.hauteur, c.pos.y + C.hauteur])];
  let meilleure: Pos | null = null;
  for (const x of xs) {
    for (const y of ys) {
      const p = { x, y };
      if ((!meilleure || distance(p, voulu) < distance(meilleure, voulu)) && estPlaceValide(grille, p)) meilleure = p;
    }
  }
  return meilleure;
}

function melanger<T>(liste: T[], hasard: Hasard): T[] {
  const r = [...liste];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Début de tour : pioche les propositions du placeur de `equipeActive`. */
function commencerTour(p: Partie, hasard: Hasard): Partie {
  const pioche = melanger(p.pioche, hasard);
  return {
    ...p,
    phase: "placement",
    propositions: pioche.slice(0, CONFIG.propositions),
    pioche: pioche.slice(CONFIG.propositions),
    secret: null,
    curseur: null,
    essai: null,
    essaiVol: null,
    resultat: null,
  };
}

export function nouvellePartie(mots: string[], hasard: Hasard): Partie {
  const pioche = melanger(mots.map((valeur): Carte => ({ type: "mot", valeur })), hasard);
  const grille: CartePosee[] = [];
  for (const carte of pioche.splice(0, CONFIG.motsDepart)) {
    const auHasard = { x: hasard() * G.largeur, y: hasard() * G.hauteur };
    const pos = placeLaPlusProche(grille, auHasard);
    if (pos) grille.push({ carte, pos });
  }
  const vide: Partie = {
    phase: "placement",
    equipeActive: hasard() < 0.5 ? "A" : "B",
    scores: { A: 0, B: 0 },
    grille, pioche,
    propositions: [], secret: null, curseur: null, essai: null, essaiVol: null, resultat: null,
  };
  return commencerTour(vide, hasard);
}

/** Est-ce à ce joueur d'agir ? Celui qui a posé le mot ne peut jamais le deviner, même s'il a changé de rôle. */
export function peutJouer(p: Partie, joueur: { id: string; equipe: Equipe; role: Role }): boolean {
  if (joueur.equipe !== equipeAuJeu(p)) return false;
  if (p.phase === "placement") return joueur.role === "placeur";
  return (p.phase === "devinette" || p.phase === "vol") && joueur.role === "devineur" && joueur.id !== p.secret?.placeurId;
}

/** Les coups renvoient le nouvel état, ou null si le coup est interdit. */
export function placer(p: Partie, placeurId: string, indice: number, pos: Pos): Partie | null {
  if (p.phase !== "placement" || !Number.isInteger(indice) || !p.propositions[indice] || !estPlaceValide(p.grille, pos)) return null;
  return {
    ...p,
    phase: "devinette",
    secret: { carte: p.propositions[indice], pos: { x: pos.x, y: pos.y }, placeurId },
    pioche: [...p.pioche, ...p.propositions.filter((_, i) => i !== indice)],
    propositions: [],
  };
}

export function deplacer(p: Partie, pos: Pos): Partie | null {
  if ((p.phase !== "devinette" && p.phase !== "vol") || !estPlaceValide(p.grille, pos)) return null;
  return { ...p, curseur: { x: pos.x, y: pos.y } };
}

export function valider(p: Partie, pos: Pos): Partie | null {
  const deplacee = deplacer(p, pos);
  if (!deplacee || !p.secret) return null;
  const essai = deplacee.curseur!;
  const trouve = estTrouve(essai, p.secret.pos);
  const marquer = (equipe: Equipe, points: number) => ({ ...p.scores, [equipe]: p.scores[equipe] + points });

  if (p.phase === "devinette") {
    return trouve
      ? { ...p, phase: "revelation", curseur: null, essai, resultat: "trouve", scores: marquer(p.equipeActive, CONFIG.points.trouve) }
      : { ...p, phase: "vol", curseur: null, essai, scores: marquer(p.equipeActive, CONFIG.points.rate) };
  }
  return {
    ...p,
    phase: "revelation",
    curseur: null,
    essaiVol: essai,
    resultat: trouve ? "vol" : "rate",
    scores: trouve ? marquer(autre(p.equipeActive), CONFIG.points.vol) : p.scores,
  };
}

/** Après la révélation : garde ou retire le mot, puis fin de partie ou tour de l'autre équipe. */
export function suivant(p: Partie, hasard: Hasard): Partie | null {
  if (p.phase !== "revelation" || !p.secret) return null;
  const { carte, pos } = p.secret;
  const grille = p.resultat === "rate" ? p.grille : [...p.grille, { carte, pos }];
  const finie =
    Math.max(p.scores.A, p.scores.B) >= CONFIG.scoreCible ||
    grille.length >= CONFIG.limiteMots ||
    p.pioche.length < CONFIG.propositions ||
    !placeLaPlusProche(grille, CENTRE);
  if (finie) return { ...p, grille, phase: "fin", secret: null, essai: null, essaiVol: null };
  return commencerTour({ ...p, grille, equipeActive: autre(p.equipeActive) }, hasard);
}

export function gagnant(p: Partie): Equipe | null {
  if (p.phase !== "fin" || p.scores.A === p.scores.B) return null;
  return p.scores.A > p.scores.B ? "A" : "B";
}

/** Seul passage de l'état vers les navigateurs : tout ce qui est secret est filtré ici. */
export function vuePour(p: Partie, joueur: { id: string; equipe: Equipe; role: Role }): VuePartie {
  const aMoi = peutJouer(p, joueur);
  const voitSecret = p.phase === "revelation" || p.secret?.placeurId === joueur.id;
  return {
    phase: p.phase,
    equipeActive: p.equipeActive,
    scores: p.scores,
    grille: p.grille,
    carte: p.secret?.carte ?? null,
    curseur: p.curseur,
    essai: p.essai,
    essaiVol: p.essaiVol,
    resultat: p.resultat,
    gagnant: gagnant(p),
    aMoi,
    vraiePos: voitSecret ? (p.secret?.pos ?? null) : null,
    propositions: p.phase === "placement" && aMoi ? p.propositions : [],
  };
}
