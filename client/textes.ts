/** Choisit la langue au chargement : celle déjà choisie, sinon celle du navigateur, sinon l'anglais. */
import { LANGUES, type Langue } from "../shared/config.ts";
import { en } from "./textes/en.ts";
import { es } from "./textes/es.ts";
import { fr, type Textes } from "./textes/fr.ts";

const TEXTES: Record<Langue, Textes> = { fr, en, es };
const CLE = "langue";

export const LANGUE = [localStorage.getItem(CLE), ...navigator.languages]
  .map((l) => l?.split("-")[0])
  .find((l): l is Langue => !!l && Object.hasOwn(LANGUES, l)) ?? "en";
document.documentElement.lang = LANGUE;

export const T = TEXTES[LANGUE];
export const EQUIPES = { A: { nom: T.noms.A, embleme: "🦊" }, B: { nom: T.noms.B, embleme: "🐳" } };

/** Recharger suffit : la session de l'onglet ramène le joueur à sa place. */
export function changerLangue(langue: string) {
  localStorage.setItem(CLE, langue);
  location.reload();
}
