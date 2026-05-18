import WebTorrent, { Torrent } from "webtorrent";
import * as path from "path";
import * as fs from "fs";

const USAGE = `
Usage: pnpm start <source>

Sources acceptées :
  Fichier .torrent  : pnpm start "film.torrent"
                      pnpm start "C:/torrents/film.torrent"
  Lien magnet       : pnpm start "magnet:?xt=urn:btih:..."
  URL HTTP(S)       : pnpm start "https://example.com/film.torrent"
  InfoHash (40 hex) : pnpm start "a1b2c3...40chars"
`.trim();

function resolveTorrentInput(input: string): string | Buffer {
  // Chemin vers un fichier .torrent (relatif ou absolu)
  const filePath = path.resolve(input);
  if (fs.existsSync(filePath)) {
    if (!filePath.endsWith(".torrent")) {
      console.error(`❌ Le fichier "${filePath}" n'est pas un fichier .torrent`);
      process.exit(1);
    }
    return fs.readFileSync(filePath);
  }

  // Si ça ressemble à un chemin fichier mais n'existe pas
  if (input.endsWith(".torrent")) {
    console.error(`❌ Fichier introuvable : ${filePath}`);
    process.exit(1);
  }

  // Lien magnet
  if (input.startsWith("magnet:")) return input;

  // URL HTTP(S)
  if (input.startsWith("http://") || input.startsWith("https://")) return input;

  // InfoHash hex (40 chars) ou base32 (32 chars)
  if (/^[0-9a-fA-F]{40}$/.test(input) || /^[A-Z2-7]{32}$/i.test(input)) return input;

  console.error(`❌ Format non reconnu : "${input}"\n\n${USAGE}`);
  process.exit(1);
}

const raw = process.argv[2];

if (!raw) {
  console.error(`❌ Aucune source fournie.\n\n${USAGE}`);
  process.exit(1);
}

const torrentId = resolveTorrentInput(raw);

const client = new WebTorrent();
const downloadPath = path.resolve(import.meta.dirname, "../downloads");

console.log(`\n🚀 Démarrage du téléchargement...`);
console.log(`📁 Dossier de sortie : ${downloadPath}\n`);

client.add(torrentId, { path: downloadPath }, (torrent: Torrent) => {
  console.log(`📦 Torrent : ${torrent.name}`);
  console.log(`📊 Taille  : ${(torrent.length / 1024 / 1024).toFixed(2)} MB\n`);

  const interval = setInterval(() => {
    const progress = (torrent.progress * 100).toFixed(2);
    const downloaded = (torrent.downloaded / 1024 / 1024).toFixed(2);
    const speed = (torrent.downloadSpeed / 1024).toFixed(1);
    const peers = torrent.numPeers;

    process.stdout.write(
      `\r⬇️  ${progress}%  |  ${downloaded} MB  |  ${speed} KB/s  |  ${peers} pairs`
    );
  }, 500);

  torrent.on("done", () => {
    clearInterval(interval);
    console.log(`\n\n✅ Téléchargement terminé ! Fichiers dans : ${downloadPath}`);
    torrent.files.forEach((file) => {
      console.log(`   📄 ${file.name}`);
    });
    client.destroy();
  });

  torrent.on("error", (err: Error) => {
    clearInterval(interval);
    console.error(`\n❌ Erreur torrent : ${err.message}`);
    client.destroy();
  });
});

client.on("error", (err: Error) => {
  console.error(`❌ Erreur client : ${err.message}`);
});
