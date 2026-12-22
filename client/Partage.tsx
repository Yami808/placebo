import { useState } from "react";
import { T } from "./textes.ts";

/** L'API presse-papiers n'existe pas en http sur le Wi-Fi : on garde l'ancienne méthode en secours. */
async function copier(texte: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(texte);
  const zone = document.createElement("textarea");
  zone.value = texte;
  zone.style.cssText = "position:fixed;opacity:0";
  (document.querySelector("dialog[open]") ?? document.body).append(zone);
  zone.select();
  const ok = document.execCommand("copy");
  zone.remove();
  if (!ok) throw new Error("copie refusée");
}

export function Partage({ code, origine }: { code: string; origine: string }) {
  const [copie, setCopie] = useState(false);
  const lien = `${origine}/${code}`;
  const surCopie = () => copier(lien).then(() => { setCopie(true); setTimeout(() => setCopie(false), 2000); }, () => prompt(T.salon.copier, lien));
  return (
    <section className="partage">
      <div>
        <span className="etiquette">{T.salon.code}</span>
        <strong className="code">{code}</strong>
      </div>
      <button onClick={surCopie}><span role="status">{copie ? T.salon.copie : T.salon.copier}</span></button>
      <span className="lien">{lien}</span>
    </section>
  );
}
