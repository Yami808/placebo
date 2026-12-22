const VOYELLE = "aeiouyàâäáéèêëíîïóôöúùûüœæ";
/** Fin de syllabe : devant une consonne (ou ch, ph, tr, bl…) suivie d'une voyelle. */
const SYLLABE = new RegExp(`(?=(?:[cgpt]h|gn|[bcdfgptv][rl]|[^${VOYELLE}])[${VOYELLE}])`, "gi");

/** Coupe un long mot en deux, à la syllabe la plus proche du milieu, pour qu'il reste lisible sur une carte carrée. */
export function couper(mot: string): string[] {
  if (mot.trimEnd().length <= 6) return [mot];
  const coupes = [...mot.matchAll(SYLLABE)].map((m) => m.index).filter((i) => i >= 2 && mot.length - i >= 3
    && !/[cgpt]h|gn|[bcdfgptv][rl]/i.test(mot.slice(i - 1, i + 1)));
  if (!coupes.length) return [mot];
  const milieu = mot.length / 2;
  const i = coupes.reduce((a, b) => (Math.abs(b - milieu) < Math.abs(a - milieu) ? b : a));
  return [`${mot.slice(0, i)}-`, mot.slice(i)];
}

/** Largeur approximative d'un texte en gras, en nombre de caractères moyens. */
export const largeur = (texte: string) => [...texte].reduce((n, c) => n + (/[mwMW]/.test(c) ? 1.6 : /[iljtfrI'’ -]/.test(c) ? 0.65 : 1), 0);
