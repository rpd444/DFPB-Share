// Shared capability-spectrum renderer. Provider adapters own scoring, data, and selection.
// It intentionally exposes no network, task-estimation, or ranking behavior.
(function (root) {
  'use strict';
  const efforts = ['low', 'medium', 'high', 'xhigh', 'max'];
  const labels = { low: 'L', medium: 'M', high: 'H', xhigh: 'XH', max: 'Max' };
  const names = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' };
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const validScore = score => Number.isFinite(score) && score >= 0;
  const ratio = (value, max) => Math.min(100, Math.max(0, value / max * 100));
  function render(container, { groups, target, max = 100, bestId, selectedIds = [], units = 'points' }) {
    const selected = new Set(selectedIds);
    const hasTarget = validScore(target);
    const ceiling = Math.max(1, max, hasTarget ? target : 0, ...groups.flatMap(group => group.rows.filter(row => validScore(row.score)).map(row => row.score)));
    const count = groups.length;
    container.style.setProperty('--target-top', (hasTarget ? 100 - ratio(target, ceiling) : 100) + '%');
    container.style.setProperty('--bank-count', String(count));
    container.innerHTML = groups.map((group, index) => {
      const bars = efforts.map(effort => {
        const row = group.rows.find(item => item.effort === effort);
        const available = validScore(row?.score);
        const id = row?.id ?? '';
        const recommended = available && hasTarget && id === bestId;
        const status = !available ? 'Unavailable' : !hasTarget ? 'No target' : row.score < target ? 'Below target' : 'Meets target';
        const title = `${group.name} · ${names[effort]}, ${available ? row.score + ' ' + units + ', ' : ''}${status}${recommended ? ', recommended' : ''}`;
        return `<button type="button" class="meterBar" data-meter="${escape(id)}" data-qualification="${!available ? 'missing' : !hasTarget ? 'none' : row.score < target ? 'below' : 'meets'}" aria-pressed="${selected.has(id)}" data-recommended="${recommended}" aria-label="${escape(title)}" title="${escape(title)}"${!available || row?.selectable === false ? ' disabled' : ''}><span class="meterColumn" aria-hidden="true" style="--score:${available ? ratio(row.score, ceiling) : 0}%"><i></i></span><small>${labels[effort]}</small></button>`;
      }).join('');
      return `<section class="meterBank" style="--bank:var(--m${index})"><h3>${escape(group.name)}</h3><div class="meterPlot">${hasTarget ? `<div class="meterReference" aria-hidden="true"><span>${escape(target)}</span></div>` : ''}${bars}</div></section>`;
    }).join('');
  }
  root.ThermostatSpectrum = Object.freeze({ render });
})(globalThis);
