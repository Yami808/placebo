import { useEffect, useRef, useState } from "react";
import { CONFIG } from "../shared/config.ts";
import { peutRemplacer, placeurAbsent, type Vue } from "../shared/protocole.ts";
import { autre, equipeAuJeu, type Equipe, type Pos, type VuePartie } from "../shared/regles.ts";
import type { Connexion } from "./connexion.ts";
import { Grille, type Essai, type Mobile, type Verite } from "./Grille.tsx";
import { Partage } from "./Partage.tsx";
import { Pied } from "./Pied.tsx";
import { Nom } from "./Salon.tsx";
import { EQUIPES, T } from "./textes.ts";

/** Doit suivre les délais de l'animation « devoile » dans style.css. */
const SUSPENSE_MS = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2100;

/** Faux pendant l'animation de révélation, pour ne pas vendre la mèche dans le score ou la consigne. */
function useDevoile(phase: VuePartie["phase"]) {
  const [devoile, setDevoile] = useState(false);
  useEffect(() => {
    setDevoile(false);
    if (phase !== "revelation") return;
    const t = setTimeout(() => setDevoile(true), SUSPENSE_MS);
    return () => clearTimeout(t);
  }, [phase]);
  return devoile;
}

function gain(p: VuePartie): { equipe: Equipe; points: number } | null {
  if (p.resultat === "trouve") return { equipe: p.equipeActive, points: CONFIG.points.trouve };
  if (p.resultat === "vol") return { equipe: autre(p.equipeActive), points: CONFIG.points.vol };
  return null;
}

function consigne(vue: Vue, p: VuePartie, devoile: boolean, choisi: string | null): [string, string?] {
  const J = T.jeu;
  const moi = vue.joueurs.find((j) => j.id === vue.moi)!;
  const active = p.equipeActive;
  const mot = p.carte?.valeur ?? "";
  switch (p.phase) {
    case "placement": {
      if (p.aMoi) return [choisi ? J.poserMot(choisi) : J.choisirMot];
      const placeur = vue.joueurs.find((j) => j.equipe === active && j.role === "placeur")?.pseudo ?? "…";
      return [moi.equipe === active ? J.tonPlaceur(placeur) : J.placeurReflechit(placeur, active)];
    }
    case "devinette":
      if (p.aMoi) return [J.chercher(mot)];
      if (p.vraiePos) return [J.chut(mot)];
      return moi.equipe === active ? [J.onCherche(mot, active)] : [J.onCherche(mot, active), J.prepareVol];
    case "vol":
      return [p.aMoi ? J.voler(mot) : J.onVole(mot, autre(active))];
    case "revelation": {
      if (!devoile) return [J.suspense(mot)];
      const g = gain(p);
      return [!g ? J.perdu(mot) : p.resultat === "vol" ? J.vole(g.equipe, g.points) : J.trouve(g.equipe, g.points)];
    }
    case "fin":
      return [p.gagnant ? T.fin.gagne(p.gagnant) : T.fin.egalite];
  }
}

function Absence({ vue, p, cx }: { vue: Vue; p: VuePartie; cx: Connexion }) {
  if (p.phase === "fin") return null;
  const hote = vue.joueurs.find((j) => j.id === vue.hote)!;
  const auJeu = equipeAuJeu(p);
  const sansPlaceur = [auJeu, autre(auJeu)].find((e) => placeurAbsent(vue.joueurs, e));
  const sansDevineur = (["A", "B"] as const).find((e) => !vue.joueurs.some((j) => j.connecte && j.equipe === e && j.role === "devineur"));
  const manque = sansDevineur ?? (sansPlaceur && !peutRemplacer(vue.joueurs, sansPlaceur) ? sansPlaceur : undefined);
  if (!sansPlaceur && !manque) return null;
  return (
    <div className="absence" role="status">
      {sansPlaceur && <p>{T.absence.placeur(sansPlaceur)}</p>}
      {manque ? <p>{T.absence.devineur(manque)} <strong>{vue.code}</strong></p>
        : vue.moi !== vue.hote ? <p>{T.absence.attendreHote(hote.pseudo)}</p>
        : (
          <div className="ligne">
            <span>{T.absence.choisir}</span>
            {vue.joueurs.filter((j) => j.connecte && j.equipe === sansPlaceur && j.role === "devineur").map((j) => (
              <button key={j.id} onClick={() => cx.agir({ type: "remplacer", id: j.id })}>{j.pseudo}</button>
            ))}
          </div>
        )}
    </div>
  );
}

function Menu({ vue, cx }: { vue: Vue; cx: Connexion }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="bouton-menu" aria-label={T.jeu.menu} title={T.jeu.menu} onClick={() => ref.current!.showModal()}>☰</button>
      <dialog ref={ref} aria-label={T.menu.titre} onClick={(e) => e.target === ref.current && ref.current!.close()}>
        <div className="panneau">
          <Partage code={vue.code} origine={cx.origine} />
          <div className="equipes">
            {(["A", "B"] as const).map((e) => (
              <section key={e} className={`equipe-${e}`}>
                <h2>{EQUIPES[e].embleme} {T.les(e)}</h2>
                <ul>
                  {vue.joueurs.filter((j) => j.equipe === e).sort((a, b) => b.role.localeCompare(a.role)).map((j) => (
                    <li key={j.id}>{j.role === "placeur" && <small>{T.menu.placeur} </small>}<Nom joueur={j} vue={vue} /></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {vue.moi === vue.hote && <button onClick={() => confirm(T.menu.confirmerSalon) && cx.agir({ type: "salon" })}>{T.menu.retourSalon}</button>}
          <button onClick={() => confirm(T.menu.confirmerQuitter) && cx.agir({ type: "quitter" })}>{T.menu.quitter}</button>
          <button className="principal" onClick={() => ref.current!.close()}>{T.menu.fermer}</button>
          <Pied />
        </div>
      </dialog>
    </>
  );
}

function Confettis({ equipe }: { equipe: Equipe }) {
  return (
    <div className={`confettis equipe-${equipe}`} aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 53) % 600}ms`, rotate: `${(i * 71) % 360}deg` }} />
      ))}
    </div>
  );
}

export function Jeu({ vue, p, cx }: { vue: Vue; p: VuePartie; cx: Connexion }) {
  const [choix, setChoix] = useState<number | null>(null);
  const [posSecrete, setPosSecrete] = useState<Pos | null>(null);
  const devoile = useDevoile(p.phase);
  useEffect(() => { setChoix(null); setPosSecrete(null); }, [p.phase]);

  const moi = vue.joueurs.find((j) => j.id === vue.moi)!;
  const hote = vue.joueurs.find((j) => j.id === vue.hote)!;
  const auJeu = equipeAuJeu(p);
  const revelation = p.phase === "revelation";
  const g = gain(p);
  const choisi = choix === null ? null : (p.propositions[choix] ?? null);
  const [texte, detail] = consigne(vue, p, devoile, choisi?.valeur ?? null);

  const cherche = p.phase === "devinette" || p.phase === "vol";
  const mobile: Mobile | null =
    choisi ? { carte: choisi, pos: posSecrete, equipe: auJeu, direct: true }
    : cherche && p.carte ? { carte: p.carte, pos: p.curseur, equipe: auJeu, direct: p.aMoi }
    : null;
  const essais: Essai[] = [
    ...(p.essai ? [{ pos: p.essai, equipe: p.equipeActive, rate: p.resultat !== "trouve" }] : []),
    ...(p.essaiVol ? [{ pos: p.essaiVol, equipe: autre(p.equipeActive), rate: devoile && p.resultat === "rate" }] : []),
  ];
  const verite: Verite | null = p.vraiePos && p.carte && {
    carte: p.carte, pos: p.vraiePos, secrete: !revelation, retiree: p.resultat === "rate",
    tampon: revelation && p.resultat ? T.jeu.tampon[p.resultat] : undefined,
  };
  const onBouge = !p.aMoi ? undefined : choisi ? setPosSecrete : cherche ? cx.deplacer : undefined;
  const pos = choisi ? posSecrete : p.curseur;

  return (
    <main className="jeu">
      <header className="scores">
        {(["A", "B"] as const).map((e) => {
          const cache = revelation && !devoile && g?.equipe === e ? g.points : 0;
          const score = p.scores[e] - cache;
          return (
            <div key={e} className={`score equipe-${e} ${p.phase !== "fin" && !revelation && auJeu === e ? "auJeu" : ""}`}>
              <span className="embleme" aria-hidden="true">{EQUIPES[e].embleme}</span>
              <span className="nom-equipe">{EQUIPES[e].nom}</span>
              <strong key={score}>{T.score(score)}</strong>
            </div>
          );
        })}
        <Menu vue={vue} cx={cx} />
      </header>

      <section className={`consigne equipe-${p.phase === "fin" ? (p.gagnant ?? auJeu) : revelation && devoile && g ? g.equipe : auJeu} ${p.aMoi ? "aMoi" : ""} ${p.phase === "fin" ? "victoire" : ""}`} aria-live="polite">
        {p.aMoi && <span className="etiquette">{T.jeu.tour}</span>}
        <p>{texte}{detail && <small> {detail}</small>}</p>
      </section>

      <Grille cartes={p.grille} mobile={mobile} essais={essais} verite={verite} onBouge={onBouge} />

      <footer className="actions">
        <Absence vue={vue} p={p} cx={cx} />
        {p.phase === "placement" && p.aMoi && (
          <>
            <div className="propositions">
              {p.propositions.map((c, i) => (
                <button key={c.valeur} aria-pressed={choix === i} onClick={() => setChoix(i)}>{c.valeur}</button>
              ))}
            </div>
            <button className="principal" disabled={!choisi || !posSecrete} onClick={() => cx.agir({ type: "placer", indice: choix!, pos: posSecrete! })}>
              {!choisi ? T.jeu.choisisDabord : posSecrete ? T.jeu.poser : T.jeu.bougeDabord}
            </button>
          </>
        )}
        {cherche && p.aMoi && (
          <button className="principal" disabled={!pos} onClick={() => cx.agir({ type: "valider", pos: pos! })}>{pos ? T.jeu.valider : T.jeu.bougeDabord}</button>
        )}
        {devoile && revelation && <button className="principal" onClick={() => cx.agir({ type: "suivant" })}>{T.jeu.continuer}</button>}
        {p.phase === "fin" && (vue.moi === vue.hote
          ? <button className="principal" onClick={() => cx.agir({ type: "salon" })}>{T.fin.rejouer}</button>
          : <p>{T.fin.attente(hote.pseudo)}</p>)}
        <p className="infos">
          <span>{T.jeu.toi(moi.role, moi.equipe)}</span>
          <span>{T.jeu.objectif(CONFIG.scoreCible)} · {T.jeu.mots(p.grille.length, CONFIG.limiteMots)}</span>
        </p>
      </footer>
      {p.phase === "fin" && p.gagnant && <Confettis equipe={p.gagnant} />}
    </main>
  );
}
