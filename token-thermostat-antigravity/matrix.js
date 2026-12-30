import { modelCatalog } from './data.js';

export function matrixEffortsForScope(scope = 'pro') {
  const base = [
    ['low', 'Low'],
    ['medium', 'Medium'],
    ['high', 'High'],
    ['xhigh', 'Extra (xhigh)'],
  ];
  return scope === 'api' ? [['minimal', 'Minimal (API)'], ...base] : base;
}

const validResource = value => Number.isFinite(value) && value > 0;

export function buildMatrix(rows, metric, target, bestId, measured = new Map(), mode = 'cost', scope = 'pro') {
  const modelIds = [...new Set(rows.map(row => row.modelId))];
  const models = modelIds.map(id => ({
    id,
    name: modelCatalog[id]?.name || id,
    shortName: modelCatalog[id]?.shortName || id,
    color: modelCatalog[id]?.color || '#749bff',
    outputRate: modelCatalog[id]?.rates?.output ?? null,
  }));
  const resource = row => mode === 'tokens' ? measured.get(row.id) : row.cost;
  const available = rows.filter(row => Number.isFinite(row[metric]) && row[metric] >= 0 && validResource(row.cost));
  const values = available.map(resource).filter(validResource);
  const min = values.length ? Math.min(...values) : 1;
  const max = values.length ? Math.max(...values) : 1;

  const cells = matrixEffortsForScope(scope).map(([effort, label]) => ({
    effort,
    label,
    cells: models.map(model => {
      const row = rows.find(candidate => candidate.modelId === model.id && candidate.effort === effort);
      if (!row || !available.includes(row)) return { modelId: model.id, name: model.name, effort, missing: true };
      const value = resource(row);
      const color = !validResource(value) ? null : min === max ? 0 :
        Math.max(0, Math.min(4, Math.floor(5 * Math.log(value / min) / Math.log(max / min))));
      const alternative = mode === 'cost'
        ? available
            .filter(other => other.id !== row.id && other[metric] >= row[metric] && other.cost < row.cost)
            .sort((a, b) => a.cost - b.cost || b[metric] - a[metric])[0]
        : null;
      return {
        ...row,
        points: row[metric],
        value: validResource(value) ? value : null,
        color,
        below: target !== null && row[metric] < target,
        recommended: target !== null && row.id === bestId,
        alternative: alternative || null,
      };
    }),
  }));

  return { models, cells };
}
