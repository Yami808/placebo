import { createRoot } from "react-dom/client";
import { Accueil } from "./Accueil.tsx";
import { useConnexion } from "./connexion.ts";
import { Jeu } from "./Jeu.tsx";
import { Salon } from "./Salon.tsx";
import "./style.css";
import { T } from "./textes.ts";

function App() {
  const cx = useConnexion();
  if (cx.remplace) {
    return (
      <main className="page accueil">
        <div className="panneau">
          <h1 className="petit">{T.connexion.remplaceTitre}</h1>
          <p>{T.connexion.remplaceTexte}</p>
          <button className="principal" onClick={cx.reprendreIci}>{T.connexion.reprendreIci}</button>
        </div>
      </main>
    );
  }
  if (!cx.reprise) return <Accueil cx={cx} />;
  if (!cx.vue) return <p className="attente">{T.accueil.connexion}</p>;
  return (
    <>
      {cx.vue.partie ? <Jeu vue={cx.vue} p={cx.vue.partie} cx={cx} /> : <Salon vue={cx.vue} cx={cx} />}
      {!cx.connecte ? <p className="bandeau" role="alert">{T.connexion.perdue}</p>
        : cx.erreur && <p className="bandeau" role="alert">{T.erreurs[cx.erreur]}</p>}
    </>
  );
}

createRoot(document.getElementById("racine")!).render(<App />);
