// ── Games List View ────────────────────────────────────────────
import { store } from '../store.js';
import { formatDate, formatTime, relativeDate } from '../utils.js';
import { router } from '../router.js';

export function renderGames(container) {
  const games = store.getGames()
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <h1><span class="gradient-text">🏟️ Games</span></h1>
        <p>Find an open game and join the action</p>
      </div>

      <!-- Filter Tabs -->
      <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm filter-btn active" data-filter="all">All</button>
        <button class="btn btn-secondary btn-sm filter-btn" data-filter="open">Open</button>
        <button class="btn btn-secondary btn-sm filter-btn" data-filter="full">Full</button>
        <button class="btn btn-secondary btn-sm filter-btn" data-filter="balanced">Balanced</button>
      </div>

      ${games.length > 0 ? `
        <div class="game-grid stagger" id="games-grid">
          ${games.map(game => renderGameCard(game)).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="icon">🏟️</div>
          <h3>No games yet</h3>
          <p>An admin can create the first game from the Admin Panel.</p>
          <a href="#/admin" class="btn btn-primary">Go to Admin</a>
        </div>
      `}
    </div>
  `;

  // Filter buttons
  container.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      container.querySelectorAll('.game-card').forEach(card => {
        const status = card.dataset.status;
        card.style.display = (filter === 'all' || status === filter) ? '' : 'none';
      });
    });
  });

  // Click handlers
  container.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => {
      router.navigate(`/game/${card.dataset.gameId}`);
    });
  });
}

function renderGameCard(game) {
  const pct = Math.round((game.registeredPlayers.length / game.maxPlayers) * 100);
  const slotsLeft = game.maxPlayers - game.registeredPlayers.length;
  const isPast = new Date(game.date) < new Date(new Date().toDateString());

  return `
    <div class="card card-clickable game-card" data-game-id="${game.id}" data-status="${game.status}" ${isPast ? 'style="opacity: 0.6;"' : ''}>
      <div class="card-header">
        <span class="card-title">${game.title}</span>
        <span class="badge badge-${game.status}">${game.status}</span>
      </div>
      <div class="game-meta">
        <span>📅 ${relativeDate(game.date)}</span>
        <span>🕐 ${formatTime(game.time)}</span>
      </div>
      <div class="game-meta">
        <span>📍 ${game.location}</span>
      </div>
      <div class="progress-bar" style="margin-top: 0.75rem;">
        <div class="progress-fill ${pct >= 100 ? 'full' : ''}" style="width:${pct}%"></div>
      </div>
      <div class="game-slots">
        <span><strong>${game.registeredPlayers.length}</strong> / ${game.maxPlayers} players</span>
        <span>${slotsLeft > 0 ? `${slotsLeft} slots open` : '🔒 Full'}</span>
      </div>
    </div>
  `;
}
