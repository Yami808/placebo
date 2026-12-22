import { createSocket } from "node:dgram";
import { once } from "node:events";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { join } from "node:path";
import { Server } from "socket.io";
import { NOM_DU_JEU } from "../shared/config.ts";
import type { VersClient, VersServeur } from "../shared/protocole.ts";
import { servirFichiers } from "./fichiers.ts";
import { brancher } from "./jeu.ts";

/** Adresse de ce PC sur le Wi-Fi. « Connecter » un socket UDP n'envoie rien : ça demande juste au système quelle carte réseau il utiliserait. */
async function adresseLocale(): Promise<string> {
  const sonde = createSocket("udp4");
  try {
    sonde.connect(53, "192.0.2.1");
    await once(sonde, "connect");
    return sonde.address().address;
  } catch {
    return Object.values(networkInterfaces()).flat().find((i) => i?.family === "IPv4" && !i.internal)?.address ?? "localhost";
  } finally {
    sonde.close();
  }
}

export async function demarrer(port: number) {
  const http = createServer(servirFichiers(join(import.meta.dirname, "..", "dist")));
  const io = new Server<VersServeur, VersClient>(http, {
    transports: ["websocket"],
    serveClient: false,
    maxHttpBufferSize: 4096,
    pingInterval: 8000,
    pingTimeout: 6000,
  });
  const ip = await adresseLocale();

  brancher(io, `http://${ip}:${port}`);

  http.listen(port);
  await once(http, "listening");
  return { io, ip, port: (http.address() as { port: number }).port };
}

if (import.meta.main) {
  const port = Number(process.env.PORT) || 3000;
  try {
    const { ip } = await demarrer(port);
    console.log(`\n  ${NOM_DU_JEU} est lancé !\n\n  Sur ce PC      : http://localhost:${port}\n  Sur téléphone  : http://${ip}:${port}  (même Wi-Fi)\n\n  Ctrl+C pour arrêter.\n`);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EADDRINUSE") throw e;
    console.error(`\n  Le port ${port} est déjà pris : le jeu tourne peut-être déjà dans une autre fenêtre.\n`);
    process.exit(1);
  }
}
