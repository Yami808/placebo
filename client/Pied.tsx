import { LANGUES } from "../shared/config.ts";
import { changerLangue, LANGUE, T } from "./textes.ts";

export function Pied() {
  return (
    <div className="pied">
      <div className="langues" role="group" aria-label={T.pied.langue}>
        {Object.entries(LANGUES).map(([code, nom]) => (
          <button key={code} type="button" lang={code} aria-pressed={code === LANGUE} onClick={() => code !== LANGUE && changerLangue(code)}>{nom}</button>
        ))}
      </div>
      {/* Nouvel onglet : quitter la page couperait la partie en cours. */}
      <a href={`/legal/${LANGUE}.html`} target="_blank">{T.pied.legal}</a>
    </div>
  );
}
