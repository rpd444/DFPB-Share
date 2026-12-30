import { benchmarkMeasures } from './data.js';

export function filterByScope(rows, scope = 'pro') {
  if (scope === 'api') return rows;
  if (scope === 'starter') return rows.filter(row => row.planTier === 'all');
  return rows.filter(row => row.planTier === 'all' || row.planTier === 'pro');
}

export function rank(rows, target, metric = 'score') {
  const qualified = [];
  const below = [];
  const missing = [];
  const validMetric = Object.hasOwn(benchmarkMeasures, metric);
  const validTarget = Number.isFinite(target) && target >= 0;

  for (const row of rows) {
    const points = validMetric ? row[metric] : undefined;
    if (!validTarget || !Number.isFinite(points) || points < 0 ||
        !Number.isFinite(row.cost) || row.cost <= 0) {
      missing.push(row);
    } else if (points < target) {
      below.push({ ...row, points });
    } else {
      qualified.push({ ...row, points });
    }
  }

  qualified.sort((a, b) => a.cost - b.cost || b.points - a.points || a.minutes - b.minutes);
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

// Begin with the lowest-cost qualifying setting, then step up only when spending
// more actually buys a higher capability score on the active benchmark.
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

// Identify Pareto-dominated settings: another setting in the active scope scores
// at least as high, costs strictly less (or equal cost with strictly higher score).
export function discouragedSettings(rows, metric = 'score') {
  const valid = rows.filter(r => Number.isFinite(r[metric]) && r[metric] >= 0 && Number.isFinite(r.cost) && r.cost > 0);
  const dominated = [];
  for (const row of valid) {
    const better = valid
      .filter(other => other.id !== row.id && other[metric] >= row[metric] &&
        (other.cost < row.cost || (other.cost === row.cost && other[metric] > row[metric])))
      .sort((a, b) => a.cost - b.cost || b[metric] - a[metric])[0];
    if (better) {
      const savedPct = Math.round((1 - better.cost / row.cost) * 100);
      const gain = +(better[metric] - row[metric]).toFixed(1);
      dominated.push({ row, better, savedPct, gain });
    }
  }
  return dominated.sort((a, b) => b.savedPct - a.savedPct || b.row.cost - a.row.cost);
}

// Evaluate Antigravity Orchestrator pairing vs. single-model execution.
export function orchestratorAdvice(target, best, scopeRows, metric = 'score', scope = 'pro') {
  const find = id => scopeRows.find(r => r.id === id);
  const heliumHigh = find('gemini-helium@high') || find('gemini-4-hydrogen@high');
  const neonHigh = find('gemini-4-neon@high');
  const neonXhigh = find('gemini-4-neon@xhigh');

  if (scope === 'starter') {
    return {
      mode: 'starter',
      badge: 'Single-agent · All-plan quota',
      headline: best ? `${best.name} (${best.effort === 'xhigh' ? 'Extra' : best.effort[0].toUpperCase() + best.effort.slice(1)})` : 'Gemini Helium (High)',
      summary: 'Orchestrator requires Paid Google AI Pro, Ultra, Gemini Team, Workspace PAYG, or Gemini Enterprise. On Free/Plus/Starter Quota, delegate parallel search and boilerplate subtasks to Helium Low subagents to stretch weekly quota.',
      cli: best ? `agy --model ${best.cliFlag}` : 'agy --model gemini-helium-high',
    };
  }

  if (target !== null && target <= 40 && best && best.modelId === 'gemini-helium') {
    return {
      mode: 'direct',
      badge: 'Direct execution · Skip hand-off',
      headline: `Run ${best.shortName} · ${best.effort === 'xhigh' ? 'Extra' : best.effort[0].toUpperCase() + best.effort.slice(1)} directly`,
      summary: `At ${target} pts, ${best.name} clears the bar on its own ($${best.cost.toFixed(2)} / task, ${best.minutes} min). No separate frontier planning turn is needed.`,
      cli: `agy --model ${best.cliFlag}`,
    };
  }

  const planner = (!best || (neonXhigh && target !== null && target > (neonHigh?.[metric] ?? 57)))
    ? (neonXhigh || neonHigh)
    : (neonHigh || best);
  const executor = heliumHigh;

  if (planner && executor) {
    // Approximate blended cost when ~25% of turns are planner & ~75% are executor implementation steps
    const blended = +(0.25 * planner.cost + 0.75 * executor.cost).toFixed(2);
    const soloCost = planner.cost;
    const savePct = soloCost > blended ? Math.round((1 - blended / soloCost) * 100) : 0;
    return {
      mode: 'orchestrator',
      badge: savePct > 0 ? `Orchestrator · ~${savePct}% lower token spend` : 'Orchestrator · Recommended pairing',
      headline: `Planner: ${planner.shortName} ${planner.effort === 'xhigh' ? 'Extra' : 'High'} → Executor: ${executor.shortName} High`,
      summary: `Plans & verifies at ${planner[metric]} ${benchmarkMeasures[metric].short} while handing searches, edits, builds, and tests to ${executor.name} (${executor.tps} tok/s, $${executor.cost.toFixed(2)} / task). Estimated ~${savePct}% lower quota/token burn (~$${blended}/task blended vs. $${soloCost.toFixed(2)} solo planner).`,
      cli: 'agy --model gemini-pro-orchestrator',
    };
  }

  return {
    mode: 'direct',
    badge: 'Single model',
    headline: best ? `${best.name}` : 'Select a target',
    summary: 'Choose a capability target to compare direct model execution against Antigravity Orchestrator.',
    cli: 'agy --model gemini-4-neon-high',
  };
}
