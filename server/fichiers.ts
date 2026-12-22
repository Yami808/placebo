/** Sert le dossier dist depuis la mémoire, compressé une fois pour toutes au démarrage. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { RequestListener } from "node:http";
import { extname, join } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

export function servirFichiers(dossier: string): RequestListener {
  const fichiers = new Map(
    (existsSync(dossier) ? readdirSync(dossier, { recursive: true, withFileTypes: true }) : [])
      .filter((f) => f.isFile())
      .map((f) => {
        const chemin = join(f.parentPath, f.name);
        const brut = readFileSync(chemin);
        const url = chemin.slice(dossier.length).replaceAll("\\", "/");
        return [url, { type: TYPES[extname(f.name)] ?? "application/octet-stream", brut, br: brotliCompressSync(brut), gzip: gzipSync(brut) }];
      }),
  );

  return (req, res) => {
    const url = (req.url ?? "/").split("?")[0];
    // Les liens de partie sont du type /ABCD : toute adresse sans extension renvoie la page.
    const fichier = fichiers.get(url) ?? (extname(url) ? undefined : fichiers.get("/index.html"));
    if (!fichier) return void res.writeHead(404).end();
    const accepte = String(req.headers["accept-encoding"] ?? "");
    // Les navigateurs n'acceptent brotli qu'en HTTPS ou sur localhost : gzip sert sur le Wi-Fi.
    const encodage = accepte.includes("br") ? "br" : accepte.includes("gzip") ? "gzip" : null;
    res.writeHead(200, {
      "Content-Type": fichier.type,
      "Cache-Control": url.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      Vary: "Accept-Encoding",
      ...(encodage && { "Content-Encoding": encodage }),
    });
    res.end(req.method === "HEAD" ? undefined : fichier[encodage ?? "brut"]);
  };
}
