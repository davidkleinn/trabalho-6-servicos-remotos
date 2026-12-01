import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";
import { fileURLToPath } from "node:url";
import * as store from "./store.js";

const definition = protoLoader.loadSync(fileURLToPath(new URL("../proto/music.proto", import.meta.url)), { keepCase: true, defaults: true });
const proto = grpc.loadPackageDefinition(definition).music;
const json = (callback, action) => { try { callback(null, { json: JSON.stringify(action()) }); } catch (error) { callback({ code: grpc.status.INVALID_ARGUMENT, message: error.message }); } };
const service = {
  List: (call, cb) => json(cb, () => store.list(call.request.entity)),
  Get: (call, cb) => json(cb, () => store.get(call.request.entity, call.request.id)),
  Create: (call, cb) => json(cb, () => store.create(call.request.entity, JSON.parse(call.request.json))),
  Update: (call, cb) => json(cb, () => store.update(call.request.entity, call.request.id, JSON.parse(call.request.json))),
  Delete: (call, cb) => json(cb, () => store.remove(call.request.entity, call.request.id)),
  PlaylistsByUser: (call, cb) => json(cb, () => store.playlistsByUser(call.request.id)),
  SongsByPlaylist: (call, cb) => json(cb, () => store.songsByPlaylist(call.request.id)),
  PlaylistsBySong: (call, cb) => json(cb, () => store.playlistsBySong(call.request.id))
};
const server = new grpc.Server();
server.addService(proto.MusicService.service, service);
server.bindAsync("0.0.0.0:50051", grpc.ServerCredentials.createInsecure(), (error) => { if (error) throw error; console.log("gRPC em localhost:50051"); });
