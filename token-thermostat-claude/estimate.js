import software from './activities/software.js';
import people from './activities/people.js';
import judgment from './activities/judgment.js';
import work from './activities/work.js';

export const levels = [
  { level: 1, name: 'Simple', target: 15, example: 'Find an email or look up a date.' },
  { level: 2, name: 'Straightforward', target: 25, example: 'Proofread a letter or pull names from a spreadsheet.' },
  { level: 3, name: 'Average', target: 30, example: 'Summarize a document or draft a client update.' },
  { level: 4, name: 'Demanding', target: 45, example: 'Analyze attorney performance or design a dashboard.' },
  { level: 5, name: 'Complex', target: 60, example: 'Reconcile conflicting evidence for a court filing.' },
].map((level, index) => ({
  ...level,
  examples: [
    ['Find an email', 'Look up a date', 'Check a filing date in a docket'],
    ['Proofread a letter', 'Pull names from a spreadsheet', 'Format a complaint from approved text'],
    ['Summarize a document', 'Draft a client update', 'Prepare a witness interview checklist'],
    ['Design an email triage system', 'Prepare a summary judgment motion', 'Analyze attorney performance'],
    ['Draft a Supreme Court brief', 'Plan a zero-downtime database migration', 'Reconcile conflicting evidence for a court filing'],
  ][index],
}));

const lookup = /\b(?:find\w*|search\w*|locat\w*|retriev\w*|look(?:ing)? (?:up|for)|pull\w* up)\b/;
const dashboard = /\bdashboards?\b/;
const extract = /\b(?:extract\w*|list(?:s|ed|ing)?|cop(?:y|ies|ied|ying)|pull\w*|collect\w*|transcrib\w*|count(?:s|ed|ing)?)\b/;
const analyze = /\b(?:analy[sz]\w*|evaluat\w*|assess\w*|interpret\w*|diagnos\w*|compar\w*|benchmark\w*)\b/;
const create = /\b(?:build\w*|design\w*|draft\w*|creat\w*|develop\w*|make|making|made|prototyp\w*)\b/;
const data = /\b(?:data|spreadsheets?|metrics?|performance|trends?|results?|figures?)\b/;
const tools = /\b(?:dashboards?|applications?|apps?|workflows?|automations?|strateg(?:y|ies))\b/;
const synthesize = /\b(?:reconcil\w*|synthesi[sz]\w*|trade ?offs?|pros and cons|root cause|competing arguments)\b/;
const majorStakes = /\b(?:court filings?|fil(?:e|ing) (?:a |the )?(?:motion|pleading|lawsuit|brief)|production deployment|high stakes|irreversible|final approval|legally binding|legal strategy)\b/;

function describeAction(text) {
  if ((lookup.test(text) || /\b(?:get(?:ting)?|pull\w*)\b/.test(text)) && /\b(?:e ?mails?|inbox|messages?|attachments?)\b/.test(text)) {
    return { level: 1, task: 'Find an email' };
  }
  if (dashboard.test(text) && (create.test(text) || data.test(text))) {
    return { level: 4, task: 'Build a business dashboard' };
  }
  if (create.test(text) && tools.test(text)) {
    return { level: 4 };
  }
  if (analyze.test(text) && data.test(text)) {
    const task = /\bfinancial\b/.test(text) ? 'Analyze financial information' : undefined;
    return { level: 4, task };
  }
  if (synthesize.test(text)) return { level: 4, task: 'Research multiple sources' };
  if (lookup.test(text) && /\b(?:facts?|dates?|names?|numbers?|figures?)\b/.test(text)) {
    return { level: 1, task: 'Look up a fact' };
  }
  if (extract.test(text)) {
    const task = /\b(?:deadlines?|dates?)\b/.test(text) ? 'Extract dates and deadlines' : undefined;
    return { level: 2, task };
  }
  if (/\b(?:clean\w*|standardiz\w*|format\w*)\b/.test(text) && data.test(text)) {
    return { level: 2, task: 'Clean spreadsheet data' };
  }
  if (/\b(?:proofread\w*|typos?|spell ?check\w*)\b/.test(text)) {
    return { level: 2, task: 'Proofread a document' };
  }
  if (/\b(?:summariz\w*|condens\w*|recap\w*)\b/.test(text)) {
    const task = /\b(?:e ?mails?|thread)\b/.test(text) ? 'Summarize an email thread' : 'Summarize a document';
    return { level: 3, task };
  }
  if (create.test(text) && /\b(?:client update|professional letter)\b/.test(text)) {
    return { level: 3, task: 'Draft a professional letter' };
  }
  return {};
}

function describeIntent(raw) {
  const text = raw.toLowerCase().replace(/[‐‑–—-]/g, ' ');
  const clauses = text.split(/\s*;\s*|,\s*(?:and\s+)?|\s+(?:and(?: then)?|then)\s+/);
  return clauses.reduce((hardest, clause) => {
    let intent = describeAction(clause);
    if (!intent.level && clauses.length > 1) {
      const match = matchTasks(clause).find(({ rank }) => rank > 14);
      if (match) {
        const { target } = taskTarget(match.t, scenarioDefaults);
        intent = { level: nearestLevel(target).level, task: match.t.name };
      }
    }
    return (intent.level ?? 0) > (hardest.level ?? 0) ? intent : hardest;
  }, {});
}

function nearestLevel(target) {
  return levels.reduce((nearest, entry) =>
    Math.abs(entry.target - target) < Math.abs(nearest.target - target) ? entry : nearest,
  levels[2]);
}

function estimateLegacy(text) {
  const description = text.trim();
  if (!description) return null;

  const intent = describeIntent(description);
  const normalized = description.toLowerCase().replace(/[‐‑–—-]/g, ' ');
  const scenario = inferScenario(description);
  if (majorStakes.test(normalized)) return levels[4];

  let index = (intent.level ?? 3) - 1;
  if (intent.level === undefined) {
    // Require more than a bare one-word match before applying catalog ratings.
    const match = matchTasks(description).find(({ rank }) => rank > 14);
    if (match) {
      const { target } = taskTarget(match.t, { ...scenarioDefaults, ...scenario });
      index = nearestLevel(target).level - 1;
    } else if (scenario.complexity === 2) {
      index = 3;
    }
  } else if (scenario.complexity === 2 || scenario.volume === 2) {
    index += 1;
  }
  if (scenario.stakes === 2) index = Math.max(index, 3);
  return levels[Math.min(index, levels.length - 1)];
}

const normalize = text => text.toLowerCase().replace(/\be[‐‑–—-]mail/g, 'email')
  .replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();
const requestText = text => normalize(text)
  .replace(/^(?:(?:please|help me|i need to|i want to|can you|could you) )+/, '')
  .replace(/ (?:for me|please|today)$/, '');
const slug = text => normalize(text).replaceAll(' ', '-');

export const activities = [
  ...catalog.map(task => ({ ...task, level: estimateLegacy(task.name).level })),
  ...[...software, ...people, ...judgment, ...work].flatMap(([group, tasks]) =>
    tasks.map(([level, name, aliases]) => ({
      id: `${slug(group)}/${slug(name)}`,
      name,
      level,
      group,
      keywords: aliases.split('|').map(alias => alias.trim()).filter(Boolean),
    }))),
];

const exactTitles = new Map(activities.map(task => [normalize(task.name), task]));
const exactAliases = new Map();
for (const task of activities) {
  if (typeof task.id === 'number') continue;
  for (const alias of task.keywords) {
    const key = normalize(alias);
    if (!exactAliases.has(key)) exactAliases.set(key, task);
    else if (exactAliases.get(key) !== task) exactAliases.set(key, null);
  }
}
const stopWords = new Set('a an and are about by can do for from how i in is it me my of on our please that the this through to up we what with would you your'.split(' '));
const stem = word => word.length <= 4 ? word : word.replace(/ies$/, 'y').replace(/(?:ing|ed|s)$/, '');
const meaningful = phrase => phrase.split(' ').filter(word => word && !stopWords.has(word));
function operation(text) {
  const [verb = ''] = meaningful(text);
  if (/^(?:find|locat|search|retriev|look|spot)/.test(verb)) return 'lookup';
  if (/^(?:analy[sz]|evaluat|assess|interpret|compar)/.test(verb)) return 'analysis';
  if (/^(?:writ|draft|creat|design|develop|build)/.test(verb)) return 'create';
  if (/^(?:rewrit|revis|edit|rephras|simplif)/.test(verb)) return 'revise';
  return '';
}
const indexPhrase = phrase => {
  const text = normalize(phrase);
  return { text, words: text.split(' '), terms: meaningful(text).map(stem) };
};
const activityIndex = activities.map(task => ({
  task,
  phrases: [task.name, ...task.keywords].map(indexPhrase),
  group: indexPhrase(task.group),
  operation: operation(normalize(task.name)),
}));

const semanticTopics = {
  coding: ['coding and refactoring', 'web and interface development'],
  'software development': ['coding and refactoring', 'web and interface development'],
  'write code': ['coding and refactoring', 'code scoped feature', 'write script'],
  'write a script': ['coding and refactoring', 'script'],
  hr: ['employee relations', 'workplace conflict', 'hr'],
  'hr issues': ['employee relations', 'workplace conflict', 'hr'],
  'human resources': ['employee relations', 'workplace conflict', 'hr'],
  'human resource issues': ['employee relations', 'workplace conflict', 'hr'],
  intuition: ['gut check', 'intuition', 'discomfort'],
  intuitive: ['gut check', 'intuition', 'discomfort'],
  'trust my gut': ['gut check', 'intuition', 'discomfort'],
  'does this seem off': ['gut check', 'something feels off'],
  judgment: ['judgment', 'evaluate competing arguments'],
  judgement: ['judgment', 'evaluate competing arguments'],
  legal: ['legal research', 'legal strategy'],
  'people problems': ['workplace conflict', 'difficult conversation'],
  'emotional intelligence': ['emotional intelligence', 'empathy'],
  morale: ['team engagement', 'team culture', 'team feedback'],
  subtext: ['reading tone and subtext'],
  'read the room': ['reading tone and subtext', 'subtext', 'emotional intelligence'],
  'reading the room': ['reading tone and subtext', 'subtext', 'emotional intelligence'],
  'read between the lines': ['subtext', 'interpret vague response'],
  spreadsheet: ['spreadsheet'],
  design: ['design'],
  'performance review': ['performance review'],
  recruiting: ['recruiting'],
  scheduling: ['meeting schedule', 'calendar', 'schedule coordination'],
  marketing: ['campaign', 'brand identity', 'marketing'],
  'compare candidate resumes': ['candidate qualifications', 'finalist comparison'],
  java: ['coding and refactoring', 'programming'],
  python: ['coding and refactoring', 'unit test'],
};

const softwareTopics = new Set(['coding', 'software development', 'write code', 'write a script', 'java', 'python']);
const softwareGroups = new Set(software.map(([group]) => group));
const peopleTopics = new Set(['hr', 'hr issues', 'human resources', 'human resource issues']);
const peopleGroups = new Set(people.map(([group]) => group));
const topicPhrases = Object.entries(semanticTopics).filter(([topic]) => topic.split(' ').length >= 3);

function phraseScore(phrase, query, title) {
  if (query.text === phrase.text) return title ? 1000 : 800;
  if (query.words.length === 1) {
    if (phrase.words.includes(query.text)) return title ? 400 : 320;
    return query.text.length >= 3 && phrase.words.some(word => word.startsWith(query.text)) ? (title ? 260 : 220) : 0;
  }
  if (` ${phrase.text} `.includes(` ${query.text} `)) return title ? 540 : 510;
  const prefixStart = phrase.words.findIndex((_, start) =>
    query.words.every((word, i) => i === query.words.length - 1
      ? phrase.words[start + i]?.startsWith(word)
      : phrase.words[start + i] === word));
  if (prefixStart !== -1) return title ? 355 : 330;
  if (phrase.terms.length >= 2 && ` ${query.text} `.includes(` ${phrase.text} `)) {
    return 570 + Math.min(phrase.terms.length, 10) * 5;
  }
  const overlap = phrase.terms.filter(term => query.terms.has(term)).length;
  if (overlap < 2) return 0;
  const phraseCoverage = overlap / phrase.terms.length;
  const queryCoverage = overlap / query.terms.size;
  if (phraseCoverage < 0.5 || queryCoverage < 0.4) return 0;
  return 100 + 100 * phraseCoverage + 100 * queryCoverage + 10 * overlap;
}

function indexedMatches(raw, group = '') {
  const text = requestText(raw);
  let entries = activityIndex;
  if (group) entries = entries.filter(entry => entry.task.group === group);
  else if (softwareTopics.has(text)) entries = entries.filter(entry => softwareGroups.has(entry.task.group));
  else if (peopleTopics.has(text)) entries = entries.filter(entry => peopleGroups.has(entry.task.group));
  if (!text) return entries.map(({ task }) => ({ task, score: 0 }));

  const toQuery = phrase => {
    const indexed = indexPhrase(phrase);
    return { ...indexed, terms: new Set(indexed.terms) };
  };
  const query = toQuery(text);
  const requestedOperation = operation(text);
  const relatedPhrases = Object.hasOwn(semanticTopics, text) ? semanticTopics[text] :
    topicPhrases.find(([topic]) => ` ${text} `.includes(` ${topic} `))?.[1] ?? [];
  const aliases = relatedPhrases.map(toQuery);
  return entries.map(({ task, phrases, group, operation }) => {
    let score = 0;
    for (const [position, phrase] of phrases.entries()) {
      score = Math.max(score, phraseScore(phrase, query, position === 0));
      for (const alias of aliases) {
        score = Math.max(score, 0.6 * phraseScore(phrase, alias, position === 0));
      }
    }
    score = Math.max(score, 0.35 * phraseScore(group, query, false));
    for (const alias of aliases) score = Math.max(score, 0.25 * phraseScore(group, alias, false));
    if (score < 800 && requestedOperation && operation && requestedOperation !== operation) {
      score *= 0.55;
    }
    return { task, score };
  }).filter(match => match.score > 0).sort((a, b) => b.score - a.score);
}

export function searchActivities(text, group = '') {
  return indexedMatches(text, group).map(({ task }) => task);
}

// Broad task categories are useful intent cues even when the catalog has no exact paraphrase.
const demanding = /\b(?:read between the lines|subtext|what (?:is|was) .+ really saying|how will .+ land|at odds|difficult conversation|harassment complaint|compensation plan|debug\w* .{0,25}race condition|billing realization)\b/;
const complex = /\b(?:zero downtime|workplace retaliation)\b/;
const build = /\b(?:build|design|creat|develop|implement|automat)\w*\b|\bset up\b/;
const mail = /\b(?:e ?mails?|inbox|mailbox|incoming mail)\b/;
const triage = /\b(?:triage|rout\w*|prioriti[sz]\w*|sort\w*)\b/;
const workflow = /\b(?:system|workflow|automat\w*|pipeline|assistant|agent|rules?)\b/;
const prepareFiling = /\b(?:draft|prepar|writ|compos|fil|revis)\w*\b/;
const appellateCourt = /\b(?:supreme court|appellate|appeal|amicus|certiorari)\b/;
const simpleLookup = /\b(?:find|look up|locate|retriev\w*|search\w* for)\b/;
const lowRiskLookup = /\b(?:typo|pto polic(?:y|ies)|opening hours|phone number|contact details)\b/;

const splitActions = description => description.toLowerCase()
  .split(/\s*;\s*|,\s*(?:and\s+|then\s+)?|\s+(?:and(?: then)?|then)\s+/)
  .map(requestText).filter(Boolean);

function expandedIntent(description, clauses = splitActions(description)) {
  let strongest;
  const matches = indexedMatches(description);
  for (const clause of clauses) {
    const action = describeAction(clause);
    if (action.level === 1) continue;

    const clauseMatches = clauses.length === 1 ? matches : indexedMatches(clause);
    const strongMatch = clauseMatches.find(({ score }) => score >= 550)?.task;
    let level = strongMatch?.level;
    if (prepareFiling.test(clause) && appellateCourt.test(clause) && /\b(?:brief|petition)\b/.test(clause)) {
      level = 5;
    } else if (prepareFiling.test(clause) && /\bsummary judgment\b/.test(clause)) {
      level = Math.max(level ?? 0, 4);
    } else if (build.test(clause) && mail.test(clause) && triage.test(clause) && workflow.test(clause)) {
      level = Math.max(level ?? 0, 4);
    } else if (complex.test(clause)) level = 5;
    else if (demanding.test(clause)) level = Math.max(level ?? 0, 4);
    else if (simpleLookup.test(clause) && lowRiskLookup.test(clause)) level = 1;
    if (level && (!strongest || level > strongest.level)) strongest = { level, task: strongMatch };
  }
  return { strongest, matches };
}

export function suggestTasks(text) {
  if (!text.trim()) return [];
  const exact = exactActivity(text);
  const legacy = describeIntent(text);
  const { strongest, matches } = expandedIntent(text);
  const legacyTask = legacy.task && exactTitles.get(normalize(legacy.task));
  const suggested = strongest?.level > (legacy.level ?? 0) ? strongest.task : legacyTask;
  return [...new Set([exact, suggested, ...matches.map(({ task }) => task)].filter(Boolean))].slice(0, 5);
}

function exactActivity(text) {
  const normalized = normalize(text);
  const request = requestText(text);
  return exactTitles.get(normalized) ?? exactAliases.get(normalized) ??
    exactTitles.get(request) ?? exactAliases.get(request);
}

export function estimateTask(text) {
  const description = text.trim();
  if (!description) return null;
  const normalized = requestText(description);
  const exact = exactActivity(description);
  if (exact) return levels[exact.level - 1];
  if (Object.hasOwn(semanticTopics, normalized)) return levels[2];

  const clauses = splitActions(description);
  if (clauses.length === 1 && describeAction(clauses[0]).task === 'Find an email') return levels[0];
  const legacy = estimateLegacy(description);
  const { strongest } = expandedIntent(description, clauses);
  if (!strongest) return legacy;
  if (simpleLookup.test(normalized) && lowRiskLookup.test(normalized) && strongest.level === 1) return levels[0];
  return levels[Math.max(legacy.level, strongest.level) - 1];
}
