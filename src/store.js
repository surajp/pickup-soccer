// ── Data Store (localStorage-backed) ───────────────────────────
import { uuid } from './utils.js';

const KEYS = { players: 'ps_players', games: 'ps_games' };

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ── Seed demo data on first use ────────────────────────────────
function seedIfEmpty() {
  if (load(KEYS.players).length > 0) return;

  const demoPlayers = [
    { name: 'Alex Rivera', defense: 8, striker: 6, ballHolding: 7 },
    { name: 'Jordan Chen', defense: 5, striker: 9, ballHolding: 6 },
    { name: 'Sam Patel', defense: 7, striker: 7, ballHolding: 8 },
    { name: 'Casey Brooks', defense: 9, striker: 4, ballHolding: 5 },
    { name: 'Morgan Lee', defense: 3, striker: 8, ballHolding: 9 },
    { name: 'Taylor Kim', defense: 6, striker: 6, ballHolding: 6 },
    { name: 'Riley Gupta', defense: 8, striker: 5, ballHolding: 4 },
    { name: 'Drew Santos', defense: 4, striker: 9, ballHolding: 7 },
    { name: 'Jamie Okafor', defense: 7, striker: 3, ballHolding: 5 },
    { name: 'Avery Müller', defense: 5, striker: 7, ballHolding: 8 },
    { name: 'Dakota Singh', defense: 6, striker: 8, ballHolding: 6 },
    { name: 'Quinn Torres', defense: 9, striker: 5, ballHolding: 3 },
  ];

  const playerIds = [];
  demoPlayers.forEach(p => {
    const id = store.addPlayer(p.name, `${p.name.toLowerCase().replace(/\s+/g, '.')}@email.com`, p.defense, p.striker, p.ballHolding);
    playerIds.push(id);
  });

  // Create two demo games
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const g1 = store.addGame({
    title: 'Sunday 5-a-side at Central Park',
    location: 'Central Park, Field 3',
    date: tomorrow.toISOString().split('T')[0],
    time: '18:00',
    maxPlayers: 10,
  });

  const g2 = store.addGame({
    title: 'Weekend 7-a-side at Riverside',
    location: 'Riverside Sports Complex',
    date: nextWeek.toISOString().split('T')[0],
    time: '10:00',
    maxPlayers: 14,
  });

  // Register some players to the first game
  playerIds.slice(0, 8).forEach(id => store.registerForGame(g1, id));
  // Register fewer to the second game
  playerIds.slice(0, 5).forEach(id => store.registerForGame(g2, id));
}

// ── Store API ──────────────────────────────────────────────────
export const store = {
  // ── Players ──
  getPlayers() {
    return load(KEYS.players);
  },

  getPlayer(id) {
    return this.getPlayers().find(p => p.id === id) || null;
  },

  addPlayer(name, email, defense = 5, striker = 5, ballHolding = 5) {
    const players = this.getPlayers();
    const player = {
      id: uuid(),
      name,
      email,
      skills: { defense, striker, ballHolding },
      createdAt: new Date().toISOString(),
    };
    players.push(player);
    save(KEYS.players, players);
    return player.id;
  },

  updatePlayer(id, updates) {
    const players = this.getPlayers();
    const idx = players.findIndex(p => p.id === id);
    if (idx === -1) return false;
    players[idx] = { ...players[idx], ...updates };
    save(KEYS.players, players);
    return true;
  },

  deletePlayer(id) {
    const players = this.getPlayers().filter(p => p.id !== id);
    save(KEYS.players, players);
    // Also remove from any games
    const games = this.getGames().map(g => ({
      ...g,
      registeredPlayers: g.registeredPlayers.filter(pid => pid !== id),
      teams: g.teams ? {
        teamA: g.teams.teamA.filter(pid => pid !== id),
        teamB: g.teams.teamB.filter(pid => pid !== id),
      } : null,
    }));
    save(KEYS.games, games);
  },

  // ── Games ──
  getGames() {
    return load(KEYS.games);
  },

  getGame(id) {
    return this.getGames().find(g => g.id === id) || null;
  },

  addGame({ title, location, date, time, maxPlayers }) {
    const games = this.getGames();
    const game = {
      id: uuid(),
      title,
      location,
      date,
      time,
      maxPlayers: parseInt(maxPlayers),
      registeredPlayers: [],
      teams: null,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    games.push(game);
    save(KEYS.games, games);
    return game.id;
  },

  updateGame(id, updates) {
    const games = this.getGames();
    const idx = games.findIndex(g => g.id === id);
    if (idx === -1) return false;
    games[idx] = { ...games[idx], ...updates };
    save(KEYS.games, games);
    return true;
  },

  deleteGame(id) {
    save(KEYS.games, this.getGames().filter(g => g.id !== id));
  },

  registerForGame(gameId, playerId) {
    const game = this.getGame(gameId);
    if (!game) return false;
    if (game.registeredPlayers.includes(playerId)) return false;
    if (game.registeredPlayers.length >= game.maxPlayers) return false;
    game.registeredPlayers.push(playerId);
    game.status = game.registeredPlayers.length >= game.maxPlayers ? 'full' : 'open';
    game.teams = null; // reset teams on roster change
    return this.updateGame(gameId, game);
  },

  unregisterFromGame(gameId, playerId) {
    const game = this.getGame(gameId);
    if (!game) return false;
    game.registeredPlayers = game.registeredPlayers.filter(id => id !== playerId);
    game.status = 'open';
    game.teams = null;
    return this.updateGame(gameId, game);
  },

  setTeams(gameId, teamA, teamB) {
    return this.updateGame(gameId, {
      teams: { teamA, teamB },
      status: 'balanced',
    });
  },

  // ── Init ──
  init() {
    seedIfEmpty();
  },
};
