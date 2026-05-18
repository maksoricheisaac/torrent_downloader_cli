declare module "webtorrent" {
  import { EventEmitter } from "events";

  export interface TorrentFile {
    name: string;
    path: string;
    length: number;
  }

  export interface Torrent extends EventEmitter {
    name: string;
    length: number;
    downloaded: number;
    uploaded: number;
    progress: number;
    downloadSpeed: number;
    uploadSpeed: number;
    numPeers: number;
    files: TorrentFile[];
    on(event: "done", listener: () => void): this;
    on(event: "error", listener: (err: Error) => void): this;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }

  export interface AddOptions {
    path?: string;
    announce?: string[];
  }

  class WebTorrent extends EventEmitter {
    constructor(opts?: object);
    add(
      torrentId: string | Buffer,
      opts?: AddOptions,
      callback?: (torrent: Torrent) => void
    ): Torrent;
    destroy(callback?: (err?: Error) => void): void;
    on(event: "error", listener: (err: Error) => void): this;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }

  export default WebTorrent;
}
