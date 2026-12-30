(() => {
  'use strict';
  // Keep the chart's controls and point selectors separate from matrix and task controls.
  const host = document.getElementById('guide');
  const root = host.attachShadow({ mode: 'open' });
  root.append(document.getElementById('guideTemplate').content);
  const $ = (id) => root.getElementById(id),
    put = (id, value) => ($(id).textContent = value);
  const standard = ['low', 'medium', 'high', 'xhigh', 'max'];
  const levels = standard.map((e) => efforts[e]);
  const shortNames = models.map((_, i) => by(i + '-low').name);
  // References are shared with the provider refresh. Labels include both version and effort.
  const choices = models.flatMap((_, i) =>
    standard.map((e) => {
      const row = by(i + '-' + e);
      return {
        get score() {
          return row.score;
        },
        get cost() {
          return row.cost;
        },
        out: row.out,
        thinking: row.thinking,
        i,
        e,
        id: row.id,
        name: label(row),
      };
    }),
  );
  const money = (x) => '$' + x.toFixed(x < 0.01 ? 4 : x < 0.1 ? 3 : 2),
    count = (x) => x.toLocaleString('en-US'),
    diff = (v, ref) => Math.abs(100 * (v / ref - 1)).toFixed(1) + '%';
  for (const g of groups) {
    const group = document.createElement('optgroup');
    group.label = g;
    for (const t of catalog.filter((t) => t.group === g)) group.append(new Option(t.name, t.id));
    $('job').append(group);
  }
  $('current').append(new Option('No comparison', ''));
  for (const r of choices) $('current').append(new Option(r.name, r.id));
  const levelNames = ['Simple', 'Straightforward', 'Average', 'Demanding', 'Complex'];
  const minimumScores = [10, 28, 40, 50, 60];
  const generalTask = {
    ratings: [],
    check: 'Check the result against your objective and verify the details that matter.',
  };
  let manualLevel = 3;
  let manualTask = '';
  let manualTarget = null;
  let complexityLevel = manualLevel;
  let assessmentTimer;
  let estimateNote = 'Choose a level or describe the work to get an estimate.';

  function nearestLevel(minimum) {
    const closest = minimumScores.reduce(
      (best, score, index) =>
        Math.abs(score - minimum) < Math.abs(minimumScores[best] - minimum) ? index : best,
      0,
    );
    return closest + 1;
  }

  function assessDescription(description) {
    const band = ThermoV2.profile(description);
    return {
      band,
      level: band.level ?? nearestLevel(band.opt),
    };
  }
  let assessment = null;
  let appliedDescription = '';
  let chosenSuggestion = false;
  let manualNote = 'Choose a level or describe the work to get an estimate.';
  function estimateDescriptionNote(band) {
    const confidence = band.confidence ?? (/broad estimate|unknown|add details/i.test(band.reason) ? 'low' : 'provisional');
    const warning = /low|unknown/i.test(confidence)
      ? 'Estimated with low confidence; clarify the action, scope or stakes. '
      : 'Estimated provisionally; verify the scope. ';
    return warning + (band.reason || 'No specific activity matched.') + '. Clear to choose manually.';
  }
  let currentPlan,
    expanded = false,
    focusModel = 2,
    inspectId = '';
  for (const [i, name] of shortNames.entries()) $('focusModel').append(new Option(name, i));

  function render() {
    const typed = $('guideObjective').value.trim();
    // An estimate already applied to the current text is the sole typed authority.
    // During debounce keep the previous model/chart explicitly marked as updating.
    const t = typed ? generalTask : (catalog[+$('job').value - 1] || generalTask),
      objective = $('goal').value,
      band = typed
        ? (assessment?.band || ThermoV2.profile(typed))
        : ThermoV2.profile(manualTarget === null && manualTask ? t.name : '', complexityLevel, manualTarget),
      minimum = band.opt,
      base = taskTarget(t, scenarioDefaults).suggested,
      scenario = { ...scenarioDefaults, objective, tolerance: 0, delta: minimum - base },
      p = calculate(t, scenario, choices),
      b = p.best;
    p.band = band;
    currentPlan = p;
    ThermoV2.draw($('rangeInfo'),band,b,p.options,p.sort);
    const bounds=ThermoV2.tradeoff($('efficiencyCompare'),band,b,p.options,p.sort);
    $('why').hidden=false;
    const selected = choices.find((row) => row.id === $('current').value) || b;
    focusModel = selected?.i ?? models.length - 1;
    inspectId = selected?.id || (models.length - 1) + '-max';
    root
      .querySelectorAll('.seg button')
      .forEach((x, i) => x.setAttribute('aria-pressed', i + 1 === complexityLevel));
    put(
      'guideEstimate',
      typed && appliedDescription !== typed ? 'Updating estimate… Previous recommendation shown.' :
        'Level ' + complexityLevel + ' · ' + levelNames[complexityLevel - 1] + '. ' + estimateNote,
    );
    put('minLine', 'Min '+band.min+' · Max '+band.max+(band.open?'+':'')+' · Optimal '+band.opt);
    put(
      'verb',
      !b
        ? 'No qualifying setting'
        : objective === 'cost'
          ? 'Recommended for lowest cost'
          : 'Recommended for fewest output tokens',
    );
    put('answer', b ? b.name : 'Split the work into steps');
    put('check', 'Final check · ' + t.check);
    put(
      'method',
      'The estimated target for this activity is ' +
        p.target +
        '. A score of ' +
        p.min +
        ' or higher on the Artificial Analysis Intelligence index qualifies. The score is a general benchmark. Your task may need more or less.',
    );
    $('numbers').hidden = !b;
    put('benefit', '');
    put('alt', '');
    put('step', '');
    renderMeter();
    renderComparison();
    draw();
    renderTaskLadder(p, objective);
    if (!b) {
      put(
        'benefit',
        'The highest score is ' +
          Math.max(...p.allRows.map((r) => r.score)) +
          '. This activity calls for at least ' +
          p.min +
          '.',
      );
      put('why', 'Try smaller steps and review each result independently.');
      return;
    }
    renderReadouts(b);
    const next = p.upgrade;
    $('why').hidden=Boolean(next&&bounds.high&&next.id===bounds.high.id);
    const stepDiff = next ? +(next.score - b.score).toFixed(1) : 0;
    put(
      'why',
      next
        ? 'A more capable option is ' +
            next.name +
            ' at ' +
            next.score +
            ' points. It takes ' +
            (objective === 'cost'
              ? money(next.cost - b.cost) + ' more'
              : 'an extra ' + count(next.out - b.out) + ' output tokens') +
            ' for ' +
            stepDiff +
            ' extra ' +
            (stepDiff === 1 ? 'point' : 'points') +
            '.'
        : 'This setting has the highest score in this comparison.',
    );
    const alt = calculate(t, { ...scenario, objective: objective === 'cost' ? 'out' : 'cost' }, choices).best;
    put(
      'alt',
      alt.id === b.id
        ? 'This choice also minimizes the other measure.'
        : alt.name +
            ' has the ' +
            (objective === 'cost' ? 'fewest output tokens' : 'lowest cost') +
            ' at ' +
            money(alt.cost) +
            ' and ' +
            count(alt.out) +
            ' output tokens.',
    );
    put(
      'step',
      p.step
        ? 'If the result fails your check, try ' + p.step.name + ' and review it again.'
        : 'If the result fails your check, split the work or get another review.',
    );
  }
  function renderReadouts(best) {
    const numbers = $('numbers');
    numbers.style.setProperty('--signal', 'var(--m' + best.i + ')');
    const maxCost = Math.max(...choices.map((row) => row.cost));
    const maxTokens = Math.max(...choices.map((row) => row.out));
    const readouts = [
      ['Score', best.score, best.score / 80, 'Scale: 0–80 AA points', 'arc'],
      ['Est. cost', money(best.cost), best.cost / maxCost, 'Scale: $0–' + money(maxCost), 'led'],
      ['Output tokens', count(best.out), best.out / maxTokens, 'Scale: 0–' + count(maxTokens) + ' tokens', 'led'],
    ];
    numbers.innerHTML = readouts
      .map(([label, value, ratio, scale, kind]) => {
        const instrument = kind === 'arc'
          ? '<span class="scoreArc" aria-hidden="true" style="--progress:' + (ratio * 270) + 'deg"></span>'
          : '<span class="ledStack" aria-hidden="true">' +
            Array.from({ length: 12 }, (_, i) => '<i style="--lit:' + Math.max(0, Math.min(1, ratio * 12 - i)) + '"></i>').join('') +
            '</span>';
        return '<div class="statReadout ' + kind + 'Readout" title="' + scale + '">' +
          instrument + '<span class="statValue"><small>' + label + '</small><b>' + value + '</b></span></div>';
      })
      .join('');
  }
  function renderEfficiency() {
    const rows = choices.filter((row) => Number.isFinite(row.score) && row.out > 0 && row.cost > 0);
    const ordered = [...rows].sort((a, b) => a.out - b.out || b.score - a.score || a.cost - b.cost);
    const pathway = ordered.filter(
      (row, index) => index === 0 || ordered.slice(0, index).every((other) => other.score < row.score),
    );
    const formatScore = (score) => Number(score.toFixed(1));
    const maxTokens = pathway.at(-1)?.out || 1;
    const heading =
      '<div class="pathRow pathColumnHead" aria-hidden="true"><span>Target score</span><span>Model · Thinking</span><span>Output tokens</span><span>Est. cost</span></div>';
    $('efficiencyPath').innerHTML =
      heading +
      pathway
        .map((row, index) => {
          const lower = pathway[index - 1]?.score;
          const range =
            index === 0
              ? '≤ ' + formatScore(row.score)
              : '>' + formatScore(lower) + ' to ' + formatScore(row.score);
          return (
            '<div class="pathRow" data-path-setting="' +
            row.id +
            '"><span aria-label="Target score ' +
            range +
            '">' +
            range +
            '</span><strong>' +
            row.name +
            '</strong><div class="pathTokens"><span>' +
            count(row.out) +
            '<small> tokens</small></span><div class="pathTrack" aria-hidden="true"><i style="width:' +
            ((row.out / maxTokens) * 100).toFixed(2) +
            '%"></i></div></div><span aria-label="Estimated cost ' +
            money(row.cost) +
            '">' +
            money(row.cost) +
            '</span></div>'
          );
        })
        .join('');
    put(
      'pathNote',
      pathway.length
        ? 'Highest benchmark score shown: ' +
            formatScore(pathway.at(-1).score) +
            '. Bar lengths show output tokens, including thinking.'
        : 'No comparable benchmark settings are available.',
    );
    const switches = rows
      .flatMap((row) => {
        const replacement = ordered.find(
          (other) => other.score >= row.score && other.out < row.out && other.cost <= row.cost,
        );
        return replacement ? [{ row, replacement }] : [];
      })
      .sort((a, b) => b.row.out - b.replacement.out - (a.row.out - a.replacement.out));
    put('skipSummary', 'Show ' + switches.length + ' discouraged settings');
    $('skipList').innerHTML =
      switches
        .map(
          ({ row, replacement }) =>
            '<div class="skipRow" data-skip-setting="' +
            row.id +
            '" data-replacement="' +
            replacement.id +
            '"><div><strong>' +
            row.name +
            '</strong><p>' +
            formatScore(row.score) +
            ' pts · ' +
            count(row.out) +
            ' tokens · ' +
            money(row.cost) +
            '</p></div><div><strong>Use ' +
            replacement.name +
            '</strong><p>' +
            formatScore(replacement.score) +
            ' pts · ' +
            count(replacement.out) +
            ' tokens · ' +
            money(replacement.cost) +
            '</p></div><span class="tokenSavings">' +
            diff(replacement.out, row.out) +
            ' fewer tokens</span></div>',
        )
        .join('') || '<p>No settings meet all three criteria.</p>';
  }
  // Resolve equal scores and prices the same way as the planner.
  function frontier(plan) {
    const best = [];
    for (const row of plan.options.slice().sort(plan.sort)) {
      if (!best.length || row.score > best.at(-1).score) best.push(choices.find((r) => r.id === row.id));
    }
    return best;
  }
  let showAllSettings = false;
  $('rankingMode').onclick = () => {
    showAllSettings = !showAllSettings;
    renderTaskLadder(currentPlan, $('goal').value);
  };
  function renderTaskLadder(plan, objective) {
    $('rankingMode').setAttribute('aria-pressed', showAllSettings);
    put('rankingMode', showAllSettings ? 'Show efficiency ladder' : 'Compare all settings');
    const path = frontier(plan);
    const targetIndex = path.findIndex((row) => row.id === plan.best?.id);
    const nearby = targetIndex === -1
      ? path.slice(-2)
      : path.slice(Math.max(0, targetIndex - 2), targetIndex + 3);
    const rows = showAllSettings ? [...plan.options].sort(plan.sort) : nearby;
    const baseline = plan.best;
    const note = showAllSettings
      ? 'Ranked by ' + (objective === 'cost' ? 'estimated cost.' : 'output tokens.')
      : baseline ? '' : 'No setting meets the ' + plan.min + '-point minimum.';
    put('taskLadderNote', [note, baseline && 'Arrows show score changes from the recommendation.'].filter(Boolean).join(' '));
    $('taskLadder').innerHTML = rows
      .map((row) => {
        const recommended = row.id === baseline?.id;
        const change = baseline && !recommended ? +(row.score - baseline.score).toFixed(1) : 0;
        const marker = change === 0 ? '' :
          '<small class="ladderDelta" data-direction="' + (change > 0 ? 'up' : 'down') + '">' +
          '<span aria-hidden="true">' + (change > 0 ? '▲' : '▼') + '</span> ' +
          (change > 0 ? '+' : '−') + Math.abs(change) + ' pts</small>';
        const status = recommended
          ? 'Recommended'
          : row.score < plan.min
            ? 'Below target'
            : showAllSettings
              ? 'Qualifies'
              : 'More capable';
        return (
          '<li class="ladderStep' +
          (recommended ? ' ladderChoice' : '') +
          '" style="--signal:var(--m' + row.i + ')"><button type="button" class="ladderPick" data-ladder="' +
          row.id +
          '" aria-pressed="' +
          ($('current').value === row.id) +
          '">' +
          '<span class="ladderScore">' +
          row.score +
          ' pts' + marker + '</span><strong>' +
          row.name +
          '</strong>' +
          '<span>' +
          count(row.out) +
          ' tokens · ' +
          money(row.cost) +
          '</span><span class="ladderStatus">' +
          status +
          '</span></button></li>'
        );
      })
      .join('');
  }

  function renderMeter() {
    const { best, min } = currentPlan;
    const selected = $('current').value;
    const target = $('guideTarget');
    target.value = min;
    target.disabled = Boolean($('guideObjective').value.trim());
    put('targetValue', min);
    put('targetHelp', target.disabled ? 'Target set by your task description.' : 'Adjust the optimal target.');
    put('meterLegend', 'Reference line · ' + min + ' point optimum. Select a bar to compare settings.');
    globalThis.ThermostatSpectrum.render($('meterBanks'), {
      groups: shortNames.map((name, index) => ({
        name, rows: choices.filter(row => row.i === index).map(row => ({
          id: row.id, effort: row.e, score: row.score,
        })),
      })),
      target: min, max: 80, bestId: best?.id, selectedIds: selected ? [selected] : [],
    });
  }

  $('meterBanks').onclick = (event) => {
    const button = event.target.closest('[data-meter]');
    if (!button) return;
    const row = choices.find((setting) => setting.id === button.dataset.meter);
    showModel(row.i, row.id);
    $('meterBanks')
      .querySelector('[data-meter="' + row.id + '"]')
      ?.focus({ preventScroll: true });
  };

  function renderComparison() {
    const p = currentPlan;
    const baseline = p.best;
    const picked = choices.find((row) => row.id === $('current').value);
    const result = $('comparisonResult');
    if (!picked) {
      result.textContent = 'Select a chart point, thinking level, or ladder setting to compare it.';
      return;
    }
    if (!baseline) {
      result.textContent =
        picked.name + ' scores ' + picked.score + ' against a task minimum of ' + p.min + ' points.';
      return;
    }
    if (picked.id === baseline.id) {
      result.textContent = picked.name + ' is the recommended setting for this target and priority.';
      return;
    }
    const scoreDiff = +(picked.score - baseline.score).toFixed(1);
    const tokenDiff = picked.out - baseline.out;
    const costDiff = picked.cost - baseline.cost;
    const metric = (delta, format) => (delta ? (delta > 0 ? '+' : '−') + format(Math.abs(delta)) : 'Same');
    const tokenChange = tokenDiff
      ? ' (' + diff(picked.out, baseline.out) + (tokenDiff > 0 ? ' more)' : ' fewer)')
      : '';
    const costChange = costDiff
      ? ' (' + diff(picked.cost, baseline.cost) + (costDiff > 0 ? ' more)' : ' less)')
      : '';

    const better = [...p.options]
      .sort(p.sort)
      .find(
        (row) =>
          row.score >= picked.score &&
          row.out <= picked.out &&
          row.cost <= picked.cost &&
          (row.score > picked.score || row.out < picked.out || row.cost < picked.cost),
      );
    let advice;
    if (picked.score < p.min) {
      advice =
        'Use ' +
        baseline.name +
        ' for this task. The alternative falls below the ' +
        p.min +
        '-point minimum. Consider it only if you can remove a harder part of the task or lower the target.';
    } else if (better) {
      advice =
        'Choose ' +
        better.name +
        ' over ' +
        picked.name +
        '. It scores at least as high with the same or fewer tokens and the same or lower cost.';
    } else if (scoreDiff > 0) {
      advice =
        'Start with ' +
        baseline.name +
        ' for the stated task. Step up if the first result misses a requirement or the work involves additional complexity.';
    } else {
      advice =
        'Both settings meet the target. Stick with ' +
        baseline.name +
        ' for your current priority, or choose ' +
        picked.name +
        ' if ' +
        (tokenDiff < 0
          ? 'using fewer tokens matters more.'
          : costDiff < 0
            ? 'spending less matters more.'
            : 'you have a task-specific reason to prefer it.');
    }
    const from = picked.score >= p.min ? picked : baseline;
    const next = frontier(p).find((row) => row.score > from.score);
    const upgrade = next
      ? ' If you need more capability, the next efficient step from ' +
        from.name +
        ' is ' +
        next.name +
        ' (' +
        metric(+(next.score - from.score).toFixed(1), String) +
        ' points, ' +
        metric(next.out - from.out, count) +
        ' output tokens, ' +
        metric(next.cost - from.cost, money) +
        ' per attempt).'
      : '';
    result.innerHTML =
      '<p><strong>' +
      picked.name +
      '</strong> compared with <strong>' +
      baseline.name +
      '</strong></p><dl class="comparisonDeltas"><div><dt>Capability</dt><dd>' +
      metric(scoreDiff, String) +
      (scoreDiff ? ' points' : '') +
      '</dd></div><div><dt>Output tokens</dt><dd>' +
      metric(tokenDiff, count) +
      tokenChange +
      '</dd></div><div><dt>Estimated cost</dt><dd>' +
      metric(costDiff, money) +
      costChange +
      '</dd></div></dl><p>' +
      advice +
      (upgrade || '') +
      '</p>';
  }

  function compareSetting(id, reveal = true) {
    $('current').value = id;
    renderMeter();
    renderComparison();
    renderTaskLadder(currentPlan, $('goal').value);
    if (reveal) {
      $('guideComparison').open = true;
      $('guideComparison').scrollIntoView({ block: 'nearest' });
    }
  }

function rangeLayer(band, left, right, y, colors) {
  if (!band || right <= left) return '';
  const top = y(band.max), bottom = y(band.min);
  const edge = (v, color, dash) => '<path d="M'+left+' '+v+'H'+right+'" style="stroke:'+color+';stroke-width:1.4;stroke-dasharray:'+dash+';fill:none"/>';
  return '<g class="aa-range" pointer-events="none"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" style="fill:'+colors[1]+';fill-opacity:.09;stroke:none"/>'+edge(bottom,colors[0],'3 4')+edge(top,colors[2],'9 4')+'</g>';
}
function rangeCaption(b) {
  return 'Min '+b.min+' · Optimal '+b.opt+' · Max '+b.max+(b.open?'+':'')+' AA';
}
  function simpleGraph() {
    const p = currentPlan,
      k = $('goal').value,
      cost = k === 'cost',
      b = p.best,
      svg = $('graph'),
      tip = $('detail');
    const front = frontier(p);
    const w = Math.floor($('plot').clientWidth),
      small = w < 550,
      h = small ? 264 : 314,
      L = small ? 27 : 35,
      R = w - (small ? 20 : 33),
      T = 36,
      B = h - (small ? 44 : 69),
      dx = (R - L) / Math.max(1, front.length - 1),
      compact = dx < 59;
    const y = (v) => B - ((B - T) * v) / Math.max(70, p.band.max + 2, ...front.map((r) => r.score + 2)),
      x = (i) => L + i * dx,
      ix = front.findIndex((r) => r.id === b?.id),
      gx = x(ix),
      gy = y(p.min);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', h);
    tip.hidden = true;
    const text = (x, y, t, anchor = 'middle', cl = '') =>
      '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" class="' + cl + '">' + t + '</text>';
    const path = (d, stroke, sw = 1, extra = '') =>
      '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + sw + '" ' + extra + '/>';
    const line = (x, y, X, Y, ...opts) => path('M' + x + ',' + y + 'L' + X + ',' + Y, ...opts);
    const v = (r) => (cost ? money(r.cost) : count(r.out));
    const accent = (r) => 'var(--m' + r.i + ')';
    let g =
      '<defs><linearGradient id="curveSpectrum"><stop stop-color="var(--curve-start)"/><stop offset=".55" stop-color="var(--stroke)"/><stop offset="1" stop-color="var(--curve-end)"/></linearGradient>' +
      '<linearGradient id="shade" x2="0%" y2="100%"><stop stop-color="var(--stroke)" stop-opacity=".17"/><stop offset="1" stop-color="var(--stroke)" stop-opacity="0"/></linearGradient></defs>';
    g += rangeLayer(p.band,L,R,y,['var(--curve-start,#457b9d)','var(--task)','var(--curve-end,#617986)']);
    for (let j = 0; j <= 60; j += 20) {
      g += line(L, y(j), R, y(j), 'var(--gridline)', 1, j ? 'stroke-dasharray="1 5"' : '');
      if (Math.abs(y(j) - gy) > 15) g += text(L - 9, y(j) + 4, j, 'end');
    }
    g += text(L - 9, gy + 4, p.min, 'end', 'min');
    const py = front.map((r) => y(r.score)),
      slope = py.map((n, i) =>
        !i
          ? py[1] - n
          : i === py.length - 1
            ? n - py[i - 1]
            : 2 / (1 / (n - py[i - 1]) + 1 / (py[i + 1] - n)),
      );
    function arc(a, z) {
      let d = 'M' + x(a) + ' ' + py[a];
      for (let i = a; i < z; i++)
        d +=
          ' C' +
          (x(i) + dx / 3) +
          ' ' +
          (py[i] + slope[i] / 3) +
          ' ' +
          (x(i + 1) - dx / 3) +
          ' ' +
          (py[i + 1] - slope[i + 1] / 3) +
          ' ' +
          x(i + 1) +
          ' ' +
          py[i + 1];
      return d;
    }
    const end = front.length - 1,
      n = ix < 0 ? end : ix;
    g += '<path fill="url(#shade)" d="' + arc(0, n) + ' L' + x(n) + ' ' + B + ' L' + L + ' ' + B + ' Z"/>';
    g += line(L, gy, R, gy, 'var(--green)', 1.7, 'stroke-dasharray="6 5"');
    if (b) g += line(gx, py[ix], gx, B, accent(b), 1.4);
    g += path(arc(0, n), 'url(#curveSpectrum)', 2.5, 'stroke-linecap="round"');
    if (n < end) g += path(arc(n, end), 'url(#curveSpectrum)', 2.5, 'opacity=".66"');
    $('shortKey').hidden = !compact;
    const tickPositions = [];
    for (const [j, r] of front.entries()) {
      const pos = x(j),
        level = choices.indexOf(r) % 5;
      const name = compact ? ['L', 'M', 'H', 'X', 'Mx'][level] : levels[level];
      const selector = j === ix ? 'strong' : '';
      if (!compact) g += text(pos, B + 18, shortNames[r.i], 'middle', selector);
      g += text(pos, B + (compact ? 14 : 35), name, 'middle', selector);
    }
    for (const i of [
      ...new Set([
        ix,
        0,
        end,
        ...front.map((r, i) => i).filter((i) => i % 2 === 0),
        ...front.map((r, i) => i),
      ]),
    ]) {
      if (i < 0) continue;
      let xx = x(i),
        anchor = i === end ? 'end' : i === 0 ? 'start' : 'middle',
        label = v(front[i]),
        len = label.length * 7.2;
      if (i === 0) xx -= 4;
      if (i === end) xx += 8;
      if (anchor === 'middle') xx = Math.max(len / 2 + 2, Math.min(w - len / 2 - 2, xx));
      const start = xx - (anchor === 'start' ? 0 : anchor === 'end' ? len : len / 2);
      if (compact && tickPositions.some(([a, z]) => start < z + 13 && start + len > a - 13)) continue;
      tickPositions.push([start, start + len]);
      g += text(
        compact ? xx : x(i),
        B + (compact ? 32 : 54),
        label,
        compact ? anchor : 'middle',
        i === ix ? 'strong' : '',
      );
    }
    if (b) {
      const title = b.name + '  ·  ' + b.score,
        tx = Math.max(L + 68, Math.min(w - 85, gx)),
        ty = Math.min(py[ix] - 25, ...py.filter((n, i) => x(i) <= tx + 85).map((n) => n - 18));
      if (ty < py[ix] - 30) g += line(gx, ty + 8, gx, py[ix] - 12, accent(b), 1.3, 'opacity=".75"');

      g += text(tx, ty, title, 'middle', 'strong');
      g += '<circle cx="' + gx + '" cy="' + py[ix] + '" r="13" fill="' + accent(b) + '" opacity=".19"/>';
    }
    front.forEach((r, i) => {
      const label =
        r.name + ', score ' + r.score + ', ' + money(r.cost) + ', ' + count(r.out) + ' output tokens';
      g +=
        '<g class="hit" data-index="' +
        i +
        '" tabindex="0" role="button" aria-label="' +
        label +
        '" transform="translate(' +
        x(i) +
        ' ' +
        py[i] +
        ')" style="--point:' + accent(r) + '"' +
        (r.id === inspectId ? ' data-active="true"' : '') +
        '><circle class="dot" r="' +
        (i === ix ? 7 : small ? 3.4 : 4.5) +
        '" fill="' +
        (i === ix ? accent(r) : 'var(--well)') +
        '" stroke="' +
        (i === ix ? 'var(--well)' : accent(r)) +
        '" stroke-width="' +
        (i === ix ? 3 : 2) +
        '"/><circle r="' +
        Math.min(20, dx / 2 + 1) +
        '" fill="transparent"/></g>';
    });
    svg.setAttribute('aria-label',rangeCaption(p.band));
    svg.innerHTML = g;
    put(
      'axis',
      (cost ? 'Estimated cost per attempt' : 'Output tokens per attempt') + ' · evenly spaced settings',
    );
    for (const node of svg.querySelectorAll('.hit')) {
      const i = +node.dataset.index,
        r = front[i];
      function inspect() {
        tip.innerHTML =
          '<b>' +
          r.name +
          '</b> · ' +
          r.score +
          ' pts<br>' +
          money(r.cost) +
          ' · ' +
          count(r.out) +
          ' output tokens';
        tip.hidden = false;
        tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, x(i) - tip.offsetWidth / 2)) + 'px';
        tip.style.top = (py[i] < 90 ? py[i] + 16 : py[i] - tip.offsetHeight - 16) + 'px';
      }
      node.onpointerenter = node.onfocus = inspect;
      node.onclick = () => {
        expanded = true;
        showModel(r.i, r.id);
      };
      node.onpointerleave = node.onblur = () => (tip.hidden = true);
      node.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          expanded = true;
          showModel(r.i, r.id, true);
        }
        if (e.key === 'Escape') tip.hidden = true;
      };
    }
  }
  function mergedSvg(w, p, k, f) {
    const small = w < 590,
      h = small ? 372 : 396,
      L = small ? 27 : 35,
      R = w - (small ? 68 : 102),
      T = small ? 66 : 70,
      B = h - 35,
      cost = k === 'cost',
      b = p.best;
    const floor = Math.min(0.005, ...choices.map((r) => r.cost)),
      ceiling = Math.max(8, ...choices.map((r) => r.cost * 1.04));
    const maxScore = Math.max(70, p.band.max + 3, ...choices.map((r) => r.score + 3));
    const x = (v) => L + (R - L) * (cost ? Math.log(v / floor) / Math.log(ceiling / floor) : v / 80000),
      y = (v) => B - ((B - T) * v) / maxScore;
    const xy = (r) => [x(r[k]), y(r.score)],
      point = (r) => xy(r).join(' '),
      col = (i) => 'var(--m' + i + ')';
    const text = (x, y, label, cls = '', anchor = 'middle', color = 'var(--muted)') =>
      '<text x="' +
      x +
      '" y="' +
      y +
      '" class="' +
      cls +
      '" text-anchor="' +
      anchor +
      '" style="fill:' +
      color +
      '">' +
      label +
      '</text>';
    const path = (d, c, width, extra = '') =>
      '<path d="' +
      d +
      '" stroke="' +
      c +
      '" stroke-width="' +
      width +
      '" fill="none" stroke-linecap="round" stroke-linejoin="round" ' +
      extra +
      '/>';
    const line = (x1, y1, x2, y2, c, width = 1, extra = '') =>
      path('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, c, width, extra);
    const arr = shortNames.map((name, i) => choices.filter((r) => r.i === i));
    function trace(rs) {
      const a = rs.map(xy);
      // A new price can tie or reverse the previous level. In that case use straight segments.
      if (a.some(([u], i) => i && u <= a[i - 1][0])) return 'M' + rs.map(point).join(' L');
      let d = 'M' + point(rs[0]);
      const slopes = a.slice(1).map(([u, v], i) => (v - a[i][1]) / (u - a[i][0]));
      const m = a.map((_, i) =>
        i === 0
          ? slopes[0]
          : i === a.length - 1
            ? slopes.at(-1)
            : slopes[i] * slopes[i - 1] <= 0
              ? 0
              : 2 / (1 / slopes[i - 1] + 1 / slopes[i]),
      );
      for (let i = 1; i < a.length; i++) {
        let [u, v] = a[i - 1],
          [q, r] = a[i],
          t = (q - u) / 3;
        d +=
          ' C' +
          (u + t) +
          ' ' +
          (v + t * m[i - 1]) +
          ' ' +
          (q - t) +
          ' ' +
          (r - t * m[i]) +
          ' ' +
          q +
          ' ' +
          r;
      }
      return d;
    }
    let g = '',
      gy = y(p.min);
    g += rangeLayer(p.band,L,R,y,['var(--curve-start,#457b9d)','var(--task)','var(--curve-end,#617986)']);
    for (const j of [0, 20, 40, 60]) {
      g += line(L, y(j), R, y(j), 'var(--gridline)', 1, j ? 'stroke-dasharray="1 5"' : '');
      if (Math.abs(y(j) - gy) > 15) g += text(L - 9, y(j) + 4, j, '', 'end');
    }
    const ticks = cost
      ? small
        ? [0.01, 0.1, 1, 6]
        : [0.01, 0.03, 0.1, 0.3, 1, 3, 6]
      : small
        ? [0, 20000, 40000, 60000, 80000]
        : [0, 10000, 20000, 30000, 40000, 50000, 60000, 70000, 80000];
    for (let j of ticks) g += text(x(j), B + 22, cost ? '$' + j : j ? j / 1000 + 'k' : '0');
    g +=
      text(L - 9, gy + 4, p.min, 'min', 'end', 'var(--task)') +
      line(L, gy, R, gy, 'var(--task)', 1.7, 'stroke-dasharray="6 5"');
    if (b) {
      const [u, v] = xy(b);
      g += line(u, v, u, B, 'var(--efficient)', 1.6, 'stroke-dasharray="3 4"');
    }
    const labs = arr[f].map(xy),
      slots = small ? [0.09, 0.276, 0.468, 0.69, 0.91].map((n) => w * n) : [],
      gapMin = Math.min(97, (w - 94) / 4);
    if (!small) {
      for (let j = 0; j < 5; j++) slots.push(Math.max(labs[j][0], j ? slots[j - 1] + gapMin : 45));
      for (let j = 4; j >= 0; j--) slots[j] = Math.min(slots[j], j === 4 ? w - 48 : slots[j + 1] - gapMin);
    }
    const leaders = arr[f]
      .map((r, j) => {
        const [u, v] = labs[j],
          tx = slots[j],
          hit = r.id === b?.id;
        return path(
          'M' + tx + ' 39 L' + u + ' ' + (T + 7) + ' L' + u + ' ' + (v - (hit ? 11 : 6)),
          col(f),
          hit ? 1.9 : 1.2,
          'opacity="' + (hit ? 1 : 0.57) + '" pointer-events="none"',
        );
      })
      .join('');
    g += leaders;
    const ranking = models.map((_, i) => i).filter((i) => i !== f).concat(f);
    for (const i of ranking)
      g += path(
        trace(arr[i]),
        col(i),
        i === f ? 4 : 2.6,
        'class="modelTrace" opacity="' + (i === f ? 1 : 0.64) + '"',
      );
    const front = frontier(p);
    const d = trace(front);
    g +=
      path(d, 'var(--paper)', 5, 'stroke-dasharray="6 6"') +
      path(d, 'var(--efficient)', 2.8, 'stroke-dasharray="6 6"');
    const anchors = arr
      .map((a, i) => ({ i, pt: xy(a.at(-1)) }))
      .sort((a, b) => a.pt[1] - b.pt[1] || a.i - b.i);
    const gap = small ? 24 : 26;
    for (let z = 0; z < anchors.length; z++) {
      const a = anchors[z],
        i = a.i,
        [u, v] = a.pt;
      let ty = Math.max(v, z === 0 ? T + 5 : anchors[z - 1].ty + gap);
      if (z === 0) ty -= 10;

      a.ty = ty;
      const name = shortNames[i],
        tx = R + 9;
      g += path(
        'M' + u + ' ' + v + ' L' + Math.min(R, u + 8) + ' ' + v + ' L' + R + ' ' + ty,
        col(i),
        1.2,
        'opacity=".65" stroke-dasharray="2 3"',
      );
      g +=
        '<g class="modelName" role="button" tabindex="0" aria-label="Inspect ' +
        name +
        '" data-model="' +
        i +
        '"><rect x="' +
        (tx - 6) +
        '" y="' +
        (ty - 11) +
        '" width="' +
        (w - tx + 6) +
        '" height="23" fill="transparent"/>' +
        text(tx, ty + 4, name, 'tag', 'start', col(i)) +
        '</g>';
    }
    for (const i of ranking)
      for (const r of arr[i]) {
        const [u, v] = xy(r),
          hit = r.id === b?.id;
        const extra = r.id === inspectId && !hit;
        const title =
          r.name + ', score ' + r.score + ', ' + count(r.out) + ' output tokens, ' + money(r.cost);
        g +=
          '<g class="hit" role="button" tabindex="0" aria-label="' +
          title +
          '" data-id="' +
          r.id +
          '" transform="translate(' +
          u +
          ' ' +
          v +
          ')">';
        if (hit || extra)
          g +=
            '<circle r="10" fill="var(--paper)" stroke="' +
            (hit ? 'var(--efficient)' : col(i)) +
            '" stroke-width="2.5"/>';
        g +=
          '<circle class="dot" r="' +
          (hit ? 5.8 : i === f ? 4.4 : 3.5) +
          '" fill="' +
          (hit ? 'var(--efficient)' : i === f ? col(i) : 'var(--paper)') +
          '" stroke="' +
          (hit || i === f ? 'var(--paper)' : col(i)) +
          '" stroke-width="2"/><circle r="' +
          (small ? 6 : 8) +
          '" fill="transparent"/></g>';
      }
    for (const [j, r] of arr[f].entries()) {
      const hit = r.id === b?.id,
        extra = r.id === inspectId,
        tx = slots[j],
        label = levels[j],
        size = small ? Math.min(w * 0.19, 67) : gapMin - 3;
      const wide = small && j === 3 && w < 360;
      const sw = wide ? w * 0.221 : size;
      g +=
        '<g role="button" class="levelTag" tabindex="0" data-level="' +
        r.id +
        '" aria-label="Inspect ' +
        r.name +
        (hit ? ', recommended' : '') +
        '">';
      g += '<rect x="' + (tx - sw / 2) + '" y="1" width="' + sw + '" height="43" fill="transparent"/>';
      if (hit || extra)
        g +=
          '<rect x="' +
          (tx - sw / 2) +
          '" y="4" width="' +
          sw +
          '" height="34" rx="9" fill="' +
          (hit ? 'var(--weak)' : 'var(--paper)') +
          '" stroke="' +
          (hit ? 'var(--blue)' : col(f)) +
          '" stroke-width="1.5"/>';
      g += text(tx, 25, label, 'tag levelText', 'middle', hit ? 'var(--blue)' : col(f));
      g += '</g>';
    }
    return { g, h, xy };
  }
  function showModel(i, id, restore = false) {
    focusModel = i;
    const options = choices.filter((r) => r.i === i);
    const b = currentPlan.best;
    inspectId =
      id || (b?.i === i ? b.id : options.find((r) => r.score >= currentPlan.min)?.id || options.at(-1).id);
    if (id) compareSetting(id);
    draw();
    if (restore) $('levelList').querySelector('button[aria-pressed=true]').focus({ preventScroll: true });
  }
  function modelLevels() {
    $('focusModel').value = focusModel;
    const r = choices.find((x) => x.id === inspectId);
    const rec = currentPlan.best;
    put('inspectTitle', shortNames[focusModel] + ' · Thinking levels');
    $('returnModel').hidden = !rec || rec.id === inspectId;
    $('levelList').innerHTML = choices
      .filter((x) => x.i === focusModel)
      .map((v, j) => {
        const best = rec?.id === v.id,
          eligible = v.score >= currentPlan.min;
        const status = best ? 'Recommended' : eligible ? 'Qualifies' : 'Below target';
        return (
          '<button class="' +
          (best ? 'winner' : eligible ? 'qualifies' : 'below') +
          '" data-cell="' +
          v.id +
          '" aria-label="' +
          v.name +
          ', ' +
          status +
          ', ' +
          count(v.out) +
          ' output tokens, score ' +
          v.score +
          ', ' +
          money(v.cost) +
          '" aria-pressed="' +
          (v.id === inspectId) +
          '"><b>' +
          levels[j] +
          '</b><strong>' +
          v.score +
          ' pts</strong><span>' +
          money(v.cost) +
          '</span><small>' +
          count(v.out) +
          ' tokens</small><em>' +
          status +
          '</em></button>'
        );
      })
      .join('');
    let why = '';
    if (rec?.id === r.id) why = 'Recommended. ';
    else if (r.score < currentPlan.min) why = 'Below the ' + currentPlan.min + ' point minimum. ';
    else if (rec) {
      const k = $('goal').value;
      why =
        'Qualifies, but uses ' +
        (k === 'cost' ? money(r.cost - rec.cost) + ' more' : count(r.out - rec.out) + ' more output tokens') +
        ' than ' +
        rec.name +
        '. ';
    }
    put(
      'inspection',
      r.name +
        ' · ' +
        why +
        count(r.thinking) +
        ' of ' +
        count(r.out) +
        ' output tokens are thinking tokens.',
    );
  }
  function draw() {
    if (host.hidden || !currentPlan || !$('plot').clientWidth) return;
    const p = currentPlan,
      cost = $('goal').value === 'cost';
    $('overlay').setAttribute('aria-pressed', expanded);
    $('taskGuide').style.setProperty('--signal', 'var(--m' + focusModel + ')');
    put('curveTitle', cost ? 'Capability vs. Cost' : 'Capability vs. Output Tokens');
    put('overlay', expanded ? 'Hide model lines' : 'Show model lines');
    put('key', expanded ? 'Efficient path' : 'Capability score');
    host.dataset.all = expanded;
    $('explore').hidden = $('modelBar').hidden = !expanded;
    $('shortKey').hidden = true;
    $('detail').hidden = true;
    if (!expanded) return simpleGraph();
    const svg = $('graph'),
      tip = $('detail'),
      w = Math.floor($('plot').clientWidth);
    const { g, h, xy } = mergedSvg(w, p, $('goal').value, focusModel);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', h);
    svg.setAttribute('aria-label',rangeCaption(p.band));
    svg.innerHTML = g;
    put(
      'axis',
      cost
        ? 'Capability score vs. cost per attempt · log scale'
        : 'Capability score vs. output tokens per attempt',
    );
    modelLevels();
    const bind = (node, action) => {
      node.onclick = () => action(false);
      node.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          action(true);
        }
        if (e.key === 'Escape') tip.hidden = true;
      };
    };
    for (const el of svg.querySelectorAll('[data-level]')) {
      const r = choices.find((v) => v.id === el.dataset.level);
      bind(el, (keyboard) => {
        showModel(r.i, r.id);
        if (keyboard)
          $('graph')
            .querySelector('[data-level="' + r.id + '"]')
            .focus();
      });
    }
    for (const el of svg.querySelectorAll('[data-model]'))
      bind(el, (keyboard) => showModel(+el.dataset.model, null, keyboard));
    for (const el of svg.querySelectorAll('[data-id]')) {
      const r = choices.find((v) => v.id === el.dataset.id),
        [x, y] = xy(r);
      function tipShow() {
        tip.innerHTML =
          '<b>' +
          r.name +
          '</b> · ' +
          r.score +
          ' pts<br>' +
          money(r.cost) +
          ' · ' +
          count(r.out) +
          ' output tokens<br>' +
          count(r.thinking) +
          ' thinking tokens';
        tip.hidden = false;
        tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, x - tip.offsetWidth / 2)) + 'px';
        tip.style.top = (y < 110 ? y + 18 : y - tip.offsetHeight - 18) + 'px';
      }
      el.onpointerenter = el.onfocus = tipShow;
      el.onpointerleave = el.onblur = () => (tip.hidden = true);
      bind(el, (keyboard) => {
        showModel(r.i, r.id, keyboard);
        if (!keyboard) tipShow();
      });
    }
  }
  $('taskLadder').onclick = (event) => {
    const button = event.target.closest('[data-ladder]');
    if (!button) return;
    const row = choices.find((setting) => setting.id === button.dataset.ladder);
    showModel(row.i, row.id);
    $('taskLadder').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
  };
  $('levelList').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) showModel(focusModel, b.dataset.cell, true);
  };
  $('returnModel').onclick = () => {
    const b = currentPlan.best;
    if (b) showModel(b.i, b.id, true);
  };
  $('focusModel').onchange = (e) => showModel(+e.target.value);
  $('overlay').onclick = () => {
    expanded = !expanded;
    draw();
  };
  const descriptionField = $('guideObjective');
  $('guideTarget').oninput = () => {
    if (descriptionField.value.trim()) return;
    manualTarget = Number($('guideTarget').value);
    complexityLevel = manualLevel = nearestLevel(manualTarget);
    estimateNote = manualNote = 'Custom capability target.';
    render();
  };
  const levelButtons = root.querySelectorAll('.seg button');

  function updateDescription() {
    clearTimeout(assessmentTimer);
    const description = descriptionField.value.trim();
    appliedDescription = description;
    if (!description) {
      assessment = null;
      complexityLevel = manualLevel;
      $('job').value = manualTask;
      estimateNote = manualNote;
    } else {
      assessment = assessDescription(description);
      complexityLevel = Math.max(1, Math.min(5, assessment.level));
      $('job').value = '';
      estimateNote = (chosenSuggestion ? 'Selected activity. ' : '') + estimateDescriptionNote(assessment.band);
    }
    render();
    renderDescriptionSuggestions(description);
  }

  function queueEstimate(event) {
    chosenSuggestion = false;
    $('guideSuggestions').hidden = true;
    const automatic = Boolean(descriptionField.value.trim());
    $('guideTarget').disabled = automatic;
    $('clearDescription').hidden = !automatic;
    $('guidePresets').hidden = automatic;
    levelButtons.forEach((button) => { button.disabled = automatic; });
    clearTimeout(assessmentTimer);
    if (event?.isComposing) return;
    if (automatic) {
      // Recompute even when the user returns to the previously applied text;
      // the intervening input hid suggestions and marked the result pending.
      put('guideEstimate', 'Updating estimate… Previous recommendation shown.');
      assessmentTimer = setTimeout(updateDescription, 120);
    } else updateDescription();
  }

  function renderDescriptionSuggestions(description) {
    const area = $('guideSuggestions');
    area.replaceChildren();
    const matches = !chosenSuggestion && description
      ? (ThermoV2.suggestTasks?.(description) || []).slice(0, 5) : [];
    area.hidden = !matches.length;
    if (!matches.length) return;
    const title = document.createElement('span');
    title.textContent = 'Related activities (optional)';
    area.append(title);
    for (const item of matches) {
      const name = typeof item === 'string' ? item : item.name;
      if (!name) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.onclick = () => {
        descriptionField.value = name;
        chosenSuggestion = true;
        updateDescription();
        descriptionField.focus();
      };
      area.append(button);
    }
  }
  descriptionField.addEventListener('keydown', event => {
    if (event.key === 'Escape') $('guideSuggestions').hidden = true;
    // Preserve the textarea’s ordinary multiline editing keys.
    if (event.key === 'ArrowDown' && event.altKey && !$('guideSuggestions').hidden) {
      event.preventDefault();
      $('guideSuggestions').querySelector('button')?.focus();
    }
  });
  $('guideSuggestions').addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    $('guideSuggestions').hidden = true;
    descriptionField.focus();
  });
  descriptionField.oninput = queueEstimate;
  descriptionField.addEventListener('compositionend', queueEstimate);
  $('guideAssess').onsubmit = (event) => {
    event.preventDefault();
    updateDescription();
  };
  $('clearDescription').onclick = () => {
    descriptionField.value = '';
    queueEstimate();
    descriptionField.focus();
  };
  $('job').onchange = () => {
    if (descriptionField.value.trim()) return;
    manualTarget = null;
    manualTask = $('job').value;
    const task = catalog[+manualTask - 1];
    complexityLevel = manualLevel = task ? nearestLevel(taskTarget(task, scenarioDefaults).min) : 3;
    estimateNote = manualNote = task ? 'Manually selected activity: ' + task.name + '.' : 'General task preset.';
    render();
  };
  $('goal').onchange = render;
  $('current').onchange = () => {
    const row = choices.find((setting) => setting.id === $('current').value);
    if (row) showModel(row.i, row.id);
    else render();
  };
  levelButtons.forEach((button, index) => {
    button.onclick = () => {
      if (descriptionField.value.trim()) return;
      manualTarget = null;
      manualTask=''; $('job').value='';
      complexityLevel = manualLevel = index + 1;
      estimateNote = manualNote = 'Selected manually.';
      render();
    };
  });
  root.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.hit')) $('detail').hidden = true;
  });

  $('openPlanner').onclick = () => {
    const description = descriptionField.value.trim();
    if (description) {
      // Flush any pending estimate before the explicit Guide → Advanced transfer.
      updateDescription();
      window.planDescriptionFromGuide(description, currentPlan.target, $('goal').value);
      return;
    }
    const taskId = +$('job').value;
    if (taskId) window.planFromGuide(taskId, currentPlan.target, $('goal').value);
    else window.planManualFromGuide(currentPlan.target, $('goal').value);
  };
  let previousRoute = '';
  window.updateGuide = () => {
    const showPath = location.hash === '#guide-efficiency';
    $('efficiency').hidden = !showPath;
    $('taskGuide').hidden = showPath;
    if (showPath) renderEfficiency();
    if (previousRoute !== location.hash) {
      if (location.hash === '#guide-levels' || location.hash === '#guide-tokens') expanded = true;
      if (location.hash === '#guide-tokens') $('goal').value = 'out';
      previousRoute = location.hash;
    }
    render();
  };
  if (!host.hidden) window.updateGuide();
  new ResizeObserver(draw).observe($('plot'));
})();
