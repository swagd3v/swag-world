import express from "express";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { WebSocketServer } from "ws";

const PORT = Number(process.env.PORT || 3001);
const PLAYER_RADIUS = 0.85;
const CARD_DAMAGE = 50;
const RESPAWN_MS = 1800;
const SPAWNS = [
  { x: 0, y: 1.65, z: 5.5 },
  { x: -18, y: 1.65, z: -28 },
  { x: 19, y: 1.65, z: 24 },
  { x: -27, y: 1.65, z: 16 },
  { x: 28, y: 1.65, z: -30 },
  { x: 0, y: 1.65, z: 28 },
];

const app = express();
app.use(express.static("dist"));
app.use(express.static("public"));

const server = createServer(app);
const wss = new WebSocketServer({ server });
const players = new Map();

function randomSpawn() {
  return SPAWNS[Math.floor(Math.random() * SPAWNS.length)];
}

function send(ws, type, payload = {}) {
  if (ws.readyState !== ws.OPEN) return;
  ws.send(JSON.stringify({ type, ...payload }));
}

function broadcast(type, payload = {}, exceptId = null) {
  for (const player of players.values()) {
    if (player.id === exceptId) continue;
    send(player.ws, type, payload);
  }
}

function playerSnapshot() {
  return [...players.values()].map(publicPlayer);
}

function publicPlayer({ ws, ...player }) {
  return player;
}

function updateSnapshots() {
  broadcast("snapshot", { players: playerSnapshot() });
}

function rayDistanceToPoint(origin, direction, point) {
  const px = point.x - origin.x;
  const py = point.y - origin.y;
  const pz = point.z - origin.z;
  const projection = px * direction.x + py * direction.y + pz * direction.z;
  if (projection < 0 || projection > 44) return Number.POSITIVE_INFINITY;
  const closest = {
    x: origin.x + direction.x * projection,
    y: origin.y + direction.y * projection,
    z: origin.z + direction.z * projection,
  };
  return Math.hypot(point.x - closest.x, point.y - closest.y, point.z - closest.z);
}

function handleShot(shooter, data) {
  const origin = sanitizeVector(data.origin, shooter);
  const direction = normalizeVector(data.direction);
  if (!direction) return;

  broadcast("shot", {
    shooterId: shooter.id,
    origin,
    direction,
    card: data.card || shooter.card || 1,
  });

  let bestTarget = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const target of players.values()) {
    if (target.id === shooter.id || !target.alive) continue;
    const targetPoint = { x: target.x, y: target.y + 0.25, z: target.z };
    const distance = rayDistanceToPoint(origin, direction, targetPoint);
    if (distance < PLAYER_RADIUS && distance < bestDistance) {
      bestDistance = distance;
      bestTarget = target;
    }
  }

  if (!bestTarget) return;
  bestTarget.health = Math.max(0, bestTarget.health - CARD_DAMAGE);
  broadcast("damage", {
    attackerId: shooter.id,
    victimId: bestTarget.id,
    health: bestTarget.health,
  });

  if (bestTarget.health > 0) {
    updateSnapshots();
    return;
  }

  bestTarget.alive = false;
  shooter.kills += 1;
  broadcast("kill", {
    attackerId: shooter.id,
    attackerName: shooter.name,
    victimId: bestTarget.id,
    victimName: bestTarget.name,
  });
  updateSnapshots();

  setTimeout(() => {
    if (!players.has(bestTarget.id)) return;
    const spawn = randomSpawn();
    Object.assign(bestTarget, spawn, { health: 100, alive: true });
    send(bestTarget.ws, "respawn", spawn);
    updateSnapshots();
  }, RESPAWN_MS);
}

function sanitizeVector(value, fallback) {
  return {
    x: finite(value?.x, fallback.x || 0),
    y: finite(value?.y, fallback.y || 1.65),
    z: finite(value?.z, fallback.z || 0),
  };
}

function normalizeVector(value) {
  const x = finite(value?.x, 0);
  const y = finite(value?.y, 0);
  const z = finite(value?.z, -1);
  const length = Math.hypot(x, y, z);
  if (length < 0.001) return null;
  return { x: x / length, y: y / length, z: z / length };
}

function finite(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

wss.on("connection", (ws) => {
  const id = randomUUID();
  const spawn = randomSpawn();
  const player = {
    id,
    name: `player_${id.slice(0, 4)}`,
    x: spawn.x,
    y: spawn.y,
    z: spawn.z,
    yaw: 0,
    pitch: 0,
    card: 1,
    health: 100,
    kills: 0,
    alive: true,
    ws,
  };
  players.set(id, player);
  send(ws, "welcome", { id, spawn, players: playerSnapshot() });
  broadcast("chat", { kind: "system", text: `${player.name} joined` }, id);
  updateSnapshots();

  ws.on("message", (raw) => {
    let data;
    try {
      data = JSON.parse(String(raw));
    } catch {
      return;
    }

    if (data.type === "state") {
      player.x = finite(data.x, player.x);
      player.y = finite(data.y, player.y);
      player.z = finite(data.z, player.z);
      player.yaw = finite(data.yaw, player.yaw);
      player.pitch = finite(data.pitch, player.pitch);
      player.card = finite(data.card, player.card);
      broadcast("state", { player: publicPlayer(player) }, player.id);
    } else if (data.type === "chat") {
      broadcast("chat", {
        kind: data.kind || "all",
        playerId: player.id,
        player: player.name,
        text: String(data.text || "").slice(0, 140),
      });
    } else if (data.type === "shoot") {
      handleShot(player, data);
    }
  });

  ws.on("close", () => {
    players.delete(id);
    broadcast("chat", { kind: "system", text: `${player.name} left` });
    updateSnapshots();
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Swag World multiplayer server running on http://0.0.0.0:${PORT}`);
});
