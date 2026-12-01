import express from "express";
import { buildSchema } from "graphql";
import { createHandler } from "graphql-http/lib/use/express";
import * as store from "./store.js";

const schema = buildSchema(`
  type User { id: ID!, name: String!, age: Int!, playlists: [Playlist!]! }
  type Song { id: ID!, name: String!, artist: String!, playlists: [Playlist!]! }
  type Playlist { id: ID!, name: String!, userId: ID!, songIds: [ID!]!, songs: [Song!]! }
  input UserInput { id: ID!, name: String!, age: Int! }
  input SongInput { id: ID!, name: String!, artist: String! }
  input PlaylistInput { id: ID!, name: String!, userId: ID!, songIds: [ID!]! }
  type Query { users: [User!]!, songs: [Song!]!, playlists: [Playlist!]!, playlistsByUser(userId: ID!): [Playlist!]!, songsByPlaylist(playlistId: ID!): [Song!]!, playlistsBySong(songId: ID!): [Playlist!]! }
  type Mutation { createUser(input: UserInput!): User!, updateUser(id: ID!, input: UserInput!): User!, deleteUser(id: ID!): User!, createSong(input: SongInput!): Song!, updateSong(id: ID!, input: SongInput!): Song!, deleteSong(id: ID!): Song!, createPlaylist(input: PlaylistInput!): Playlist!, updatePlaylist(id: ID!, input: PlaylistInput!): Playlist!, deletePlaylist(id: ID!): Playlist! }
`);
const withRelations = (value, kind) => kind === "user" ? { ...value, playlists: () => store.playlistsByUser(value.id) } : kind === "song" ? { ...value, playlists: () => store.playlistsBySong(value.id) } : { ...value, songs: () => store.songsByPlaylist(value.id) };
const operations = (kind) => ({
  [`create${kind[0].toUpperCase() + kind.slice(1)}`]: ({ input }) => withRelations(store.create(kind, input), kind),
  [`update${kind[0].toUpperCase() + kind.slice(1)}`]: ({ id, input }) => withRelations(store.update(kind, id, input), kind),
  [`delete${kind[0].toUpperCase() + kind.slice(1)}`]: ({ id }) => withRelations(store.remove(kind, id), kind)
});
const rootValue = {
  users: () => store.list("user").map((x) => withRelations(x, "user")), songs: () => store.list("song").map((x) => withRelations(x, "song")), playlists: () => store.list("playlist").map((x) => withRelations(x, "playlist")),
  playlistsByUser: ({ userId }) => store.playlistsByUser(userId).map((x) => withRelations(x, "playlist")), songsByPlaylist: ({ playlistId }) => store.songsByPlaylist(playlistId).map((x) => withRelations(x, "song")), playlistsBySong: ({ songId }) => store.playlistsBySong(songId).map((x) => withRelations(x, "playlist")),
  ...operations("user"), ...operations("song"), ...operations("playlist")
};
const app = express();
app.all("/graphql", createHandler({ schema, rootValue }));
app.listen(3001, () => console.log("GraphQL em http://localhost:3001/graphql"));
