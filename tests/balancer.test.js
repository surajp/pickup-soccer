// ── Balancer Algorithm Unit Tests ──────────────────────────────
// Run with: node tests/balancer.test.js

import { balanceTeams, compositeScore, balanceCost } from '../src/balancer.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ ${message}`);
    passed++;
  } else {
    console.error(`  ❌ ${message}`);
    failed++;
  }
}

function test(name, fn) {
  console.log(`\n🧪 ${name}`);
  fn();
}

// ── Helper: create players with given skills ──
function makePlayers(skillTriples) {
  return skillTriples.map(([def, str, bh], i) => ({
    id: `p${i}`,
    name: `Player ${i + 1}`,
    skills: { defense: def, striker: str, ballHolding: bh },
  }));
}

// ────────────────────────────────────────────────────────────────

test('compositeScore: default weights (1/3 each)', () => {
  const score = compositeScore({ defense: 6, striker: 6, ballHolding: 6 });
  assert(Math.abs(score - 6) < 0.01, '6/6/6 = 6.0');
  const score2 = compositeScore({ defense: 9, striker: 3, ballHolding: 6 });
  assert(Math.abs(score2 - 6) < 0.01, '9/3/6 = 6.0');
  assert(Math.abs(compositeScore({ defense: 10, striker: 10, ballHolding: 10 }) - 10) < 0.01, '10/10/10 = 10');
});

test('Test 1: 10 players — teams should be near-equal across all 3 skills', () => {
  const players = makePlayers([
    [8, 6, 7], [5, 9, 6], [7, 7, 8], [9, 4, 5], [3, 8, 9],
    [6, 6, 6], [8, 5, 4], [4, 9, 7], [7, 3, 5], [5, 7, 8],
  ]);

  const result = balanceTeams(players);

  assert(result.teamA.length === 5, 'Team A has 5 players');
  assert(result.teamB.length === 5, 'Team B has 5 players');
  assert(result.stats.gaps.defGap <= 3, `Defense gap ≤ 3 (got ${result.stats.gaps.defGap})`);
  assert(result.stats.gaps.strGap <= 3, `Striker gap ≤ 3 (got ${result.stats.gaps.strGap})`);
  assert(result.stats.gaps.bhGap <= 3, `Ball holding gap ≤ 3 (got ${result.stats.gaps.bhGap})`);
  assert(result.stats.gaps.overallGap <= 2, `Overall gap ≤ 2 (got ${result.stats.gaps.overallGap})`);

  // Ensure all players are assigned
  const allIds = [...result.teamA, ...result.teamB].map(p => p.id).sort();
  const originalIds = players.map(p => p.id).sort();
  assert(JSON.stringify(allIds) === JSON.stringify(originalIds), 'All players assigned to a team');
});

test('Test 2: Odd number of players (7)', () => {
  const players = makePlayers([
    [8, 8, 8], [6, 6, 6], [7, 5, 4], [5, 7, 8], [3, 9, 6], [9, 3, 5], [5, 5, 5],
  ]);

  const result = balanceTeams(players);

  assert(result.teamA.length + result.teamB.length === 7, 'All 7 players assigned');
  assert(
    Math.abs(result.teamA.length - result.teamB.length) <= 1,
    'Team sizes differ by at most 1'
  );
});

test('Test 3: All identical players', () => {
  const players = makePlayers([
    [5, 5, 5], [5, 5, 5], [5, 5, 5], [5, 5, 5], [5, 5, 5], [5, 5, 5],
  ]);

  const result = balanceTeams(players);

  assert(result.teamA.length === 3, 'Team A has 3 players');
  assert(result.teamB.length === 3, 'Team B has 3 players');
  assert(result.stats.gaps.cost === 0, `Perfect balance (cost = ${result.stats.gaps.cost})`);
});

test('Test 4: 2 players — one per team', () => {
  const players = makePlayers([[10, 1, 5], [1, 10, 5]]);

  const result = balanceTeams(players);

  assert(result.teamA.length === 1, 'Team A has 1 player');
  assert(result.teamB.length === 1, 'Team B has 1 player');
});

test('Test 5: Extreme skill gap — one star player', () => {
  const players = makePlayers([
    [10, 10, 10], [1, 1, 1], [1, 1, 1], [1, 1, 1], [2, 2, 2], [2, 2, 2],
  ]);

  const result = balanceTeams(players);

  assert(result.teamA.length === 3, 'Team A has 3 players');
  assert(result.teamB.length === 3, 'Team B has 3 players');
  assert(result.stats.gaps.cost < 35, `Cost is reasonable (got ${result.stats.gaps.cost})`);
});

test('Test 6: Error on < 2 players', () => {
  let threw = false;
  try {
    balanceTeams([{ id: 'p1', name: 'Solo', skills: { defense: 5, striker: 5, ballHolding: 5 } }]);
  } catch (e) {
    threw = true;
  }
  assert(threw, 'Throws error for single player');

  threw = false;
  try {
    balanceTeams([]);
  } catch (e) {
    threw = true;
  }
  assert(threw, 'Throws error for empty array');
});

test('Test 7: Large group (20 players) balance quality', () => {
  const players = makePlayers([
    [9, 3, 6], [3, 9, 4], [8, 7, 5], [7, 8, 7], [6, 5, 8],
    [5, 6, 6], [4, 4, 4], [7, 7, 7], [8, 2, 5], [2, 8, 9],
    [6, 6, 6], [5, 5, 5], [9, 9, 9], [1, 1, 1], [3, 7, 8],
    [7, 3, 4], [4, 8, 6], [8, 4, 7], [6, 6, 6], [5, 5, 5],
  ]);

  const result = balanceTeams(players);

  assert(result.teamA.length === 10, 'Team A has 10 players');
  assert(result.teamB.length === 10, 'Team B has 10 players');
  assert(result.stats.gaps.defGap <= 3, `Defense gap ≤ 3 (got ${result.stats.gaps.defGap})`);
  assert(result.stats.gaps.strGap <= 3, `Striker gap ≤ 3 (got ${result.stats.gaps.strGap})`);
  assert(result.stats.gaps.bhGap <= 3, `Ball holding gap ≤ 3 (got ${result.stats.gaps.bhGap})`);
});

test('Test 8: Ball holding balancing specifically', () => {
  // Create players where defense and striker are equal, but ball holding varies
  const players = makePlayers([
    [5, 5, 10], [5, 5, 1], [5, 5, 9], [5, 5, 2], [5, 5, 8], [5, 5, 3],
  ]);

  const result = balanceTeams(players);

  assert(result.teamA.length === 3, 'Team A has 3 players');
  assert(result.teamB.length === 3, 'Team B has 3 players');
  assert(result.stats.gaps.bhGap <= 3, `Ball holding gap ≤ 3 (got ${result.stats.gaps.bhGap})`);
  assert(result.stats.gaps.defGap === 0, `Defense gap = 0 (got ${result.stats.gaps.defGap})`);
  assert(result.stats.gaps.strGap === 0, `Striker gap = 0 (got ${result.stats.gaps.strGap})`);
});

// ── Summary ──
console.log(`\n${'─'.repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed > 0) {
  console.log('❌ Some tests FAILED');
  process.exit(1);
} else {
  console.log('✅ All tests PASSED');
}
