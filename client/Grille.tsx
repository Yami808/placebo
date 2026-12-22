import { Fragment, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { CONFIG } from "../shared/config.ts";
import { CENTRE, placeLaPlusProche, type Carte, type CartePosee, type Equipe, type Pos } from "../shared/regles.ts";
import { couper, largeur } from "./cesure.ts";
import { EQUIPES, T } from "./textes.ts";

const { grille: G, carte: C } = CONFIG;

/** Les positions restent en unités ; le CSS les convertit avec --u (taille d'une unité à l'écran). */
const en = (pos: Pos) => ({ "--x": pos.x, "--y": pos.y }) as CSSProperties;

function Contenu({ carte }: { carte: Carte }) {
  // Seul type pour l'instant : le mot. Une image s'ajouterait ici.
  const morceaux = carte.valeur.split(/(?<=[\s-])/).flatMap(couper);
  const plusLarge = Math.max(...morceaux.map((m) => largeur(m.trim())));
  return (
    <span className="mot" style={{ "--corps": Math.min(C.hauteur / 4, (C.largeur - 10) / (0.62 * plusLarge)) } as CSSProperties}>
      {morceaux.map((m, i) => <Fragment key={i}>{i > 0 && (morceaux[i - 1].endsWith("-") ? <br /> : <wbr />)}{m}</Fragment>)}
    </span>
  );
}

export type Mobile = { carte: Carte; pos: Pos | null; equipe: Equipe; direct: boolean };
export type Essai = { pos: Pos; equipe: Equipe; rate: boolean };
export type Verite = { carte: Carte; pos: Pos; secrete: boolean; retiree: boolean; tampon?: string };

type Props = {
  cartes: CartePosee[];
  mobile: Mobile | null;
  essais: Essai[];
  verite: Verite | null;
  onBouge?: (pos: Pos, fini: boolean) => void;
};

export function Grille({ cartes, mobile, essais, verite, onBouge }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  /** Écart doigt-carte : saisir la carte par un bord ne la fait pas sauter. */
  const prise = useRef<Pos | null>(null);
  const position = mobile && (mobile.pos ?? placeLaPlusProche(cartes, CENTRE));

  const unites = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * G.largeur, y: ((e.clientY - r.top) / r.height) * G.hauteur };
  };
  const bouger = (e: PointerEvent, fini: boolean) => {
    if (!prise.current || !onBouge) return;
    const u = unites(e);
    const pos = placeLaPlusProche(cartes, { x: u.x + prise.current.x, y: u.y + prise.current.y });
    if (fini) prise.current = null;
    if (pos) onBouge(pos, fini);
  };
  const saisir = (e: PointerEvent) => {
    if (!onBouge || !position || e.button !== 0 || prise.current) return;
    const u = unites(e);
    const dessus = Math.abs(u.x - position.x) <= C.largeur / 2 && Math.abs(u.y - position.y) <= C.hauteur / 2;
    prise.current = dessus ? { x: position.x - u.x, y: position.y - u.y } : { x: 0, y: 0 };
    ref.current!.setPointerCapture(e.pointerId);
    bouger(e, false);
  };
  const clavier = (e: KeyboardEvent) => {
    const sens = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!sens || !onBouge || !position) return;
    e.preventDefault();
    // Contre une carte, on vise plus loin jusqu'à passer de l'autre côté.
    for (let d = 20; d < G.hauteur; d += 20) {
      const pos = placeLaPlusProche(cartes, { x: position.x + sens[0] * d, y: position.y + sens[1] * d });
      if (pos && (pos.x - position.x) * sens[0] + (pos.y - position.y) * sens[1] > 0) return onBouge(pos, true);
    }
  };

  const format = {
    "--largeur": G.largeur, "--hauteur": G.hauteur, "--carte-l": C.largeur, "--carte-h": C.hauteur, "--rayon": CONFIG.rayonZone,
  } as CSSProperties;

  return (
    <div className="cadre" style={format}>
      <div
        ref={ref}
        className={`grille ${onBouge ? "active" : ""} ${verite && !verite.secrete ? "devoile" : ""}`}
        role="group"
        aria-label={onBouge ? T.jeu.grilleActive : T.jeu.grille}
        tabIndex={onBouge ? 0 : undefined}
        onPointerDown={saisir}
        onPointerMove={(e) => bouger(e, false)}
        onPointerUp={(e) => bouger(e, true)}
        onPointerCancel={(e) => bouger(e, true)}
        onKeyDown={clavier}
      >
        {cartes.map((c) => (
          <div key={c.carte.valeur} className="pose carte" style={en(c.pos)}><Contenu carte={c.carte} /></div>
        ))}

        {verite && <div className={`pose zone ${verite.secrete ? "secrete" : "vraie"}`} style={en(verite.pos)} />}
        {essais.map((e) => (
          <div key={e.equipe} className={`pose essai equipe-${e.equipe}`} style={en(e.pos)}>
            <span>{EQUIPES[e.equipe].embleme} {e.rate && T.jeu.rate}</span>
          </div>
        ))}
        {verite && (
          <div className={`pose carte verite ${verite.secrete ? "secrete" : "vraie"} ${verite.retiree ? "retiree" : ""}`} style={en(verite.pos)}>
            <Contenu carte={verite.carte} />
          </div>
        )}
        {verite?.tampon && (
          <div className="pose ancre" style={en({ x: Math.min(G.largeur - 250, Math.max(250, verite.pos.x)), y: verite.pos.y + (verite.pos.y > 2 * C.hauteur ? -1 : 1) * (C.hauteur / 2 + 70) })}>
            <strong className="tampon">{verite.tampon}</strong>
          </div>
        )}

        {mobile && position && (
          <div className={`pose mobile equipe-${mobile.equipe} ${mobile.direct ? "" : "distante"}`} style={en(position)}>
            <div className="zone" />
            <div className="carte"><Contenu carte={mobile.carte} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
