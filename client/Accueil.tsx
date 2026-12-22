import { useState, type FormEvent } from "react";
import { CONFIG, NOM_DU_JEU } from "../shared/config.ts";
import { codeDuLien, type Connexion } from "./connexion.ts";
import { Pied } from "./Pied.tsx";
import { T } from "./textes.ts";

export function Accueil({ cx }: { cx: Connexion }) {
  const [invite, setInvite] = useState(codeDuLien);
  const [code, setCode] = useState(invite);
  const [pseudo, setPseudo] = useState("");
  const rejoindre = (e: FormEvent) => { e.preventDefault(); if (cx.connecte) cx.rejoindre(code, pseudo); };
  const creer = (e: FormEvent) => { e.preventDefault(); if (cx.connecte) cx.creer(pseudo); };

  const erreur = cx.erreur && <p className="erreur" role="alert">{T.erreurs[cx.erreur]}</p>;
  const champPseudo = (
    <label>
      {T.accueil.pseudo}
      <input value={pseudo} onInput={(e) => setPseudo(e.currentTarget.value)} maxLength={CONFIG.longueurPseudo} autoComplete="nickname" autoFocus />
    </label>
  );

  return (
    <main className="page accueil">
      <header>
        <div className="logo" />
        <h1>{NOM_DU_JEU}</h1>
        <p>{T.accueil.accroche}</p>
      </header>
      {invite ? (
        <form className="panneau" onSubmit={rejoindre}>
          <p className="invitation">{T.accueil.invitation(invite)}</p>
          {champPseudo}
          {erreur}
          <button className="principal">{T.accueil.rejoindre}</button>
          <button type="button" className="discret" onClick={() => { setInvite(""); setCode(""); history.replaceState(null, "", "/"); }}>{T.accueil.autrePartie}</button>
        </form>
      ) : (
        <form className="panneau" onSubmit={code ? rejoindre : creer}>
          {champPseudo}
          {erreur}
          <button type={code ? "button" : "submit"} className="principal" onClick={code ? creer : undefined}>{T.accueil.creer}</button>
          <p className="ou">{T.accueil.ou}</p>
          <div className="ligne">
            <label>
              {T.accueil.code}
              <input className="saisie-code" value={code} onInput={(e) => setCode(e.currentTarget.value.toUpperCase())} maxLength={CONFIG.longueurCode} autoComplete="off" autoCapitalize="characters" />
            </label>
            <button disabled={!code}>{T.accueil.rejoindre}</button>
          </div>
        </form>
      )}
      <Pied />
    </main>
  );
}
