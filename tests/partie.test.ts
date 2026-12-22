/** Vrai serveur, 4 vrais clients : une partie complète, en espionnant chaque message reçu. */
import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { io, type Socket } from "socket.io-client";
import { demarrer } from "../server/index.ts";
import { CONFIG, type Langue } from "../shared/config.ts";
import { MOTS } from "../shared/mots.ts";
import type { Action, Entree, Erreur, Session, VersClient, VersServeur, Vue } from "../shared/protocole.ts";
import { placeLaPlusProche, distance, type Equipe, type Pos } from "../shared/regles.ts";

CONFIG.delaiHoteMs = 150;
CONFIG.delaiPartieVideMs = 150;

let serveur: Awaited<ReturnType<typeof demarrer>>;
const bots: Bot[] = [];
before(async () => { serveur = await demarrer(0); });
beforeEach(() => bots.splice(0).forEach((b) => b.socket.disconnect()));
after(() => { bots.forEach((b) => b.socket.disconnect()); return serveur.io.close(); });

class Bot {
  socket: Socket<VersClient, VersServeur> = io(`http://localhost:${serveur.port}`, { transports: ["websocket"], forceNew: true });
  vue!: Vue;
  session!: Session;
  curseur: Pos | null = null;
  /** Trames brutes reçues, avant tout décodage. */
  recu: string[] = [];
  constructor() {
    bots.push(this);
    this.socket.on("etat", (v) => { this.vue = v; });
    this.socket.on("curseur", (p) => { this.curseur = p; });
    this.socket.io.on("open", () => this.socket.io.engine.on("packet", (p: { data?: unknown }) => this.recu.push(String(p.data))));
  }
  entrer(r: Entree) {
    if ("session" in r) this.session = r.session;
    return r;
  }
  async creer(pseudo: string) { return this.entrer(await this.socket.emitWithAck("creer", pseudo)); }
  async rejoindre(code: string, pseudo: string) { return this.entrer(await this.socket.emitWithAck("rejoindre", code, pseudo)); }
  async reprendre(session: Session) { return this.entrer(await this.socket.emitWithAck("reprendre", session)); }
  async agir(action: Action): Promise<Erreur | null> {
    const r = await this.socket.emitWithAck("action", action);
    await pause(15); // laisse la diffusion arriver chez les autres
    return r;
  }
  get moi() { return this.vue.joueurs.find((j) => j.id === this.vue.moi)!; }
  get partie() { return this.vue.partie!; }
}

async function table(nombre = 4) {
  const hote = new Bot();
  await hote.creer("Joueur0");
  const tous = [hote];
  for (let i = 1; i < nombre; i++) {
    const b = new Bot();
    await b.rejoindre(hote.session.code.toLowerCase(), `Joueur${i}`);
    tous.push(b);
  }
  await pause(30);
  const qui = (e: Equipe, role: string) => tous.find((b) => b.moi.equipe === e && b.moi.role === role)!;
  return { hote, tous, qui };
}

/** Une position libre loin de `eviter`, aux coordonnées faciles à repérer dans les messages. */
function positionLoin(b: Bot, eviter: Pos): Pos {
  for (;;) {
    const p = placeLaPlusProche(b.partie.grille, { x: Math.random() * CONFIG.grille.largeur, y: Math.random() * CONFIG.grille.hauteur })!;
    if (distance(p, eviter) > CONFIG.rayonZone && p.x !== eviter.x && p.y !== eviter.y) return p;
  }
}

test("partie complète à 4 : le secret ne sort jamais avant la révélation", async () => {
  const { hote, tous, qui } = await table();
  assert.deepEqual(tous.map((b) => b.moi.equipe + b.moi.role), ["Aplaceur", "Bplaceur", "Adevineur", "Bdevineur"]);
  assert.equal(await tous[1].agir({ type: "lancer", langue: "fr" }), "interdit");
  assert.equal(await hote.agir({ type: "lancer", langue: "fr" }), null);

  const vus = { trouve: 0, vol: 0, rate: 0 };
  const attendu = { A: 0, B: 0 };
  const finie = () => hote.partie.phase === "fin";
  for (let tour = 0; !finie(); tour++) {
    const active = hote.partie.equipeActive;
    const adverse: Equipe = active === "A" ? "B" : "A";
    const placeur = qui(active, "placeur");
    const devineur = qui(active, "devineur");
    const voleur = qui(adverse, "devineur");
    const autres = tous.filter((b) => b !== placeur);
    const mots = placeur.partie.propositions.map((c) => c.valeur);
    assert.equal(mots.length, 3);
    tous.forEach((b) => (b.recu.length = 0));

    const vraie = positionLoin(placeur, { x: -999, y: -999 });
    for (const b of autres) assert.equal(await b.agir({ type: "placer", indice: 0, pos: vraie }), "interdit");
    assert.equal(await placeur.agir({ type: "placer", indice: 1, pos: vraie }), null);
    assert.ok(autres.every((b) => b.partie.carte!.valeur === mots[1] && b.partie.vraiePos === null));
    assert.deepEqual(placeur.partie.vraiePos, vraie);

    const loin = positionLoin(devineur, vraie);
    await devineur.socket.emitWithAck("deplacer", loin);
    await pause(25);
    assert.deepEqual([placeur.curseur, voleur.curseur], [loin, loin], "déplacement visible en direct");
    for (const b of [placeur, voleur, qui(adverse, "placeur")]) assert.equal(await b.agir({ type: "valider", pos: loin }), "interdit");

    const scenario = (["rate", "vol", "trouve"] as const)[tour % 3];
    const espionner = () => {
      for (const b of autres) {
        assert.ok(b.recu.length > 0);
        for (const trame of b.recu) {
          assert.ok(!trame.includes(JSON.stringify(vraie)), "position secrète reçue");
          assert.ok(!trame.includes(`"${mots[0]}"`) && !trame.includes(`"${mots[2]}"`), "mot non choisi reçu");
        }
      }
    };
    if (scenario !== "trouve") {
      await devineur.agir({ type: "valider", pos: loin });
      attendu[active] += CONFIG.points.rate;
      assert.equal(hote.partie.phase, "vol");
      assert.equal(await devineur.agir({ type: "valider", pos: vraie }), "interdit");
      espionner();
      await voleur.agir({ type: "valider", pos: scenario === "vol" ? vraie : positionLoin(voleur, vraie) });
      if (scenario === "vol") attendu[adverse] += CONFIG.points.vol;
    } else {
      espionner();
      await devineur.agir({ type: "valider", pos: vraie });
      attendu[active] += CONFIG.points.trouve;
    }
    vus[scenario]++;
    assert.ok(tous.every((b) => b.partie.phase === "revelation" && b.partie.resultat === scenario && b.partie.vraiePos!.x === vraie.x));
    assert.deepEqual(hote.partie.scores, attendu);
    const avant = hote.partie.grille.length;
    assert.equal(await voleur.agir({ type: "suivant" }), null);
    assert.equal(hote.partie.grille.length, avant + (scenario === "rate" ? 0 : 1));
    if (!finie()) assert.equal(hote.partie.equipeActive, adverse);
  }
  assert.ok(vus.trouve && vus.vol && vus.rate);
  assert.ok(Math.max(attendu.A, attendu.B) >= CONFIG.scoreCible || hote.partie.grille.length >= CONFIG.limiteMots);

  assert.equal(await hote.agir({ type: "salon" }), null);
  assert.equal(hote.vue.joueurs.length, 4);
  assert.equal(await hote.agir({ type: "choisir", equipe: "A", role: "devineur" }), null);
  assert.equal(await hote.agir({ type: "lancer", langue: "fr" }), "equipesIncompletes");
  await hote.agir({ type: "choisir", equipe: "A", role: "placeur" });
  assert.equal(await hote.agir({ type: "lancer", langue: "fr" }), null);
  assert.deepEqual(hote.partie.scores, { A: 0, B: 0 });
});

test("les jetons des autres ne sont jamais envoyés", async () => {
  const { tous } = await table();
  for (const b of tous) for (const a of tous) if (a !== b) assert.ok(!b.recu.join().includes(a.session.jeton));
});

test("entrée : code inconnu, pseudo vide ou pris, rôle de placeur unique", async () => {
  const { hote, tous } = await table(3);
  const b = new Bot();
  assert.deepEqual(await b.rejoindre("ZZZZ", "Léa"), { erreur: "codeInconnu" });
  assert.deepEqual(await b.rejoindre(hote.session.code, "  "), { erreur: "pseudoVide" });
  assert.deepEqual(await b.rejoindre(hote.session.code, "joueur0"), { erreur: "pseudoPris" });
  assert.equal(await tous[2].agir({ type: "choisir", equipe: "A", role: "placeur" }), "placeurPris");
});

test("recharger la page : même place, secret compris ; l'ancien onglet est remplacé", async () => {
  const { hote, tous, qui } = await table();
  await hote.agir({ type: "lancer", langue: "fr" });
  const placeur = qui(hote.partie.equipeActive, "placeur");
  const vraie = positionLoin(placeur, { x: -999, y: -999 });
  await placeur.agir({ type: "placer", indice: 0, pos: vraie });

  placeur.socket.disconnect();
  await pause(30);
  const revenu = new Bot();
  await revenu.reprendre(placeur.session);
  await pause(30);
  assert.equal(revenu.vue.moi, placeur.vue.moi);
  assert.deepEqual(revenu.partie.vraiePos, vraie);
  assert.equal(revenu.vue.hote, hote.vue.moi, "un simple rechargement ne change pas l'hôte");

  let remplace = false;
  revenu.socket.on("remplace", () => { remplace = true; });
  const doublon = new Bot();
  await doublon.reprendre(placeur.session);
  await pause(30);
  assert.ok(remplace && !revenu.socket.connected && doublon.moi.connecte);
  assert.equal(tous.length, doublon.vue.joueurs.length);
  assert.deepEqual(await new Bot().reprendre({ code: placeur.session.code, jeton: "faux" }), { erreur: "sessionPerdue" });
});

test("placeur parti : remplacé par l'hôte, et ne peut pas deviner son propre mot en revenant", async () => {
  const { hote, tous, qui } = await table();
  await hote.agir({ type: "lancer", langue: "fr" });
  const active = hote.partie.equipeActive;
  const placeur = qui(active, "placeur");
  const devineur = qui(active, "devineur");
  const vraie = positionLoin(placeur, { x: -999, y: -999 });
  await placeur.agir({ type: "placer", indice: 0, pos: vraie });
  placeur.socket.disconnect();
  await pause(250); // laisse aussi le temps de changer d'hôte si c'était lui
  const chef = tous.find((b) => b !== placeur && b.vue.moi === devineur.vue.hote)!;
  assert.ok(chef, "l'hôte est un joueur connecté");
  assert.equal(await chef.agir({ type: "remplacer", id: devineur.vue.moi }), "manqueDevineur");

  const tardif = new Bot();
  await tardif.rejoindre(chef.session.code, "Tardif");
  await pause(30);
  assert.deepEqual([tardif.moi.equipe, tardif.moi.role, tardif.partie.vraiePos], [active, "devineur", null]);
  assert.equal(await tardif.agir({ type: "remplacer", id: tardif.vue.moi }), "interdit");
  assert.equal(await chef.agir({ type: "remplacer", id: devineur.vue.moi }), null);
  assert.equal(devineur.moi.role, "placeur");
  assert.equal(devineur.partie.vraiePos, null, "le nouveau placeur n'a pas posé ce mot");

  const revenu = new Bot();
  await revenu.reprendre(placeur.session);
  await pause(30);
  assert.equal(revenu.moi.role, "devineur");
  assert.equal(await revenu.agir({ type: "valider", pos: vraie }), "interdit");
  assert.equal(await tardif.agir({ type: "valider", pos: vraie }), null);
});

test("lancée à 2 placeurs : les suivants arrivent en devineurs, d'abord dans l'équipe qui joue", async () => {
  const { hote, qui } = await table(2);
  assert.equal(await hote.agir({ type: "lancer", langue: "fr" }), null);
  const active = hote.partie.equipeActive;
  const placeur = qui(active, "placeur");
  const vraie = positionLoin(placeur, { x: -999, y: -999 });
  await placeur.agir({ type: "placer", indice: 0, pos: vraie });

  const [premier, second] = [new Bot(), new Bot()];
  await premier.rejoindre(hote.session.code, "Premier");
  await second.rejoindre(hote.session.code, "Second");
  await pause(30);
  assert.deepEqual([premier.moi.equipe, premier.moi.role, premier.partie.vraiePos], [active, "devineur", null]);
  assert.deepEqual([second.moi.equipe, second.moi.role], [active === "A" ? "B" : "A", "devineur"]);
  assert.equal(await second.agir({ type: "choisir", equipe: active, role: "placeur" }), "interdit");
  assert.equal(await premier.agir({ type: "valider", pos: vraie }), null);
});

test("onglet fermé : revenir avec le code et le même pseudo rend la place", async () => {
  const { hote, qui } = await table();
  await hote.agir({ type: "lancer", langue: "fr" });
  const placeur = qui(hote.partie.equipeActive, "placeur");
  const vraie = positionLoin(placeur, { x: -999, y: -999 });
  await placeur.agir({ type: "placer", indice: 0, pos: vraie });
  const pseudo = placeur.moi.pseudo;
  assert.deepEqual(await new Bot().rejoindre(placeur.session.code, pseudo), { erreur: "pseudoPris" });

  placeur.socket.disconnect();
  await pause(30);
  const revenu = new Bot();
  await revenu.rejoindre(placeur.session.code, pseudo.toUpperCase());
  await pause(30);
  assert.deepEqual([revenu.vue.moi, revenu.moi.role, revenu.vue.joueurs.length], [placeur.vue.moi, "placeur", 4]);
  assert.deepEqual(revenu.partie.vraiePos, vraie);
});

test("hôte qui quitte : remplacé aussitôt ; partie vide : supprimée après le délai", async () => {
  const { hote, tous } = await table(2);
  await hote.agir({ type: "quitter" });
  assert.equal(tous[1].vue.hote, tous[1].vue.moi);
  assert.equal(tous[1].vue.joueurs.length, 1);
  tous[1].socket.disconnect();
  await pause(300);
  assert.deepEqual(await new Bot().reprendre(tous[1].session), { erreur: "sessionPerdue" });
});

test("messages mal formés : le serveur tient bon", async () => {
  const { hote } = await table();
  await hote.agir({ type: "lancer", langue: "fr" });
  const brut = hote.socket as unknown as Socket;
  for (const m of [null, 3, "x", {}, { type: "placer" }, { type: "placer", indice: "length", pos: { x: {}, y: [] } }, { type: "valider", pos: null }, { type: "choisir", equipe: "__proto__" }]) {
    brut.emit("action", m);
    assert.equal(await brut.emitWithAck("action", m), "interdit");
    brut.emit("deplacer", m);
  }
  const b = new Bot();
  const brutB = b.socket as unknown as Socket;
  for (const m of [null, 3, { toString: 1 }]) {
    brutB.emit("creer", m);
    assert.ok((await brutB.emitWithAck("creer", m)).erreur);
    assert.ok((await brutB.emitWithAck("rejoindre", m, m)).erreur);
    assert.ok((await brutB.emitWithAck("reprendre", m)).erreur);
  }
  assert.equal(hote.partie.phase, "placement");
});

test("langue : les mots suivent l'hôte, et une langue inconnue donne le français", async () => {
  const { hote } = await table();
  for (const [langue, attendue] of [["en", "en"], ["es", "es"], ["toString", "fr"], [{ toString: 1 }, "fr"], [undefined, "fr"]] as [Langue, Langue][]) {
    assert.equal(await hote.agir({ type: "lancer", langue }), null);
    for (const c of hote.partie.grille) assert.ok(MOTS[attendue].includes(c.carte.valeur), `${c.carte.valeur} en ${attendue}`);
    await hote.agir({ type: "salon" });
  }
});
