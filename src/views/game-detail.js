// ── Game Detail View ─────────────────────────────────────────
import { store } from '../store.js';
import { balanceTeams, compositeScore } from '../balancer.js';
import { formatDate, formatTime, avatarColor, initials } from '../utils.js';
import { router } from '../router.js';
import { showToast } from '../main.js';

export function renderGameDetail(container, { params }) {
  const game = store.getGame(params.id);
  if (!game) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🔍</div>
        <h3>Game not found</h3>
        <p>This game may have been deleted.</p>
        <a href="#/games" class="btn btn-primary">Back to Games</a>
      </div>
    `;
    return;
  }

  const allPlayers = store.getPlayers();
  const registeredPlayers = game.registeredPlayers
    .map(id => allPlayers.find(p => p.id === id))
    .filter(Boolean);
  const availablePlayers = allPlayers.filter(
    p => !game.registeredPlayers.includes(p.id)
  );
  const slotsLeft = game.maxPlayers - registeredPlayers.length;
  const pct = Math.round((registeredPlayers.length / game.maxPlayers) * 100);

  container.innerHTML = `
    <div class="animate-in">
      <!-- Back link -->
      <a href="#/games" style="display: inline-flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 1.5rem; text-decoration: none;">
        ← Back to Games
      </a>

      <!-- Game Header -->
      <div class="card" style="margin-bottom: 1.5rem;">
        <div class="card-header">
          <div>
            <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.03em;">${game.title}</h1>
            <div class="game-meta" style="margin-top: 0.5rem; margin-bottom: 0;">
              <span>📅 ${formatDate(game.date)}</span>
              <span>🕐 ${formatTime(game.time)}</span>
              <span>📍 ${game.location}</span>
            </div>
          </div>
          <span class="badge badge-${game.status}" style="font-size: 0.875rem; padding: 0.375rem 1rem;">${game.status}</span>
        </div>
        <div class="progress-bar" style="margin-top: 0.5rem;">
          <div class="progress-fill ${pct >= 100 ? 'full' : ''}" style="width:${pct}%"></div>
        </div>
        <div class="game-slots" style="margin-top: 0.5rem;">
          <span><strong>${registeredPlayers.length}</strong> / ${game.maxPlayers} players</span>
          <span>${slotsLeft > 0 ? `${slotsLeft} slots open` : '🔒 Full'}</span>
        </div>
      </div>

      <!-- Add Player to Game -->
      ${slotsLeft > 0 && availablePlayers.length > 0 ? `
        <div class="card" style="margin-bottom: 1.5rem;">
          <h3 style="margin-bottom: 1rem;">➕ Add Player to Game</h3>
          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
            <select id="add-player-select" class="form-control" style="flex: 1; min-width: 200px;">
              <option value="">Select a player...</option>
              ${availablePlayers.map(p => `
                <option value="${p.id}">${p.name} (DEF: ${p.skills.defense} / STR: ${p.skills.striker} / BH: ${p.skills.ballHolding})</option>
              `).join('')}
            </select>
            <button id="add-player-btn" class="btn btn-success">Add to Game</button>
          </div>
        </div>
      ` : ''}

      <!-- Registered Players -->
      <div class="section-header">
        <h2>👥 Roster (${registeredPlayers.length})</h2>
        ${registeredPlayers.length >= 2 ? `
          <button id="balance-btn" class="btn btn-primary">
            ⚖️ Balance Teams
          </button>
        ` : ''}
      </div>

      ${registeredPlayers.length > 0 ? `
        <div class="game-grid stagger" style="margin-bottom: 2rem;">
          ${registeredPlayers.map(player => `
            <div class="card" style="padding: 1rem;">
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <div class="player-info">
                  <div class="avatar" style="background: ${avatarColor(player.name)}">
                    ${initials(player.name)}
                  </div>
                  <div>
                    <div class="player-name">${player.name}</div>
                    <div style="display: flex; gap: 0.75rem; margin-top: 0.25rem;">
                      <span style="font-size: 0.75rem; color: var(--green);">🛡️ ${player.skills.defense}</span>
                      <span style="font-size: 0.75rem; color: var(--accent);">⚡ ${player.skills.striker}</span>
                      <span style="font-size: 0.75rem; color: var(--amber);">🎯 ${player.skills.ballHolding}</span>
                    </div>
                  </div>
                </div>
                <button class="btn btn-danger btn-sm remove-player-btn" data-player-id="${player.id}">
                  Remove
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="empty-state" style="padding: 2rem;">
          <div class="icon">👥</div>
          <h3>No players yet</h3>
          <p>Add players to this game to get started.</p>
        </div>
      `}

      <!-- Balanced Teams -->
      <div id="teams-section">
        ${game.teams ? renderTeams(game, allPlayers) : ''}
      </div>
    </div>
  `;

  // ── Event Handlers ──
  const addBtn = container.querySelector('#add-player-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const select = container.querySelector('#add-player-select');
      const playerId = select.value;
      if (!playerId) return;
      store.registerForGame(game.id, playerId);
      showToast('Player added to game!', 'success');
      renderGameDetail(container, { params });
    });
  }

  container.querySelectorAll('.remove-player-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.unregisterFromGame(game.id, btn.dataset.playerId);
      showToast('Player removed from game', 'info');
      renderGameDetail(container, { params });
    });
  });

  const balanceBtn = container.querySelector('#balance-btn');
  if (balanceBtn) {
    balanceBtn.addEventListener('click', () => {
      try {
        const result = balanceTeams(registeredPlayers);
        store.setTeams(
          game.id,
          result.teamA.map(p => p.id),
          result.teamB.map(p => p.id)
        );
        showToast('Teams balanced successfully! ⚖️', 'success');
        renderGameDetail(container, { params });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }
}

function renderTeams(game, allPlayers) {
  const teamAPlayers = game.teams.teamA.map(id => allPlayers.find(p => p.id === id)).filter(Boolean);
  const teamBPlayers = game.teams.teamB.map(id => allPlayers.find(p => p.id === id)).filter(Boolean);

  const statsA = {
    defense: teamAPlayers.reduce((s, p) => s + p.skills.defense, 0),
    striker: teamAPlayers.reduce((s, p) => s + p.skills.striker, 0),
    ballHolding: teamAPlayers.reduce((s, p) => s + (p.skills.ballHolding || 0), 0),
    overall: teamAPlayers.reduce((s, p) => s + compositeScore(p.skills), 0),
  };
  const statsB = {
    defense: teamBPlayers.reduce((s, p) => s + p.skills.defense, 0),
    striker: teamBPlayers.reduce((s, p) => s + p.skills.striker, 0),
    ballHolding: teamBPlayers.reduce((s, p) => s + (p.skills.ballHolding || 0), 0),
    overall: teamBPlayers.reduce((s, p) => s + compositeScore(p.skills), 0),
  };

  const defGap = Math.abs(statsA.defense - statsB.defense);
  const strGap = Math.abs(statsA.striker - statsB.striker);
  const bhGap = Math.abs(statsA.ballHolding - statsB.ballHolding);
  const overallGap = Math.abs(statsA.overall - statsB.overall);

  function gapClass(gap) {
    if (gap === 0) return 'perfect';
    if (gap <= 2) return 'good';
    return 'unbalanced';
  }

  return `
    <div style="margin-top: 1rem;">
      <h2 style="text-align: center; margin-bottom: 1.5rem;">⚖️ Balanced Teams</h2>

      <div class="teams-container">
        <!-- Team A -->
        <div class="team-panel team-a">
          <div class="team-header">
            <h3>🔵 Team Blue</h3>
            <div class="team-stats-row">
              <span class="stat">🛡️ ${statsA.defense}</span>
              <span class="stat">⚡ ${statsA.striker}</span>
              <span class="stat">🎯 ${statsA.ballHolding}</span>
              <span class="stat">💪 ${statsA.overall.toFixed(1)}</span>
            </div>
          </div>
          <ul class="team-player-list">
            ${teamAPlayers.map(p => `
              <li class="team-player-item">
                <div class="avatar avatar-sm" style="background: ${avatarColor(p.name)}">${initials(p.name)}</div>
                <span class="player-name" style="font-size: 0.875rem;">${p.name}</span>
                <div class="player-skills">
                  <span>🛡️${p.skills.defense}</span>
                  <span>⚡${p.skills.striker}</span>
                  <span>🎯${p.skills.ballHolding}</span>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- VS -->
        <div class="vs-divider">VS</div>

        <!-- Team B -->
        <div class="team-panel team-b">
          <div class="team-header">
            <h3>🔴 Team Red</h3>
            <div class="team-stats-row">
              <span class="stat">🛡️ ${statsB.defense}</span>
              <span class="stat">⚡ ${statsB.striker}</span>
              <span class="stat">🎯 ${statsB.ballHolding}</span>
              <span class="stat">💪 ${statsB.overall.toFixed(1)}</span>
            </div>
          </div>
          <ul class="team-player-list">
            ${teamBPlayers.map(p => `
              <li class="team-player-item">
                <div class="avatar avatar-sm" style="background: ${avatarColor(p.name)}">${initials(p.name)}</div>
                <span class="player-name" style="font-size: 0.875rem;">${p.name}</span>
                <div class="player-skills">
                  <span>🛡️${p.skills.defense}</span>
                  <span>⚡${p.skills.striker}</span>
                  <span>🎯${p.skills.ballHolding}</span>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>

      <!-- Balance Quality -->
      <div class="balance-stats">
        <div class="balance-stat">
          <div class="label">Defense Gap</div>
          <div class="value ${gapClass(defGap)}">${defGap}</div>
        </div>
        <div class="balance-stat">
          <div class="label">Striker Gap</div>
          <div class="value ${gapClass(strGap)}">${strGap}</div>
        </div>
        <div class="balance-stat">
          <div class="label">Ball Hold Gap</div>
          <div class="value ${gapClass(bhGap)}">${bhGap}</div>
        </div>
        <div class="balance-stat">
          <div class="label">Overall Gap</div>
          <div class="value ${gapClass(overallGap)}">${overallGap.toFixed(1)}</div>
        </div>
        <div class="balance-stat">
          <div class="label">Quality</div>
          <div class="value ${gapClass(defGap + strGap + bhGap)}">
            ${defGap + strGap + bhGap === 0 ? '🏆 Perfect' : defGap + strGap + bhGap <= 4 ? '✅ Great' : '⚠️ Fair'}
          </div>
        </div>
      </div>
    </div>
  `;
}
