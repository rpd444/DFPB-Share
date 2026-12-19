// Model-by-effort matrix; benchmark cost and manually measured output tokens stay separate.
export const matrixEfforts = Object.freeze([
  ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['xhigh', 'Extra high'], ['max', 'Max'],
]);

const validResource = value => Number.isFinite(value) && value > 0;
export function buildMatrix(rows, metric, target, bestId, measured = new Map(), mode = 'cost') {
  const models = [...new Set(rows.map(row => row.name))];
  const resource = row => mode === 'tokens' ? measured.get(row.id) : row.cost;
  const available = rows.filter(row => Number.isFinite(row[metric]) && row[metric] >= 0 && validResource(row.cost));
  const values = available.map(resource).filter(validResource);
  const min = Math.min(...values), max = Math.max(...values);
  const cells = matrixEfforts.map(([effort, label]) => ({
    effort, label, cells: models.map(name => {
      const row = rows.find(candidate => candidate.name === name && candidate.effort === effort);
      if (!row || !available.includes(row)) return { name, effort, missing: true };
      const value = resource(row);
      const color = !validResource(value) ? null : min === max ? 0 :
        Math.max(0, Math.min(4, Math.floor(5 * Math.log(value / min) / Math.log(max / min))));
      // Do not suggest a token-based switch from incomplete manual measurements.
      const alternative = mode === 'cost' ? available.filter(other =>
        other[metric] >= row[metric] && other.cost < row.cost
      ).sort((a, b) => a.cost - b.cost || b[metric] - a[metric])[0] : null;
      return { ...row, points: row[metric], value: validResource(value) ? value : null, color,
        below: target !== null && row[metric] < target,
        recommended: target !== null && row.id === bestId,
        alternative: alternative || null };
    }),
  }));
  return { models, cells };
}
