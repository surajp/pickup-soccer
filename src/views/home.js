// ── Home / Dashboard View ──────────────────────────────────────
import { store } from '../store.js';
import { relativeDate, formatTime } from '../utils.js';
import { router } from '../router.js';

export function renderHome(container) {
  const games = store.getGames();
  const players = store.getPlayers();

  const upcomingGames = games
    .filter(g => new Date(g.date) >= new Date(new Date().toDateString()))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);

  const totalSlots = games.reduce((s, g) => s + g.maxPlayers, 0);
  const totalRegistered = games.reduce((s, g) => s + g.registeredPlayers.length, 0);

  container.innerHTML = `
    <div class="animate-in">
      <!-- Hero -->
      <div class="hero" style="text-align:center; padding: 3rem 1rem 2rem;">
        <div style="font-size: 3.5rem; margin-bottom: 0.75rem;">⚽</div>
        <h1 style="font-size: 2.5rem; font-weight: 800; letter-spacing: -0.03em; margin-bottom: 0.75rem;">
          <span class="gradient-text">Pickup Soccer</span>
        </h1>
        <p style="color: var(--text-secondary); max-width: 500px; margin: 0 auto 2rem; font-size: 1.0625rem;">
          Find games, join matches, and get balanced teams — all in one place.
        </p>
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
          <a href="#/games" class="btn btn-primary btn-lg">🏟️ Browse Games</a>
          <a href="#/admin" class="btn btn-secondary btn-lg">⚙️ Admin Panel</a>
        </div>
      </div>

      <!-- Stats -->
      <div class="stat-grid stagger" style="margin-top: 2rem;">
        <div class="stat-card">
          <div class="stat-value">${games.length}</div>
          <div class="stat-label">Total Games</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${players.length}</div>
          <div class="stat-label">Registered Players</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${totalSlots - totalRegistered}</div>
          <div class="stat-label">Open Slots</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${games.filter(g => g.status === 'balanced').length}</div>
          <div class="stat-label">Teams Balanced</div>
        </div>
      </div>

      <!-- Upcoming Games -->
      ${upcomingGames.length > 0 ? `
        <div class="section-header" style="margin-top: 2.5rem;">
          <h2>🔥 Upcoming Games</h2>
          <a href="#/games" class="btn btn-secondary btn-sm">View All →</a>
        </div>
        <div class="game-grid stagger">
          ${upcomingGames.map(game => {
            const pct = Math.round((game.registeredPlayers.length / game.maxPlayers) * 100);
            const slotsLeft = game.maxPlayers - game.registeredPlayers.length;
            return `
              <div class="card card-clickable game-card" data-game-id="${game.id}">
                <div class="card-header">
                  <span class="card-title">${game.title}</span>
                  <span class="badge badge-${game.status}">${game.status}</span>
                </div>
                <div class="game-meta">
                  <span>📅 ${relativeDate(game.date)}</span>
                  <span>🕐 ${formatTime(game.time)}</span>
                  <span>📍 ${game.location}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill ${pct >= 100 ? 'full' : ''}" style="width:${pct}%"></div>
                </div>
                <div class="game-slots">
                  <span><strong>${game.registeredPlayers.length}</strong> / ${game.maxPlayers} players</span>
                  <span>${slotsLeft > 0 ? `${slotsLeft} slots left` : 'Full'}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state" style="margin-top: 2rem;">
          <div class="icon">📋</div>
          <h3>No upcoming games</h3>
          <p>Head to the admin panel to create your first game!</p>
          <a href="#/admin" class="btn btn-primary">Create a Game</a>
        </div>
      `}
    </div>
  `;

  // Click handlers for game cards
  container.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => {
      router.navigate(`/game/${card.dataset.gameId}`);
    });
  });
}
