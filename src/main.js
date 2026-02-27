// ── Main Application Entry Point ──────────────────────────────
import './styles/index.css';
import './styles/components.css';
import { store } from './store.js';
import { router } from './router.js';
import { renderHome } from './views/home.js';
import { renderGames } from './views/games.js';
import { renderGameDetail } from './views/game-detail.js';
import { renderPlayers } from './views/players.js';
import { renderAdmin } from './views/admin.js';

// ── Toast Notification System ──
let toastTimeout = null;
export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ── Custom Confirm Dialog ──
export function showConfirm(message, { confirmText = 'Confirm', cancelText = 'Cancel', danger = false } = {}) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal" style="max-width: 400px;">
        <p style="font-size: 1rem; line-height: 1.6; color: var(--text-primary); margin-bottom: 1.5rem;">${message}</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="confirm-cancel">${cancelText}</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok">${confirmText}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const cleanup = (result) => {
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.2s ease';
      setTimeout(() => overlay.remove(), 200);
      resolve(result);
    };

    overlay.querySelector('#confirm-ok').addEventListener('click', () => cleanup(true));
    overlay.querySelector('#confirm-cancel').addEventListener('click', () => cleanup(false));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cleanup(false);
    });
  });
}

// ── Initialize ──
function init() {
  store.init();

  const app = document.getElementById('app');
  app.innerHTML = `
    <nav class="navbar">
      <a href="#/" class="navbar-brand">
        <span class="icon">⚽</span>
        <span>Pickup Soccer</span>
      </a>
      <ul class="navbar-links">
        <li><a href="#/" data-route="/"><span class="label">Home</span></a></li>
        <li><a href="#/games" data-route="/games"><span class="label">🏟️ Games</span></a></li>
        <li><a href="#/players" data-route="/players"><span class="label">👥 Players</span></a></li>
        <li><a href="#/admin" data-route="/admin"><span class="label">⚙️ Admin</span></a></li>
      </ul>
    </nav>
    <main class="main-content" id="page-content"></main>
  `;

  const content = document.getElementById('page-content');

  // Update active nav link
  function updateNav() {
    const hash = window.location.hash.slice(1) || '/';
    document.querySelectorAll('.navbar-links a').forEach(link => {
      const route = link.dataset.route;
      const isActive = hash === route || (route !== '/' && hash.startsWith(route));
      link.classList.toggle('active', isActive);
    });
  }

  // Setup routes
  router
    .on('/', () => {
      updateNav();
      renderHome(content);
    })
    .on('/games', () => {
      updateNav();
      renderGames(content);
    })
    .on('/game/:id', (ctx) => {
      updateNav();
      renderGameDetail(content, ctx);
    })
    .on('/players', () => {
      updateNav();
      renderPlayers(content);
    })
    .on('/admin', () => {
      updateNav();
      renderAdmin(content);
    })
    .onNotFound(() => {
      updateNav();
      content.innerHTML = `
        <div class="empty-state animate-in">
          <div class="icon">🔍</div>
          <h3>Page not found</h3>
          <p>The page you're looking for doesn't exist.</p>
          <a href="#/" class="btn btn-primary">Go Home</a>
        </div>
      `;
    })
    .start();
}

// Boot the app
document.addEventListener('DOMContentLoaded', init);
