const seed = () => ({
  users: [
    { id: "u1", name: "Ana", age: 22 },
    { id: "u2", name: "Bruno", age: 25 }
  ],
  songs: [
    { id: "m1", name: "Aquarela", artist: "Toquinho" },
    { id: "m2", name: "O Leãozinho", artist: "Caetano Veloso" },
    { id: "m3", name: "Tempo Perdido", artist: "Legião Urbana" }
  ],
  playlists: [
    { id: "p1", name: "Favoritas", userId: "u1", songIds: ["m1", "m2"] },
    { id: "p2", name: "Rock", userId: "u2", songIds: ["m3"] }
  ]
});

const db = seed();
const kinds = { user: "users", song: "songs", playlist: "playlists" };

export function list(kind) { return db[kinds[kind]]; }
export function get(kind, id) { return list(kind).find((item) => item.id === id); }
export function create(kind, data) {
  if (!data.id || get(kind, data.id)) throw new Error("id ausente ou duplicado");
  const value = { ...data, ...(kind === "playlist" ? { songIds: data.songIds ?? [] } : {}) };
  list(kind).push(value);
  return value;
}
export function update(kind, id, data) {
  const value = get(kind, id);
  if (!value) throw new Error("recurso não encontrado");
  Object.assign(value, data, { id });
  return value;
}
export function remove(kind, id) {
  const collection = list(kind);
  const index = collection.findIndex((item) => item.id === id);
  if (index < 0) throw new Error("recurso não encontrado");
  return collection.splice(index, 1)[0];
}
export function playlistsByUser(userId) { return db.playlists.filter((p) => p.userId === userId); }
export function songsByPlaylist(playlistId) {
  const playlist = get("playlist", playlistId);
  if (!playlist) throw new Error("playlist não encontrada");
  return playlist.songIds.map((id) => get("song", id)).filter(Boolean);
}
export function playlistsBySong(songId) { return db.playlists.filter((p) => p.songIds.includes(songId)); }
