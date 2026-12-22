/** Les parties en mémoire : joueurs, hôte, rôles. Aucun code réseau ici. */
import { randomInt, randomUUID } from "node:crypto";
import { CONFIG } from "../shared/config.ts";
import { MOTS } from "../shared/mots.ts";
import { peutLancer, peutRemplacer, placeurAbsent, type Action, type Erreur, type Vue } from "../shared/protocole.ts";
import { deplacer, equipeAuJeu, nouvellePartie, peutJouer, placer, suivant, valider, vuePour, type Equipe, type Partie, type Pos, type Role } from "../shared/regles.ts";

export type Joueur = {
  id: string;
  jeton: string;
  pseudo: string;
  equipe: Equipe;
  role: Role;
  connecte: boolean;
  absentDepuis: number;
  socketId: string;
};
export type Salon = { code: string; hote: string; joueurs: Joueur[]; partie: Partie | null; suppression?: NodeJS.Timeout };

export const salons = new Map<string, Salon>();

const hasard = () => randomInt(2 ** 32) / 2 ** 32;
/** Sans O/0, I/1/L, B/8, S/5, Z/2. */
const ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";

function nouveauCode(): string {
  let code: string;
  do code = Array.from({ length: CONFIG.longueurCode }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  while (salons.has(code));
  return code;
}

export function creerSalon(): Salon {
  const salon: Salon = { code: nouveauCode(), hote: "", joueurs: [], partie: null };
  salons.set(salon.code, salon);
  return salon;
}

export const nettoyerPseudo = (pseudo: unknown) =>
  typeof pseudo === "string" ? [...pseudo.trim().replace(/\s+/g, " ")].slice(0, CONFIG.longueurPseudo).join("").trim() : "";

/**
 * Un pseudo dont le joueur est déconnecté rend sa place : onglet fermé, autre appareil.
 * Sinon, équipe la moins nombreuse. Dans le salon, on propose le rôle de placeur s'il est libre ; en cours de partie, toujours devineur.
 */
export function ajouterJoueur(salon: Salon, pseudo: string): Joueur | Erreur {
  if (!pseudo) return "pseudoVide";
  const homonyme = salon.joueurs.find((j) => j.pseudo.toLowerCase() === pseudo.toLowerCase());
  if (homonyme) return homonyme.connecte ? "pseudoPris" : homonyme;
  const taille = (e: Equipe) => salon.joueurs.filter((j) => j.connecte && j.equipe === e).length;
  const ecart = taille("A") - taille("B");
  // À égalité en cours de partie, l'équipe qui joue : c'est elle qui peut être bloquée sans devineur.
  const equipe: Equipe = ecart > 0 ? "B" : ecart < 0 || !salon.partie ? "A" : equipeAuJeu(salon.partie);
  const role: Role = !salon.partie && !salon.joueurs.some((j) => j.equipe === equipe && j.role === "placeur") ? "placeur" : "devineur";
  const joueur: Joueur = { id: randomUUID(), jeton: randomUUID(), pseudo, equipe, role, connecte: true, absentDepuis: 0, socketId: "" };
  salon.joueurs.push(joueur);
  salon.hote ||= joueur.id;
  return joueur;
}

/** Donne la partie à un joueur connecté si l'hôte est parti ou absent depuis trop longtemps. */
export function verifierHote(salon: Salon): void {
  const hote = salon.joueurs.find((j) => j.id === salon.hote);
  if (hote && (hote.connecte || Date.now() - hote.absentDepuis < CONFIG.delaiHoteMs)) return;
  salon.hote = salon.joueurs.find((j) => j.connecte)?.id ?? salon.hote;
}

export function retirerJoueur(salon: Salon, joueur: Joueur): void {
  salon.joueurs = salon.joueurs.filter((j) => j !== joueur);
  verifierHote(salon);
}

export function vueSalon(salon: Salon, joueur: Joueur): Vue {
  return {
    code: salon.code,
    moi: joueur.id,
    hote: salon.hote,
    joueurs: salon.joueurs.map(({ id, pseudo, equipe, role, connecte }) => ({ id, pseudo, equipe, role, connecte })),
    partie: salon.partie && vuePour(salon.partie, joueur),
  };
}

export function bougerCurseur(salon: Salon, joueur: Joueur, pos: Pos): Pos | null {
  const p = salon.partie;
  const suite = p && peutJouer(p, joueur) ? deplacer(p, pos) : null;
  if (!suite) return null;
  salon.partie = suite;
  return suite.curseur;
}

/** Applique une action, ou renvoie pourquoi elle est refusée. `action` vient du réseau : rien n'est supposé valide. */
export function traiter(salon: Salon, joueur: Joueur, action: Action): Erreur | null {
  const p = salon.partie;
  const estHote = salon.hote === joueur.id;
  const jouer = (suite: Partie | null): Erreur | null => {
    if (!suite) return "interdit";
    salon.partie = suite;
    return null;
  };

  switch (action?.type) {
    case "choisir": {
      const { equipe, role } = action;
      if (p || (equipe !== "A" && equipe !== "B") || (role !== "placeur" && role !== "devineur")) return "interdit";
      if (role === "placeur") {
        const actuel = salon.joueurs.find((j) => j !== joueur && j.equipe === equipe && j.role === "placeur");
        if (actuel?.connecte) return "placeurPris";
        if (actuel) actuel.role = "devineur";
      }
      Object.assign(joueur, { equipe, role });
      return null;
    }
    case "lancer":
      if (p || !estHote) return "interdit";
      if (!peutLancer(salon.joueurs)) return "equipesIncompletes";
      // Langue absente (page ouverte avant une mise à jour) ou inconnue : français.
      return jouer(nouvellePartie(typeof action.langue === "string" && Object.hasOwn(MOTS, action.langue) ? MOTS[action.langue] : MOTS.fr, hasard));
    case "placer":
      return jouer(p && peutJouer(p, joueur) ? placer(p, joueur.id, action.indice, action.pos) : null);
    case "valider":
      return jouer(p && peutJouer(p, joueur) ? valider(p, action.pos) : null);
    case "suivant":
      return jouer(p && suivant(p, hasard));
    case "remplacer": {
      const elu = salon.joueurs.find((j) => j.id === action.id && j.connecte && j.role === "devineur");
      if (!p || !estHote || !elu || !placeurAbsent(salon.joueurs, elu.equipe)) return "interdit";
      if (!peutRemplacer(salon.joueurs, elu.equipe)) return "manqueDevineur";
      for (const j of salon.joueurs) if (j.equipe === elu.equipe && j.role === "placeur") j.role = "devineur";
      elu.role = "placeur";
      return null;
    }
    case "salon":
      if (!p || !estHote) return "interdit";
      salon.partie = null;
      return null;
    default:
      return "interdit";
  }
}
