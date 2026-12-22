import { NOM_DU_JEU } from "../shared/config.ts";
import { peutLancer, type JoueurPublic, type Vue } from "../shared/protocole.ts";
import type { Equipe } from "../shared/regles.ts";
import type { Connexion } from "./connexion.ts";
import { Partage } from "./Partage.tsx";
import { Pied } from "./Pied.tsx";
import { EQUIPES, LANGUE, T } from "./textes.ts";

export function Nom({ joueur, vue }: { joueur: JoueurPublic; vue: Vue }) {
  const notes = [joueur.id === vue.moi && T.salon.toi, joueur.id === vue.hote && T.salon.hote, !joueur.connecte && T.salon.absent].filter(Boolean);
  return (
    <span className={`nom ${joueur.connecte ? "" : "absent"}`}>
      {joueur.pseudo}{notes.length > 0 && <small> ({notes.join(", ")})</small>}
    </span>
  );
}

function Colonne({ equipe, vue, cx }: { equipe: Equipe; vue: Vue; cx: Connexion }) {
  const membres = vue.joueurs.filter((j) => j.equipe === equipe);
  const moi = membres.find((j) => j.id === vue.moi);
  const placeur = membres.find((j) => j.role === "placeur");
  const devineurs = membres.filter((j) => j.role === "devineur");
  return (
    <section className={`panneau equipe equipe-${equipe} ${moi ? "mienne" : ""}`}>
      <h2><span aria-hidden="true">{EQUIPES[equipe].embleme}</span> {T.les(equipe)}</h2>
      <h3>{T.salon.placeur}</h3>
      <p>{placeur ? <Nom joueur={placeur} vue={vue} /> : <em>{T.salon.libre}</em>}</p>
      <h3>{T.salon.devineurs}</h3>
      {devineurs.length ? <ul>{devineurs.map((j) => <li key={j.id}><Nom joueur={j} vue={vue} /></li>)}</ul> : <p><em>{T.salon.personne}</em></p>}
      <div className="choix">
        <button disabled={placeur?.connecte} onClick={() => cx.agir({ type: "choisir", equipe, role: "placeur" })}>{T.salon.devenirPlaceur}</button>
        <button disabled={moi?.role === "devineur"} onClick={() => cx.agir({ type: "choisir", equipe, role: "devineur" })}>{T.salon.devenirDevineur}</button>
      </div>
    </section>
  );
}

export function Salon({ vue, cx }: { vue: Vue; cx: Connexion }) {
  const pret = peutLancer(vue.joueurs);
  const hote = vue.joueurs.find((j) => j.id === vue.hote)!;
  return (
    <main className="page salon">
      <h1 className="petit">{NOM_DU_JEU}</h1>
      <Partage code={vue.code} origine={cx.origine} />
      <p className="invite">{T.salon.choisis}</p>
      <div className="equipes">
        <Colonne equipe="A" vue={vue} cx={cx} />
        <Colonne equipe="B" vue={vue} cx={cx} />
      </div>
      <footer>
        {!pret && <p>{T.salon.incomplet}</p>}
        {vue.moi === vue.hote
          ? <>
              <p>{T.salon.mots}</p>
              <button className="principal" disabled={!pret} onClick={() => cx.agir({ type: "lancer", langue: LANGUE })}>{T.salon.lancer}</button>
            </>
          : pret && <p>{T.salon.attenteHote(hote.pseudo)}</p>}
        <button className="discret clair" onClick={() => cx.agir({ type: "quitter" })}>{T.menu.quitter}</button>
      </footer>
      <Pied />
    </main>
  );
}
