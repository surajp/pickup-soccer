// ── Players Management View ───────────────────────────────────
import { store } from '../store.js';
import { avatarColor, initials } from '../utils.js';
import { showToast, showConfirm } from '../main.js';

export function renderPlayers(container) {
  const players = store.getPlayers()
    .sort((a, b) => a.name.localeCompare(b.name));

  container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <h1><span class="gradient-text">👥 Players</span></h1>
        <p>Manage players and their skill ratings</p>
      </div>

      <!-- Add Player Form -->
      <div class="card" style="margin-bottom: 2rem;">
        <h3 style="margin-bottom: 1rem;">➕ Register New Player</h3>
        <form id="add-player-form">
          <div class="form-row">
            <div class="form-group">
              <label for="player-name">Full Name</label>
              <input type="text" id="player-name" class="form-control" placeholder="e.g. Alex Rivera" required>
            </div>
            <div class="form-group">
              <label for="player-email">Email</label>
              <input type="email" id="player-email" class="form-control" placeholder="alex@example.com" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Defense Skill</label>
              <div class="skill-slider">
                <input type="range" id="player-defense" min="1" max="10" value="5">
                <span class="skill-value" id="defense-val">5</span>
              </div>
            </div>
            <div class="form-group">
              <label>Striker Skill</label>
              <div class="skill-slider">
                <input type="range" id="player-striker" min="1" max="10" value="5">
                <span class="skill-value" id="striker-val">5</span>
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Ball Holding Skill</label>
              <div class="skill-slider">
                <input type="range" id="player-ballholding" min="1" max="10" value="5">
                <span class="skill-value" id="ballholding-val">5</span>
              </div>
            </div>
            <div></div>
          </div>
          <button type="submit" class="btn btn-primary">Register Player</button>
        </form>
      </div>

      <!-- Players Table -->
      <div class="section-header">
        <h2>All Players (${players.length})</h2>
      </div>

      ${players.length > 0 ? `
        <div style="overflow-x: auto;">
          <table class="player-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Defense</th>
                <th>Striker</th>
                <th>Ball Hold</th>
                <th>Overall</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${players.map(player => {
                const overall = ((player.skills.defense + player.skills.striker + (player.skills.ballHolding || 0)) / 3).toFixed(1);
                return `
                  <tr>
                    <td>
                      <div class="player-info">
                        <div class="avatar" style="background: ${avatarColor(player.name)}">
                          ${initials(player.name)}
                        </div>
                        <div>
                          <div class="player-name">${player.name}</div>
                          <div class="player-email">${player.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="skill-bar">
                        <span class="skill-num">${player.skills.defense}</span>
                        <div class="skill-bar-track">
                          <div class="skill-bar-fill defense" style="width: ${player.skills.defense * 10}%"></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="skill-bar">
                        <span class="skill-num">${player.skills.striker}</span>
                        <div class="skill-bar-track">
                          <div class="skill-bar-fill striker" style="width: ${player.skills.striker * 10}%"></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="skill-bar">
                        <span class="skill-num">${player.skills.ballHolding || 0}</span>
                        <div class="skill-bar-track">
                          <div class="skill-bar-fill striker" style="width: ${(player.skills.ballHolding || 0) * 10}%; background: var(--gradient-amber);"></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style="font-weight: 700; color: var(--accent);">${overall}</span>
                    </td>
                    <td>
                      <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-secondary btn-sm edit-player-btn" data-player-id="${player.id}">✏️ Edit</button>
                        <button class="btn btn-danger btn-sm delete-player-btn" data-player-id="${player.id}">🗑️</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty-state">
          <div class="icon">👥</div>
          <h3>No players registered</h3>
          <p>Use the form above to add your first player.</p>
        </div>
      `}
    </div>

    <!-- Edit Modal (hidden) -->
    <div id="edit-modal" style="display: none;"></div>
  `;

  // ── Skill slider live updates ──
  const defSlider = container.querySelector('#player-defense');
  const strSlider = container.querySelector('#player-striker');
  const bhSlider = container.querySelector('#player-ballholding');
  if (defSlider) {
    defSlider.addEventListener('input', () => {
      container.querySelector('#defense-val').textContent = defSlider.value;
    });
  }
  if (strSlider) {
    strSlider.addEventListener('input', () => {
      container.querySelector('#striker-val').textContent = strSlider.value;
    });
  }
  if (bhSlider) {
    bhSlider.addEventListener('input', () => {
      container.querySelector('#ballholding-val').textContent = bhSlider.value;
    });
  }

  // ── Add player form ──
  const form = container.querySelector('#add-player-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#player-name').value.trim();
    const email = container.querySelector('#player-email').value.trim();
    const defense = parseInt(defSlider.value);
    const striker = parseInt(strSlider.value);
    const ballHolding = parseInt(bhSlider.value);

    if (!name || !email) return;
    store.addPlayer(name, email, defense, striker, ballHolding);
    showToast(`${name} registered! 🎉`, 'success');
    renderPlayers(container);
  });

  // ── Delete player ──
  container.querySelectorAll('.delete-player-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const player = store.getPlayer(btn.dataset.playerId);
      if (!player) return;
      const confirmed = await showConfirm(
        `Remove <strong>${player.name}</strong>? This cannot be undone.`,
        { confirmText: 'Delete', danger: true }
      );
      if (confirmed) {
        store.deletePlayer(btn.dataset.playerId);
        showToast(`${player.name} removed`, 'info');
        renderPlayers(container);
      }
    });
  });

  // ── Edit player ──
  container.querySelectorAll('.edit-player-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const player = store.getPlayer(btn.dataset.playerId);
      if (!player) return;
      showEditModal(container, player);
    });
  });
}

function showEditModal(container, player) {
  const modalRoot = container.querySelector('#edit-modal');
  modalRoot.style.display = 'block';
  modalRoot.innerHTML = `
    <div class="modal-overlay" id="modal-overlay">
      <div class="modal">
        <h2>Edit ${player.name}</h2>
        <div class="form-group">
          <label>Name</label>
          <input type="text" id="edit-name" class="form-control" value="${player.name}">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="edit-email" class="form-control" value="${player.email}">
        </div>
        <div class="form-group">
          <label>Defense Skill</label>
          <div class="skill-slider">
            <input type="range" id="edit-defense" min="1" max="10" value="${player.skills.defense}">
            <span class="skill-value" id="edit-defense-val">${player.skills.defense}</span>
          </div>
        </div>
        <div class="form-group">
          <label>Striker Skill</label>
          <div class="skill-slider">
            <input type="range" id="edit-striker" min="1" max="10" value="${player.skills.striker}">
            <span class="skill-value" id="edit-striker-val">${player.skills.striker}</span>
          </div>
        </div>
        <div class="form-group">
          <label>Ball Holding Skill</label>
          <div class="skill-slider">
            <input type="range" id="edit-ballholding" min="1" max="10" value="${player.skills.ballHolding || 5}">
            <span class="skill-value" id="edit-ballholding-val">${player.skills.ballHolding || 5}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="modal-cancel">Cancel</button>
          <button class="btn btn-primary" id="modal-save">Save Changes</button>
        </div>
      </div>
    </div>
  `;

  // Live slider updates
  modalRoot.querySelector('#edit-defense').addEventListener('input', (e) => {
    modalRoot.querySelector('#edit-defense-val').textContent = e.target.value;
  });
  modalRoot.querySelector('#edit-striker').addEventListener('input', (e) => {
    modalRoot.querySelector('#edit-striker-val').textContent = e.target.value;
  });
  modalRoot.querySelector('#edit-ballholding').addEventListener('input', (e) => {
    modalRoot.querySelector('#edit-ballholding-val').textContent = e.target.value;
  });

  // Cancel
  modalRoot.querySelector('#modal-cancel').addEventListener('click', () => {
    modalRoot.style.display = 'none';
  });
  modalRoot.querySelector('#modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) modalRoot.style.display = 'none';
  });

  // Save
  modalRoot.querySelector('#modal-save').addEventListener('click', () => {
    store.updatePlayer(player.id, {
      name: modalRoot.querySelector('#edit-name').value.trim(),
      email: modalRoot.querySelector('#edit-email').value.trim(),
      skills: {
        defense: parseInt(modalRoot.querySelector('#edit-defense').value),
        striker: parseInt(modalRoot.querySelector('#edit-striker').value),
        ballHolding: parseInt(modalRoot.querySelector('#edit-ballholding').value),
      },
    });
    modalRoot.style.display = 'none';
    showToast('Player updated! ✅', 'success');
    renderPlayers(container);
  });
}
