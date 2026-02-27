// ── Admin Dashboard View ──────────────────────────────────────
import { store } from '../store.js';
import { router } from '../router.js';
import { showToast, showConfirm } from '../main.js';

export function renderAdmin(container) {
  const games = store.getGames();
  const players = store.getPlayers();

  container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <h1><span class="gradient-text">⚙️ Admin Panel</span></h1>
        <p>Create games, manage players, and organize matches</p>
      </div>

      <!-- Quick Stats -->
      <div class="stat-grid stagger">
        <div class="stat-card">
          <div class="stat-value">${games.length}</div>
          <div class="stat-label">Games</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${players.length}</div>
          <div class="stat-label">Players</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${games.filter(g => g.status === 'open').length}</div>
          <div class="stat-label">Open Games</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${games.filter(g => g.status === 'balanced').length}</div>
          <div class="stat-label">Balanced</div>
        </div>
      </div>

      <!-- Create Game -->
      <div class="card" style="margin-bottom: 2rem; margin-top: 1rem;">
        <h3 style="margin-bottom: 1.25rem;">🏟️ Create New Game</h3>
        <form id="create-game-form">
          <div class="form-group">
            <label for="game-title">Game Title</label>
            <input type="text" id="game-title" class="form-control" placeholder="e.g. Sunday 5-a-side at Central Park" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="game-location">Location</label>
              <input type="text" id="game-location" class="form-control" placeholder="e.g. Central Park, Field 3" required>
            </div>
            <div class="form-group">
              <label for="game-max-players">Max Players</label>
              <select id="game-max-players" class="form-control">
                <option value="10">10 (5v5)</option>
                <option value="12">12 (6v6)</option>
                <option value="14" selected>14 (7v7)</option>
                <option value="16">16 (8v8)</option>
                <option value="22">22 (11v11)</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="game-date">Date</label>
              <input type="date" id="game-date" class="form-control" required>
            </div>
            <div class="form-group">
              <label for="game-time">Time</label>
              <input type="time" id="game-time" class="form-control" value="18:00" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 0.5rem;">
            🏟️ Create Game
          </button>
        </form>
      </div>

      <!-- Quick Links -->
      <div class="section-header">
        <h2>Quick Actions</h2>
      </div>
      <div class="game-grid stagger">
        <div class="card card-clickable" id="manage-players-card">
          <div style="text-align: center; padding: 1rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">👥</div>
            <h3>Manage Players</h3>
            <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.5rem;">
              Add, edit, or remove players and set their skill ratings
            </p>
          </div>
        </div>
        <div class="card card-clickable" id="view-games-card">
          <div style="text-align: center; padding: 1rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">🏟️</div>
            <h3>View All Games</h3>
            <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.5rem;">
              Browse games, manage rosters, and balance teams
            </p>
          </div>
        </div>
        <div class="card card-clickable" id="reset-data-card">
          <div style="text-align: center; padding: 1rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">🔄</div>
            <h3>Reset Demo Data</h3>
            <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.5rem;">
              Clear all data and reload the demo dataset
            </p>
          </div>
        </div>
      </div>

      <!-- Existing Games Management -->
      ${games.length > 0 ? `
        <div class="section-header" style="margin-top: 2rem;">
          <h2>📋 All Games</h2>
        </div>
        <div style="overflow-x: auto;">
          <table class="player-table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Date</th>
                <th>Players</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${games.map(game => `
                <tr>
                  <td>
                    <div>
                      <div class="player-name">${game.title}</div>
                      <div class="player-email">${game.location}</div>
                    </div>
                  </td>
                  <td style="white-space: nowrap;">${game.date}</td>
                  <td>${game.registeredPlayers.length} / ${game.maxPlayers}</td>
                  <td><span class="badge badge-${game.status}">${game.status}</span></td>
                  <td>
                    <div style="display: flex; gap: 0.5rem;">
                      <a href="#/game/${game.id}" class="btn btn-secondary btn-sm">View</a>
                      <button class="btn btn-danger btn-sm delete-game-btn" data-game-id="${game.id}">🗑️</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    </div>
  `;

  // ── Set default date to tomorrow ──
  const dateInput = container.querySelector('#game-date');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.value = tomorrow.toISOString().split('T')[0];

  // ── Create game form ──
  container.querySelector('#create-game-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#game-title').value.trim();
    const location = container.querySelector('#game-location').value.trim();
    const date = dateInput.value;
    const time = container.querySelector('#game-time').value;
    const maxPlayers = container.querySelector('#game-max-players').value;

    if (!title || !location || !date) return;

    const gameId = store.addGame({ title, location, date, time, maxPlayers });
    showToast(`Game "${title}" created! 🏟️`, 'success');
    router.navigate(`/game/${gameId}`);
  });

  // ── Quick links ──
  container.querySelector('#manage-players-card').addEventListener('click', () => {
    router.navigate('/players');
  });
  container.querySelector('#view-games-card').addEventListener('click', () => {
    router.navigate('/games');
  });
  container.querySelector('#reset-data-card').addEventListener('click', async () => {
    const confirmed = await showConfirm(
      'This will <strong>clear all data</strong> and reload the demo dataset. Continue?',
      { confirmText: 'Reset Data', danger: true }
    );
    if (confirmed) {
      localStorage.clear();
      store.init();
      showToast('Demo data reloaded! 🔄', 'success');
      renderAdmin(container);
    }
  });

  // ── Delete games ──
  container.querySelectorAll('.delete-game-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const game = store.getGame(btn.dataset.gameId);
      if (!game) return;
      const confirmed = await showConfirm(
        `Delete <strong>${game.title}</strong>? This cannot be undone.`,
        { confirmText: 'Delete', danger: true }
      );
      if (confirmed) {
        store.deleteGame(btn.dataset.gameId);
        showToast('Game deleted', 'info');
        renderAdmin(container);
      }
    });
  });
}
