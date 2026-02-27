# Pickup Soccer — Agent Context

## What This App Does

A web app for organizing pickup soccer games. Players register, browse/join games, and admins create games, set skill ratings, and auto-balance teams.

## Tech Stack

- **Vite + vanilla JS** (no framework)
- **localStorage** for persistence (structured for future backend swap)
- **CSS** custom properties, dark theme, glassmorphism

## Architecture

```
src/
├── main.js          # Entry point, toast system, route wiring
├── router.js        # Hash-based SPA router (#/games, #/game/:id, etc.)
├── store.js         # localStorage CRUD for Players & Games + demo seeding
├── balancer.js      # Team balancing algorithm (serpentine draft + swap refinement)
├── utils.js         # UUID, date formatting, avatar helpers, DOM selectors
├── styles/
│   ├── index.css    # Design system (tokens, layout, nav, animations)
│   └── components.css # Cards, buttons, badges, forms, tables, modals, toasts
└── views/
    ├── home.js      # Dashboard with stats + upcoming games
    ├── games.js     # Game list with filter tabs
    ├── game-detail.js # Roster management + team balancing display
    ├── players.js   # Player CRUD table + skill sliders + edit modal
    └── admin.js     # Create game form + quick actions + game management table

tests/
└── balancer.test.js # 32 unit tests for the balancing algorithm
```

## Data Model

```
Player { id, name, email, skills: { defense, striker, ballHolding }, createdAt }
Game { id, title, location, date, time, maxPlayers, registeredPlayers[], teams: { teamA[], teamB[] } | null, status, createdAt }
```

- `status` is one of: `open`, `full`, `balanced`, `completed`
- `skills` values are integers 1–10
- `teams` is `null` until balanced, then contains player ID arrays

## Balancing Algorithm (`src/balancer.js`)

1. **Composite score** = `(defense + striker + ballHolding) / 3` (equal weights)
2. **Serpentine draft** — sort by composite desc, alternate A/B assignment with direction flipping
3. **Swap refinement** — iteratively swap players between teams if it reduces the cost function:
   `cost = |defGapA−B| + |strGapA−B| + |bhGapA−B| + |overallGapA−B|`

The algorithm is a pure function: `balanceTeams(players[]) → { teamA, teamB, stats }`.

## Key Patterns

- **Views** are render functions that take `(container, context)` and set `innerHTML` + attach event listeners
- **Navigation** uses `router.navigate('/path')` or `<a href="#/path">`
- The `showToast(message, type)` function is exported from `main.js` for notifications
- **Demo data** seeds automatically on first load (12 players, 2 games); reset via Admin → "Reset Demo Data"
- Old localStorage data without `ballHolding` is handled gracefully with `|| 0` fallbacks

## Running

```bash
npm run dev        # Dev server at localhost:5173
node tests/balancer.test.js  # Run balancer unit tests (32 tests)
```

## Future Work

- **Backend API** — replace `store.js` localStorage with REST/Supabase calls
- **Authentication** — Google OAuth; separate admin vs player roles
- **Player self-registration** — public join flow without admin
- **Recurring games** — weekly/biweekly scheduling
- **Game history & stats** — track past results, player win rates
- **Peer skill rating** — players rate each other after games
- **Push notifications** — reminders before game time
