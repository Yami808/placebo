/** Les échanges avec les joueurs, communs au serveur Node et à Cloudflare. */
import type { Server, Socket } from "socket.io";
import { CONFIG } from "../shared/config.ts";
import type { Entree, VersClient, VersServeur } from "../shared/protocole.ts";
import { ajouterJoueur, bougerCurseur, creerSalon, nettoyerPseudo, retirerJoueur, salons, traiter, verifierHote, vueSalon, type Joueur, type Salon } from "./salons.ts";

/** `adresseWifi` : adresse à partager quand l'hôte joue sur localhost. */
export function brancher(io: Server<VersServeur, VersClient>, adresseWifi?: string): void {
  const diffuser = (salon: Salon) => {
    for (const j of salon.joueurs) if (j.connecte) io.to(j.socketId).emit("etat", vueSalon(salon, j));
  };

  const programmerSuppression = (salon: Salon) => {
    clearTimeout(salon.suppression);
    if (salon.joueurs.length === 0) salons.delete(salon.code);
    else if (!salon.joueurs.some((j) => j.connecte)) {
      salon.suppression = setTimeout(() => salons.delete(salon.code), CONFIG.delaiPartieVideMs).unref();
    }
  };

  io.on("connection", (socket: Socket<VersServeur, VersClient>) => {
    let place: { salon: Salon; joueur: Joueur } | null = null;

    if (adresseWifi && /^(localhost|127\.0\.0\.1)(:|$)/.test(socket.handshake.headers.host ?? "")) socket.emit("adresse", adresseWifi);

    const installer = (salon: Salon, joueur: Joueur, rep: (r: Entree) => void) => {
      place = { salon, joueur };
      joueur.connecte = true;
      joueur.socketId = socket.id;
      socket.join(salon.code);
      verifierHote(salon);
      programmerSuppression(salon);
      rep({ session: { code: salon.code, jeton: joueur.jeton } });
      diffuser(salon);
    };

    // Les données viennent du réseau : on vérifie jusqu'à la présence de la fonction de réponse.
    socket.on("creer", (pseudo, rep) => {
      if (place || typeof rep !== "function") return;
      const propre = nettoyerPseudo(pseudo);
      if (!propre) return rep({ erreur: "pseudoVide" });
      const salon = creerSalon();
      installer(salon, ajouterJoueur(salon, propre) as Joueur, rep);
    });

    socket.on("rejoindre", (code, pseudo, rep) => {
      if (place || typeof rep !== "function") return;
      const salon = typeof code === "string" ? salons.get(code.trim().toUpperCase()) : undefined;
      if (!salon) return rep({ erreur: "codeInconnu" });
      const joueur = ajouterJoueur(salon, nettoyerPseudo(pseudo));
      if (typeof joueur === "string") return rep({ erreur: joueur });
      installer(salon, joueur, rep);
    });

    socket.on("reprendre", (session, rep) => {
      if (place || typeof rep !== "function") return;
      const salon = salons.get(session?.code);
      const joueur = salon?.joueurs.find((j) => j.jeton === session.jeton);
      if (!salon || !joueur) return rep({ erreur: "sessionPerdue" });
      const ancien = joueur.connecte ? io.sockets.sockets.get(joueur.socketId) : undefined;
      installer(salon, joueur, rep);
      // Après `installer`, la déconnexion de l'ancien onglet ne marque plus le joueur absent.
      ancien?.emit("remplace");
      ancien?.disconnect();
    });

    socket.on("action", (action, rep) => {
      if (!place || typeof rep !== "function") return;
      const { salon, joueur } = place;
      if (action?.type === "quitter") {
        place = null;
        socket.leave(salon.code);
        retirerJoueur(salon, joueur);
        programmerSuppression(salon);
        rep(null);
        return diffuser(salon);
      }
      const erreur = traiter(salon, joueur, action);
      rep(erreur);
      if (!erreur) diffuser(salon);
    });

    socket.on("deplacer", (pos, rep) => {
      const curseur = place && bougerCurseur(place.salon, place.joueur, pos);
      if (curseur) socket.to(place!.salon.code).emit("curseur", curseur);
      if (typeof rep === "function") rep();
    });

    socket.on("disconnect", () => {
      if (!place || place.joueur.socketId !== socket.id) return;
      const { salon, joueur } = place;
      joueur.connecte = false;
      joueur.absentDepuis = Date.now();
      programmerSuppression(salon);
      diffuser(salon);
      setTimeout(() => {
        const avant = salon.hote;
        verifierHote(salon);
        if (salon.hote !== avant) diffuser(salon);
      }, CONFIG.delaiHoteMs + 50).unref();
    });
  });
}
