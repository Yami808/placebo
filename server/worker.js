/** Le serveur sur Cloudflare : un seul Durable Object garde toutes les parties en mémoire. */
import { DurableObject } from "cloudflare:workers";
import { EventEmitter } from "node:events";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { brancher } from "./jeu.ts";

const TAILLE_MAX = 4096;

/** WebSocket de Cloudflare, présenté à Socket.IO comme ceux du module « ws ». */
class Adaptateur extends EventEmitter {
  constructor(ws) {
    super();
    this.ws = ws;
    ws.accept();
    // Le jeu n'échange que du texte court ; « ws » appliquait cette limite lui-même.
    ws.addEventListener("message", ({ data }) => (typeof data === "string" && data.length <= TAILLE_MAX ? this.emit("message", data, false) : this.close()));
    ws.addEventListener("close", ({ code, reason }) => this.ferme(code, reason));
    ws.addEventListener("error", () => this.ferme(1006, ""));
  }
  ferme(code, raison) {
    if (this.fini) return;
    this.fini = true;
    this.emit("close", code, raison);
  }
  send(data, suite) {
    let erreur;
    try {
      this.ws.send(data);
    } catch (e) {
      erreur = e;
    }
    queueMicrotask(() => suite?.(erreur));
  }
  close() {
    try {
      this.ws.close(1000);
    } catch {
      // déjà fermé
    }
    queueMicrotask(() => this.ferme(1000, ""));
  }
}

class MoteurWs {
  handleUpgrade(req, _socket, _tete, suite) {
    suite(req.accepter());
  }
  close() {}
}

export class Jeu extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Ce serveur http n'écoute rien : Socket.IO en a besoin pour s'initialiser.
    this.io = new Server(createServer(), {
      transports: ["websocket"],
      serveClient: false,
      wsEngine: MoteurWs,
      pingInterval: 8000,
      pingTimeout: 6000,
    });
    brancher(this.io);
  }

  fetch(request) {
    const url = new URL(request.url);
    return new Promise((resolve) => {
      const req = {
        url: url.pathname + url.search,
        method: request.method,
        headers: Object.fromEntries(request.headers),
        connection: { remoteAddress: "", encrypted: url.protocol === "https:" },
        accepter() {
          const { 0: client, 1: serveur } = new WebSocketPair();
          resolve(new Response(null, { status: 101, webSocket: client }));
          return new Adaptateur(serveur);
        },
      };
      // En cas de refus, Socket.IO ferme une connexion qui n'existe pas ici : on répond à sa place.
      const socket = Object.assign(new EventEmitter(), { writable: false, destroy: () => resolve(new Response(null, { status: 400 })) });
      this.io.engine.handleUpgrade(req, socket, Buffer.alloc(0));
    });
  }
}

export default {
  fetch(request, env) {
    if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") return new Response(null, { status: 426 });
    return env.JEU.get(env.JEU.idFromName("principal")).fetch(request);
  },
};
