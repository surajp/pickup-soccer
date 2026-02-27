// ── Team Balancer ──────────────────────────────────────────────
// Serpentine Draft + Swap Refinement Algorithm
//
// Goal: Split N players into 2 teams that are balanced across
// overall strength, defensive strength, striking strength, and ball holding.

/**
 * Compute a composite score for a player.
 * @param {object} skills - { defense: number, striker: number, ballHolding: number }
 * @param {number} wDef - weight for defense (default 1/3)
 * @param {number} wStr - weight for striker (default 1/3)
 * @param {number} wBh  - weight for ball holding (default 1/3)
 * @returns {number} composite score
 */
export function compositeScore(skills, wDef = 1/3, wStr = 1/3, wBh = 1/3) {
  return wDef * skills.defense + wStr * skills.striker + wBh * (skills.ballHolding || 0);
}

/**
 * Compute the balance cost between two teams.
 * Lower is better. 0 = perfectly balanced.
 * @param {object[]} teamA - array of player objects
 * @param {object[]} teamB - array of player objects
 * @returns {{ cost: number, defGap: number, strGap: number, bhGap: number, overallGap: number }}
 */
export function balanceCost(teamA, teamB) {
  const sumDef = t => t.reduce((s, p) => s + p.skills.defense, 0);
  const sumStr = t => t.reduce((s, p) => s + p.skills.striker, 0);
  const sumBh  = t => t.reduce((s, p) => s + (p.skills.ballHolding || 0), 0);
  const sumAll = t => t.reduce((s, p) => s + compositeScore(p.skills), 0);

  const defGap = Math.abs(sumDef(teamA) - sumDef(teamB));
  const strGap = Math.abs(sumStr(teamA) - sumStr(teamB));
  const bhGap  = Math.abs(sumBh(teamA)  - sumBh(teamB));
  const overallGap = Math.abs(sumAll(teamA) - sumAll(teamB));

  return {
    cost: defGap + strGap + bhGap + overallGap,
    defGap,
    strGap,
    bhGap,
    overallGap,
  };
}

/**
 * Balance players into two teams.
 * @param {object[]} players - array of { id, name, skills: { defense, striker, ballHolding } }
 * @returns {{ teamA: object[], teamB: object[], stats: object }}
 */
export function balanceTeams(players) {
  if (!players || players.length < 2) {
    throw new Error('Need at least 2 players to balance teams');
  }

  // Step 1: Sort by composite score (descending)
  const sorted = [...players].sort(
    (a, b) => compositeScore(b.skills) - compositeScore(a.skills)
  );

  // Step 2: Serpentine draft
  const teamA = [];
  const teamB = [];
  let toA = true;
  let direction = 1; // 1 = forward (A first), -1 = reverse (B first)

  for (let i = 0; i < sorted.length; i++) {
    if (direction === 1) {
      (toA ? teamA : teamB).push(sorted[i]);
    } else {
      (toA ? teamB : teamA).push(sorted[i]);
    }
    toA = !toA;
    // At each pair boundary, flip direction (serpentine)
    if (i % 2 === 1) direction *= -1;
  }

  // Step 3: Swap refinement
  let improved = true;
  let maxIterations = 100; // safety valve
  let currentCost = balanceCost(teamA, teamB).cost;

  while (improved && maxIterations-- > 0) {
    improved = false;
    for (let i = 0; i < teamA.length; i++) {
      for (let j = 0; j < teamB.length; j++) {
        // Try swapping player i from A with player j from B
        const tempA = [...teamA];
        const tempB = [...teamB];
        [tempA[i], tempB[j]] = [tempB[j], tempA[i]];

        const newCost = balanceCost(tempA, tempB).cost;
        if (newCost < currentCost) {
          // Accept the swap
          [teamA[i], teamB[j]] = [teamB[j], teamA[i]];
          currentCost = newCost;
          improved = true;
        }
      }
    }
  }

  // Compute final stats
  const sumDef = t => t.reduce((s, p) => s + p.skills.defense, 0);
  const sumStr = t => t.reduce((s, p) => s + p.skills.striker, 0);
  const sumBh  = t => t.reduce((s, p) => s + (p.skills.ballHolding || 0), 0);
  const sumAll = t => t.reduce((s, p) => s + compositeScore(p.skills), 0);

  const stats = {
    teamA: {
      defense: sumDef(teamA),
      striker: sumStr(teamA),
      ballHolding: sumBh(teamA),
      overall: sumAll(teamA),
      count: teamA.length,
    },
    teamB: {
      defense: sumDef(teamB),
      striker: sumStr(teamB),
      ballHolding: sumBh(teamB),
      overall: sumAll(teamB),
      count: teamB.length,
    },
    gaps: balanceCost(teamA, teamB),
  };

  return { teamA, teamB, stats };
}
