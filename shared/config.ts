/** Le nom du jeu : le changer ici suffit. */
export const NOM_DU_JEU = "Placebo";

/** Adresse e-mail publiée dans les pages légales (client/legal/). */
export const CONTACT = "contact@larplab.dev";

export const LANGUES = { fr: "Français", en: "English", es: "Español" };
export type Langue = keyof typeof LANGUES;

/** Tous les réglages. Les distances sont en unités de grille, jamais en pixels. */
export const CONFIG = {
  grille: { largeur: 1200, hauteur: 1500 },
  carte: { largeur: 160, hauteur: 160 },

  /** Distance maximale entre les centres pour que ce soit « trouvé ». */
  rayonZone: 216,

  points: { trouve: 2, rate: -1, vol: 1 },
  scoreCible: 5,

  /** Mots posés au hasard au début. */
  motsDepart: 4,
  /** La partie s'arrête quand la grille contient ce nombre de mots. */
  limiteMots: 16,
  /** Mots proposés au placeur à chaque tour. */
  propositions: 3,

  longueurCode: 4,
  longueurPseudo: 14,

  /** Délai avant qu'un hôte déconnecté soit remplacé (laisse le temps de recharger la page). */
  delaiHoteMs: 15_000,
  /** Délai avant de supprimer une partie où plus personne n'est connecté. */
  delaiPartieVideMs: 10 * 60_000,
};
