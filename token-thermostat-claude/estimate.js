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
  const text = activeRequest(raw);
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

const splitActions = description => activeRequest(description)
  .split(/\s*;\s*|,\s*(?:and\s+|then\s+)?|\s+(?:and(?: then)?|then)\s+/)
  .map(requestText).filter(Boolean);

function expandedIntent(description, clauses = splitActions(description)) {
  let strongest;
  const matches = indexedMatches(description);
  for (const clause of clauses) {
    const action = describeAction(clause);
    if (action.level === 1 && !contextualIntent(clause)) continue;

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
  const literal = exactActivity(text);
  if(literal) return [literal,...indexedMatches(text).map(({task})=>task).filter(task=>task!==literal)].slice(0,5);
  const request=activeRequest(text);
  if(!request) return [];
  const exact = exactActivity(request);
  const legacy = describeIntent(request);
  const { strongest, matches } = expandedIntent(request);
  const legacyTask = legacy.task && exactTitles.get(normalize(legacy.task));
  const suggested = strongest?.level > (legacy.level ?? 0) ? strongest.task : legacyTask;
  // For multiple positive actions, lead with the hardest requested operation;
  // exact catalog/alias matches retain precedence within that action.
  const clauses=activeClauses(request);
  const hardest=clauses.length>1
    ? clauses.map(clause=>({clause,level:estimateTask(clause)?.level||0}))
      .sort((a,b)=>b.level-a.level)[0] : null;
  const focus=hardest?.clause||request;
  const context=contextualIntent(focus);
  if(context?.reason==='Summarize existing legal material'){
    const summaryTask=exactTitles.get(normalize('Summarize a document'));
    return [summaryTask,...indexedMatches(focus).filter(({task,score})=>score>=300&&/^summari[sz]|^condense|^recap/i.test(task.name)).map(({task})=>task)].filter(Boolean).filter((task,i,a)=>a.indexOf(task)===i).slice(0,5);
  }
  if(context?.reason==='Routine correspondence'){
    const generic=/\b(?:email|reply|response)\b/.test(focus)?exactTitles.get(normalize('Reply to a routine email')):null;
    return [...new Set([exact,generic,...indexedMatches(focus).filter(({task,score})=>score>=300&&task.level<=3&&/email|message|note|reply|correspondence|invitation/i.test(task.name)).map(({task})=>task)].filter(Boolean))].slice(0,5);
  }
  if(context?.level>=4){
    // A specific consequential intent must not be represented by an unrelated
    // low-level lookup. If the catalog has no reliable counterpart, say so.
    const named= context.reason==='Cross-system diagnosis and repair' && /race|concurrent/.test(focus)
      ? exactTitles.get(normalize('Reconstruct a race across queues and database writes'))
      : context.reason==='Technical diagnosis and repair' && /race condition|concurrency/.test(focus)
      ? exactTitles.get(normalize('Find a race condition across concurrent requests'))
      : context.reason==='High-consequence deadline verification'
      ? exactTitles.get(normalize('Extract dates and deadlines'))
      : context.reason==='Analysis and judgment' && /\bfinancial\b/.test(focus)
      ? exactTitles.get(normalize('Analyze financial information'))
      : context.reason==='Consequential correspondence' && /settlement/.test(focus)
      ? exactTitles.get(normalize('Assess a high-stakes settlement proposal and its uncertainties'))
      : null;
    const appropriate=indexedMatches(focus).filter(({task,score})=>score>=300&&task.level>=context.level-1).map(({task})=>task);
    return [...new Set([exact,named,...appropriate].filter(Boolean))].slice(0,5);
  }
  const lead=hardest ? exactActivity(hardest.clause) ||
    (context?.reason==='Communication action; verify before sending' ? exactTitles.get(normalize('Reply to a routine email')) : null) ||
    indexedMatches(hardest.clause).find(({task,score})=>score>=300&&task.level>=hardest.level-1)?.task ||
    indexedMatches(hardest.clause)[0]?.task : null;
  return [...new Set([exact,lead,suggested,...matches.map(({ task }) => task)].filter(Boolean))].slice(0, 5);
}

function exactActivity(text) {
  const normalized = normalize(text);
  const request = requestText(text);
  return exactTitles.get(normalized) ?? exactAliases.get(normalized) ??
    exactTitles.get(request) ?? exactAliases.get(request);
}


// A small, bounded local intent pass. Distinguish the requested operation from
// the subject of a retrieval and from work explicitly excluded by the user.
function activeRequest(raw) {
  return raw.toLowerCase().slice(0,2000).replace(/[’‘]/g,"'")
    .replace(/\be[‐‑–—-]mail\b|\bemial\b|\beamil\b|\be mail\b/g,'email')
    .replace(/\b(?:breif|brieff)\b/g,'brief').replace(/\bdraf\b/g,'draft').replace(/\b(?:anlyze|anlayze)\b/g,'analyze').replace(/\b(?:summrize|sumarize)\b/g,'summarize')
    .replace(/\b(?:dont|don't|do not|never|no need to|no need for|no|without|not)\s+(?!only\b)(?=(?:an? |the )?(?:analy|legal |complex|research|draft|writ|review|audit|find|locat|assess|evaluat|interpret|compar|reconcil|synthes|send|deploy|filing|fil(e|es)|summari|decid|advise|negotia|payment|high stakes))[^;,.!\n]+?(?=\s+(?:but|instead|and (?:then )?(?:draft|write|prepare|analy[sz]e|assess|review|find|locate|reconcile|summarize))\b|[;,.!\n]|$)/g,' ')
    .replace(/[‐‑–—-]/g,' ').trim();
}
function activeClauses(raw) {
  return activeRequest(raw)
    .split(/\s*[;\n.!]\s*|\s+(?:and then|then|and also|but instead|instead|and(?=\s+(?:draft|writ|prepar|analy|assess|evaluat|interpret|build|review|audit|fix|research|summar|compar|reconcil|diagnos|read between|decid|advise|pay|submit|fil[eing]|deploy|send)))\b/i)
    .map(s=>s.trim().replace(/^,+\s*/, '')).filter(Boolean);
}
function contextualIntent(part) {
  const q=part.toLowerCase();
  const simple=/\b(?:simple|routine|quick|brief|short|straightforward|basic|one sentence|two sentence|low stakes|low risk)\b/.test(q);
  const demanding=/\b(?:complex|complicated|difficult|intricate|high stakes|high risk|sensitive|ambiguous|conflicting|contradictory|competing|multi step|multiple sources|several sources|careful judgment|detailed|lengthy|extensive|large|long)\b/.test(q);
  const serious=/\b(?:court filing|legal strategy|production deployment|irreversible|final approval|legally binding|settlement offer|workplace retaliation|financial exposure)\b/.test(q);
  const judgment=/\b(?:review\w*|analy[sz]\w*|assess\w*|evaluat\w*|interpret\w*|diagnos\w*|reconcil\w*|synthesi[sz]\w*|compar\w*|advise|decid\w*|read between the lines|root cause|trade ?offs?)\b/.test(q);
  const mail=/\b(?:emails?|inbox|mailbox|messages?|reply|response|correspondence)\b/.test(q);
  const writing=/\b(?:draft\w*|writ\w*|respond\w*|reply|repl\w*|compos\w*)\b/.test(q);
  const summary=/\b(?:summari[sz]\w*|condens\w*|recap\w*)\b/.test(q);
  const lookup=/^(?:(?:please|can you|could you|help me)\s+)*(?:find\w*|search\w*|locat\w*|retriev\w*|look (?:for|up)|get|pull up)\b/.test(q);
  const filing=/^(?:(?:please|can you|could you|help me)\s+)*(?:fil(?:e|ing)|submit\w*|prepar\w*|draft\w*|writ\w*)\b.*\b(?:court|motion|pleading|lawsuit|legal brief|appeal|tax return)\b/.test(q);
  const consequential=/^(?:(?:please|can you|could you|help me)\s+)*(?:pay|submit\w*|transfer\w*|deploy\w*|send\w*)\b.*\b(?:tax(?:es)?|payment|money|funds|payroll|production|legal notice)\b/.test(q);
  const deployment=/^(?:(?:please|can you|could you|help me)\s+)*deploy\w*\b/.test(q);
  const technicalRepair=/\b(?:debug\w*|diagnos\w*|investigat\w*|inspect\w*|repair\w*|fix\w*|troubleshoot\w*|resolv\w*)\b.*\b(?:race condition|distributed race|race across (?:queues?|services?|threads?|processes?|databases?)|concurrent (?:database )?writes|deadlock|concurrency (?:failure|bug|issue)|distributed (?:failure|incident)|data loss|intermittent production)\b/.test(q);
  const explicitSummary=/^(?:(?:please|can you|could you|help me)\s+)*(?:summari[sz]\w*|condens\w*|recap\w*)\b/.test(q);
  if(technicalRepair){
    const crossSystem=/\b(?:distributed race|race across (?:queues?|services?|processes?|databases?)|concurrent (?:database )?writes)\b/.test(q)&&/\b(?:queues?|databases?|services?|processes?|writes|replicas?)\b/.test(q);
    return crossSystem?{level:5,values:[56,61,65],reason:'Cross-system diagnosis and repair'}:{level:4,values:[45,55,61],reason:'Technical diagnosis and repair'};
  }
  if(explicitSummary && !judgment && /\b(?:court|appellate|litigation|legal brief|appeal)\b/.test(q))
    return {level:3,values:[30,40,46],reason:'Summarize existing legal material'};
  const sendMail=/^(?:(?:please|can you|could you|help me)\s+)*(?:send|forward)\w*\b.*\b(?:emails?|message|reply|response)\b/.test(q);
  if(deployment || consequential || filing && /^(?:(?:please|can you|could you)\s+)*(?:fil(?:e|ing)|submit\w*)\b/.test(q))
    return {level:5,values:[56,61,65],reason:'High-consequence operation'};
  if(filing && !/summary judgment|supreme court|appellate|merits brief/.test(q))
    return {level:4,values:[45,55,61],reason:'Substantive legal or tax preparation'};
  if(lookup && /\b(?:deadline|due date)\b.*\b(?:file|filing|appeal|court|tax return)\b/.test(q))
    return {level:4,values:[45,55,61],reason:'High-consequence deadline verification'};
  if(sendMail) return {level:2,values:[25,35,40],reason:'Communication action; verify before sending'};
  if(lookup && mail && !judgment && !summary && !writing)
    return {level:1,values:[15,20,30],reason:'Retrieval only'};
  if(mail && writing && !/\b(?:triage system|triage workflow|automation|agent|pipeline)\b/.test(q)){
    if(serious || /\b(?:negotiat\w*|settlement|crisis|sensitive dispute)\b/.test(q))
      return {level:4,values:[52,59,63],reason:'Consequential correspondence'};
    if(demanding || judgment || /\b(?:complaint|angry client|dispute)\b/.test(q))
      return {level:4,values:[45,55,61],reason:'Analytical or sensitive correspondence'};
    if(simple || /\b(?:acknowledg\w*|thank you|confirm\w* receipt|confirm\w* a time)\b/.test(q))
      return {level:2,values:[25,30,35],reason:'Routine correspondence'};
  }
  if(mail && summary && !judgment){
    if(demanding) return {level:4,values:[45,55,61],reason:'Complex email or thread summary'};
    if(simple) return {level:2,values:[25,35,40],reason:'Brief email or thread summary'};
  }
  if(judgment && (mail || /\b(?:exposure|risk|evidence|conflict|options|proposals|sources|facts|obligations|contract|agreement|legal|strategy|financial|data)\b/.test(q))){
    if(serious) return {level:5,values:[56,61,65],reason:'High-consequence analysis'};
    if(demanding || mail || /\b(?:reconcil\w*|assess\w*|exposure|risk|contract|agreement|legal)\b/.test(q))
      return {level:4,values:[45,55,61],reason:'Analysis and judgment'};
  }
  return null;
}

export function estimateTask(text) {
  const literal = exactActivity(text);
  if (literal) return levels[literal.level - 1];
  const description = activeRequest(text);
  if (!description) return text.trim() ? levels[2] : null;
  const normalized = requestText(description);
  const exact = exactActivity(description);
  if (exact) return levels[exact.level - 1];
  if (Object.hasOwn(semanticTopics, normalized)) return levels[2];

  const clauses = splitActions(description);
  const contextual = activeClauses(description).map(contextualIntent).filter(Boolean);
  const contextualLevel = Math.max(0,...contextual.map(c=>c.level));
  if (clauses.length === 1 && describeAction(clauses[0]).task === 'Find an email' && contextualLevel <= 1) return levels[0];
  if (contextual.length === 1 && activeClauses(description).length === 1 && contextualLevel <= 3 && contextualLevel >= 2) return levels[contextualLevel-1];
  const legacy = estimateLegacy(description);
  const { strongest } = expandedIntent(description, clauses);
  if (!strongest) return levels[Math.max(legacy.level,contextualLevel)-1];
  if (simpleLookup.test(normalized) && lowRiskLookup.test(normalized) && strongest.level === 1 && contextualLevel <= 1) return levels[0];
  return levels[Math.max(legacy.level, strongest.level, contextualLevel) - 1];
}
