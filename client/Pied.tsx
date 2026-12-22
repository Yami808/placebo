import { LANGUES } from "../shared/config.ts";
import { changerLangue, LANGUE, T } from "./textes.ts";

export function Pied() {
  return (
    <div className="pied">
      <label>
        {T.pied.langue}
        <select value={LANGUE} onChange={(e) => changerLangue(e.currentTarget.value)}>
          {Object.entries(LANGUES).map(([code, nom]) => <option key={code} value={code} lang={code}>{nom}</option>)}
        </select>
      </label>
      {/* Nouvel onglet : quitter la page couperait la partie en cours. */}
      <a href={`/legal/${LANGUE}.html`} target="_blank">{T.pied.legal}</a>
    </div>
  );
}
