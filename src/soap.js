import express from "express";
import soap from "soap";
import { readFileSync } from "node:fs";
import * as store from "./store.js";

const response = (action) => (args) => ({ json: JSON.stringify(action(args)) });
const methods = {
  List: response((a) => store.list(a.entity)), Get: response((a) => store.get(a.entity, a.id)),
  Create: response((a) => store.create(a.entity, JSON.parse(a.json))), Update: response((a) => store.update(a.entity, a.id, JSON.parse(a.json))), Delete: response((a) => store.remove(a.entity, a.id)),
  PlaylistsByUser: response((a) => store.playlistsByUser(a.id)), SongsByPlaylist: response((a) => store.songsByPlaylist(a.id)), PlaylistsBySong: response((a) => store.playlistsBySong(a.id))
};
const app = express();
const server = app.listen(3002, () => console.log("SOAP WSDL em http://localhost:3002/wsdl?wsdl"));
soap.listen(server, "/wsdl", { MusicService: { MusicPort: methods } }, readFileSync(new URL("../soap/music.wsdl", import.meta.url), "utf8"));
