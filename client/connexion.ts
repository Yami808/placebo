import { useLayoutEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import type { Action, Entree, Erreur, Session, VersClient, VersServeur, Vue } from "../shared/protocole.ts";
import type { Pos } from "../shared/regles.ts";

const socket: Socket<VersClient, VersServeur> = io({ transports: ["websocket"], reconnectionDelayMax: 2000 });

/** sessionStorage est propre à chaque onglet : un onglet = un joueur. */
const CLE = "partie";
const lireSession = (): Session | null => JSON.parse(sessionStorage.getItem(CLE) ?? "null");
export const codeDuLien = () => location.pathname.slice(1).toUpperCase();

const ENVOI_MS = 40;

export function useConnexion() {
  const [vue, setVue] = useState<Vue | null>(null);
  const [connecte, setConnecte] = useState(socket.connected);
  const [origine, setOrigine] = useState(location.origin);
  const [remplace, setRemplace] = useState(false);
  const [reprise, setReprise] = useState(() => {
    const s = lireSession();
    return !!s && (!codeDuLien() || codeDuLien() === s.code);
  });
  const [erreur, setErreur] = useState<Erreur | null>(null);

  /** Pendant que je déplace la carte, j'ignore les positions des autres : la mienne part après, donc elle l'emporte. */
  const glisse = useRef(false);
  const enAttente = useRef(0);
  const minuterie = useRef<number | undefined>(undefined);
  const aEnvoyer = useRef<Pos | null>(null);

  const oublier = () => {
    sessionStorage.removeItem(CLE);
    history.replaceState(null, "", "/");
    setVue(null);
    setReprise(false);
  };
  const entrer = (r: Entree) => {
    if ("erreur" in r) {
      if (r.erreur === "sessionPerdue") oublier();
      return setErreur(r.erreur);
    }
    sessionStorage.setItem(CLE, JSON.stringify(r.session));
    history.replaceState(null, "", `/${r.session.code}`);
    setErreur(null);
    setReprise(true);
  };

  // useLayoutEffect : écoute dès le premier rendu, avant que le serveur ait pu répondre.
  useLayoutEffect(() => {
    const poserCurseur = (pos: Pos) => setVue((v) => v && { ...v, partie: v.partie && { ...v.partie, curseur: pos } });
    const surConnexion = () => {
      setConnecte(true);
      setRemplace(false);
      enAttente.current = 0;
      const s = lireSession();
      if (s && (!codeDuLien() || codeDuLien() === s.code)) socket.emit("reprendre", s, entrer);
    };
    socket.on("connect", surConnexion);
    socket.on("disconnect", () => setConnecte(false));
    socket.on("adresse", setOrigine);
    socket.on("remplace", () => setRemplace(true));
    socket.on("etat", (nouvelle) =>
      setVue((v) => {
        const aMoiDeGlisser = (glisse.current || enAttente.current > 0) && nouvelle.partie?.aMoi && nouvelle.partie.phase === v?.partie?.phase;
        return aMoiDeGlisser ? { ...nouvelle, partie: { ...nouvelle.partie!, curseur: v!.partie!.curseur } } : nouvelle;
      }),
    );
    socket.on("curseur", (pos) => {
      if (!glisse.current && enAttente.current === 0) poserCurseur(pos);
    });
    if (socket.connected) surConnexion();
    return () => void socket.off();
  }, []);

  const envoyerPosition = () => {
    clearTimeout(minuterie.current);
    minuterie.current = undefined;
    if (!aEnvoyer.current || !socket.connected) return;
    enAttente.current++;
    socket.emit("deplacer", aEnvoyer.current, () => { enAttente.current = Math.max(0, enAttente.current - 1); });
    aEnvoyer.current = null;
  };

  return {
    vue, connecte, remplace, reprise, origine, erreur,
    creer: (pseudo: string) => socket.emit("creer", pseudo, entrer),
    rejoindre: (code: string, pseudo: string) => socket.emit("rejoindre", code, pseudo, entrer),
    reprendreIci: () => void socket.connect(),
    agir(action: Action) {
      if (!socket.connected) return;
      socket.emit("action", action, (e) => {
        // « interdit » arrive quand deux joueurs touchent le même bouton : le premier a suffi.
        setErreur(e === "interdit" ? null : e);
        if (action.type === "quitter") oublier();
      });
    },
    /** Affiche tout de suite, envoie au plus toutes les 40 ms, et toujours la dernière position. */
    deplacer(pos: Pos, fini: boolean) {
      glisse.current = !fini;
      setVue((v) => v && { ...v, partie: v.partie && { ...v.partie, curseur: pos } });
      aEnvoyer.current = pos;
      if (fini) envoyerPosition();
      else minuterie.current ??= window.setTimeout(envoyerPosition, ENVOI_MS);
    },
  };
}
export type Connexion = ReturnType<typeof useConnexion>;
