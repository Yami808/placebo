import assert from "node:assert/strict";
import { test } from "node:test";
import { CONFIG } from "../shared/config.ts";
import { MOTS as BANQUES } from "../shared/mots.ts";
import {
  CENTRE, autre, estPlaceValide, estTrouve, gagnant, nouvellePartie, peutJouer, placeLaPlusProche, placer, suivant, valider, vuePour,
  type CartePosee, type Partie, type Pos,
} from "../shared/regles.ts";

const MOTS = BANQUES.fr;
const R = CONFIG.rayonZone;
const { trouve: TROUVE, rate: RATE, vol: VOL } = CONFIG.points;
const { grille: G, carte: C } = CONFIG;
const VRAIE = { x: 300, y: 300 };
const LOIN = { x: 800, y: 1100 };

/** Partie en phase devinette, équipe A active, grille vide, mot caché en VRAIE. */
function devinette(modif: Partial<Partie> = {}): Partie {
  const p = { ...nouvellePartie(MOTS, Math.random), grille: [], equipeActive: "A" as const, ...modif };
  return placer(p, "placeurA", 0, VRAIE)!;
}
const carte = (x: number, y: number): CartePosee => ({ carte: { type: "mot", valeur: `${x}-${y}` }, pos: { x, y } });

test("banque : assez de mots, 14 caractères maximum, sans doublon", () => {
  for (const mots of Object.values(BANQUES)) {
    assert.ok(mots.length >= 100);
    assert.deepEqual(mots.filter((m) => !m || [...m].length > 14), []);
    assert.equal(new Set(mots.map((m) => m.toLowerCase())).size, mots.length);
  }
});

test("départ : mots posés sans chevauchement, propositions distinctes", () => {
  for (let i = 0; i < 300; i++) {
    const p = nouvellePartie(MOTS, Math.random);
    assert.equal(p.grille.length, CONFIG.motsDepart);
    p.grille.forEach((c, k) => assert.ok(estPlaceValide(p.grille.toSpliced(k, 1), c.pos)));
    assert.equal(p.propositions.length, CONFIG.propositions);
    const tous = [...p.grille.map((c) => c.carte), ...p.propositions, ...p.pioche].map((c) => c.valeur);
    assert.equal(new Set(tous).size, MOTS.length);
  }
});

test("zone : la limite exacte compte comme trouvé", () => {
  assert.ok(estTrouve({ x: 300 + R, y: 300 }, VRAIE));
  assert.ok(!estTrouve({ x: 300 + R + 1, y: 300 }, VRAIE));
  assert.ok(!estTrouve({ x: 300 + R, y: 300 + R }, VRAIE));
});

test("placement : refuse hors grille, chevauchement et données invalides", () => {
  const grille = [carte(500, 500)];
  assert.ok(estPlaceValide(grille, { x: 500 + C.largeur, y: 500 }));
  assert.ok(!estPlaceValide(grille, { x: 499 + C.largeur, y: 500 }));
  assert.ok(!estPlaceValide([], { x: C.largeur / 2 - 1, y: 500 }));
  for (const pos of [null, undefined, {}, { x: "500", y: 200 }, { x: NaN, y: 200 }, { x: 500.5, y: 200 }]) assert.ok(!estPlaceValide([], pos as Pos));
  const p = nouvellePartie(MOTS, Math.random);
  const libre = placeLaPlusProche(p.grille, CENTRE)!;
  for (const indice of [-1, 3, 0.5, "length"]) assert.equal(placer(p, "x", indice as number, libre), null);
  assert.equal(placer(p, "x", 0, p.grille[0].pos), null);
});

test("place la plus proche : toujours valide, et null si la grille est bouchée", () => {
  assert.deepEqual(placeLaPlusProche([carte(500, 500)], { x: 500, y: 510 }), { x: 500, y: 500 + C.hauteur });
  assert.deepEqual(placeLaPlusProche([], { x: -50, y: 9999 }), { x: C.largeur / 2, y: G.hauteur - C.hauteur / 2 });
  const pleine: CartePosee[] = [];
  for (let x = C.largeur / 2; x < G.largeur; x += C.largeur) for (let y = C.hauteur / 2; y < G.hauteur; y += C.hauteur) pleine.push(carte(x, y));
  assert.equal(placeLaPlusProche(pleine, CENTRE), null);
});

test("placement : les mots non choisis retournent dans la pioche", () => {
  const avant = nouvellePartie(MOTS, Math.random);
  const apres = placer(avant, "x", 1, placeLaPlusProche(avant.grille, CENTRE)!)!;
  assert.deepEqual(apres.secret!.carte, avant.propositions[1]);
  assert.equal(apres.pioche.length, MOTS.length - CONFIG.motsDepart - 1);
  assert.ok(!apres.pioche.includes(avant.propositions[1]));
});

test("trouvé : points, le mot reste, l'autre équipe joue", () => {
  const p = valider(devinette(), VRAIE)!;
  assert.deepEqual([p.phase, p.resultat, p.scores], ["revelation", "trouve", { A: TROUVE, B: 0 }]);
  const s = suivant(p, Math.random)!;
  assert.deepEqual(s.grille.at(-1), { carte: p.secret!.carte, pos: VRAIE });
  assert.deepEqual([s.phase, s.equipeActive], ["placement", "B"]);
});

test("raté puis vol réussi : pénalité, point de vol, le mot reste", () => {
  const rate = valider(devinette(), LOIN)!;
  assert.deepEqual([rate.phase, rate.scores, rate.essai], ["vol", { A: RATE, B: 0 }, LOIN]);
  const vol = valider(rate, VRAIE)!;
  assert.deepEqual([vol.resultat, vol.scores], ["vol", { A: RATE, B: VOL }]);
  const s = suivant(vol, Math.random)!;
  assert.equal(s.grille.length, 1);
  assert.equal(s.equipeActive, "B");
});

test("vol raté : pas de pénalité, mot retiré et jamais repioché", () => {
  const p = valider(valider(devinette(), LOIN)!, LOIN)!;
  assert.deepEqual([p.resultat, p.scores], ["rate", { A: RATE, B: 0 }]);
  const s = suivant(p, Math.random)!;
  assert.equal(s.grille.length, 0);
  assert.ok(![...s.pioche, ...s.propositions].includes(p.secret!.carte));
  assert.equal(valider(p, VRAIE), null, "un seul essai de vol");
});

test("rôles : seuls les bons joueurs agissent, jamais celui qui a posé le mot", () => {
  const j = (id: string, equipe: "A" | "B", role: "placeur" | "devineur") => ({ id, equipe, role });
  const p = devinette();
  assert.ok(peutJouer(p, j("a", "A", "devineur")));
  assert.ok(!peutJouer(p, j("placeurA", "A", "devineur")));
  assert.ok(!peutJouer(p, j("b", "B", "devineur")));
  const vol = valider(p, LOIN)!;
  assert.ok(peutJouer(vol, j("b", "B", "devineur")));
  assert.ok(!peutJouer(vol, j("pb", "B", "placeur")));
  assert.ok(!peutJouer(vol, j("a", "A", "devineur")));
});

test("fin : score cible, par un point normal ou par un vol", () => {
  const p = suivant(valider(devinette({ scores: { A: CONFIG.scoreCible - TROUVE, B: CONFIG.scoreCible - VOL } }), VRAIE)!, Math.random)!;
  assert.deepEqual([p.phase, gagnant(p)], ["fin", "A"]);
  const v = suivant(valider(valider(devinette({ scores: { A: CONFIG.scoreCible - TROUVE, B: CONFIG.scoreCible - VOL } }), LOIN)!, VRAIE)!, Math.random)!;
  assert.deepEqual([v.phase, gagnant(v)], ["fin", "B"]);
});

test("fin : grille pleine, le meilleur score gagne, égalité possible", () => {
  const grille: CartePosee[] = [];
  for (let i = 0; i < CONFIG.limiteMots - 1; i++) grille.push(carte(C.largeur * (0.5 + (i % 4)), G.hauteur - C.hauteur * (0.5 + Math.floor(i / 4))));
  const jouer = (scores: Partie["scores"], essais: Pos[]) => suivant(essais.reduce((p, e) => valider(p, e)!, devinette({ grille, scores })), Math.random)!;
  const libre = { x: 800, y: 100 };
  assert.deepEqual([jouer({ A: -TROUVE - 1, B: 0 }, [VRAIE])].map((p) => [p.phase, gagnant(p)]), [["fin", "B"]]);
  assert.deepEqual([jouer({ A: -TROUVE, B: 0 }, [VRAIE])].map((p) => [p.phase, gagnant(p)]), [["fin", null]]);
  assert.equal(jouer({ A: 0, B: 0 }, [libre, libre]).phase, "placement", "mot retiré : la limite n'est pas atteinte");
});

test("vue : le secret n'est visible que du placeur avant la révélation", () => {
  const moi = { id: "placeurA", equipe: "A", role: "placeur" } as const;
  const autres = [
    { id: "a", equipe: "A", role: "devineur" }, { id: "b", equipe: "B", role: "devineur" }, { id: "pb", equipe: "B", role: "placeur" },
  ] as const;
  const debut = { ...nouvellePartie(MOTS, Math.random), equipeActive: "A" as const };
  assert.equal(vuePour(debut, moi).propositions.length, CONFIG.propositions);
  for (const a of autres) assert.deepEqual(vuePour(debut, a).propositions, []);
  for (const p of [devinette(), valider(devinette(), LOIN)!]) {
    assert.deepEqual(vuePour(p, moi).vraiePos, VRAIE);
    for (const a of autres) assert.ok(!JSON.stringify(vuePour(p, a)).includes(JSON.stringify(VRAIE)));
  }
  for (const a of autres) assert.deepEqual(vuePour(valider(devinette(), VRAIE)!, a).vraiePos, VRAIE);
});

test("500 parties au hasard se terminent toutes avec un état cohérent", () => {
  for (let i = 0; i < 500; i++) {
    let p = nouvellePartie(MOTS, Math.random);
    const auHasard = () => placeLaPlusProche(p.grille, { x: Math.random() * G.largeur, y: Math.random() * G.hauteur })!;
    for (let tour = 0; p.phase !== "fin"; tour++) {
      assert.ok(tour < 250);
      const active = p.equipeActive;
      p = placer(p, "x", Math.floor(Math.random() * 3), auHasard())!;
      while (p.phase !== "revelation") p = valider(p, auHasard())!;
      p = suivant(p, Math.random)!;
      if (p.phase !== "fin") assert.equal(p.equipeActive, autre(active));
      p.grille.forEach((c, k) => assert.ok(estPlaceValide(p.grille.toSpliced(k, 1), c.pos)));
    }
  }
});
