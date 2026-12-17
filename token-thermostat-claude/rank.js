export function rank(rows, target, metric = 'score') {
  const qualified = [];
  const below = [];
  const missing = [];
  const validMetric = metric === 'score' || metric === 'bl';
  const validTarget = Number.isFinite(target) && target >= 0;

  for (const row of rows) {
    const points = validMetric ? row[metric] : undefined;
    if (!validTarget || !Number.isFinite(points) || points < 0 ||
        !Number.isFinite(row.cost) || row.cost <= 0) {
      missing.push(row);
    } else if (points < target) {
      below.push(row);
    } else {
      qualified.push({ ...row, points });
    }
  }

  // Equal costs retain input order, regardless of how far each score clears the target.
  qualified.sort((a, b) => a.cost - b.cost);
  const lowestCost = qualified[0]?.cost;
  const ranked = qualified.map((row, index) => ({
    ...row,
    premium: row.cost - lowestCost,
    inefficient: row.cost > lowestCost,
    rank: index + 1,
  }));

  return {
    qualified: ranked,
    below,
    missing,
    best: ranked[0] ?? null,
    runnerUp: ranked[1] ?? null,
  };
}

// Begin with the recommendation, then keep only settings that improve on
// every lower-priced rung. At the same upgrade price, take the highest score.
export function capabilityLadder({ qualified }) {
  const [first, ...alternatives] = qualified;
  if (!first) return [];
  const ladder = [first];
  alternatives.sort((a, b) => a.cost - b.cost || b.points - a.points);
  for (const row of alternatives) {
    if (row.points > ladder.at(-1).points) ladder.push(row);
  }
  return ladder;
}
