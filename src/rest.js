import express from "express";
import * as store from "./store.js";

const app = express();
app.use(express.json());
const plural = { user: "users", song: "songs", playlist: "playlists" };
const kindFor = (resource) => Object.keys(plural).find((key) => plural[key] === resource);
const send = (res, action) => { try { res.json(action()); } catch (error) { res.status(error.message.includes("não encontrada") ? 404 : 400).json({ error: error.message }); } };

app.get("/health", (_req, res) => res.json({ technology: "REST", status: "ok" }));
app.get("/users/:id/playlists", (req, res) => send(res, () => store.playlistsByUser(req.params.id)));
app.get("/playlists/:id/songs", (req, res) => send(res, () => store.songsByPlaylist(req.params.id)));
app.get("/songs/:id/playlists", (req, res) => send(res, () => store.playlistsBySong(req.params.id)));
app.route("/:resource")
  .get((req, res) => send(res, () => store.list(kindFor(req.params.resource))))
  .post((req, res) => send(res, () => store.create(kindFor(req.params.resource), req.body)));
app.route("/:resource/:id")
  .get((req, res) => send(res, () => store.get(kindFor(req.params.resource), req.params.id) ?? (() => { throw new Error("recurso não encontrado"); })()))
  .put((req, res) => send(res, () => store.update(kindFor(req.params.resource), req.params.id, req.body)))
  .delete((req, res) => send(res, () => store.remove(kindFor(req.params.resource), req.params.id)));

app.listen(3000, () => console.log("REST em http://localhost:3000"));
