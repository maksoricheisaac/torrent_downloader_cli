# Torrent Downloader CLI

A minimal Node.js CLI to download torrents from the terminal, built with [WebTorrent](https://webtorrent.io/) and TypeScript.

## Requirements

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/)

## Installation

```bash
pnpm install
```

## Usage

```bash
pnpm start <source>
```

### Supported sources

| Type | Example |
|------|---------|
| `.torrent` file | `pnpm start "film.torrent"` |
| Magnet link | `pnpm start "magnet:?xt=urn:btih:..."` |
| HTTP(S) URL | `pnpm start "https://example.com/film.torrent"` |
| InfoHash (40 hex) | `pnpm start "a1b2c3...40chars"` |

Files are saved in the `downloads/` folder at the project root.

## Build

```bash
pnpm build        # compile TypeScript → dist/
pnpm start:dist   # run compiled output
```

## Stack

- [WebTorrent](https://github.com/webtorrent/webtorrent) — torrent engine
- [tsx](https://github.com/privatenumber/tsx) — run TypeScript directly
- TypeScript + ESM
