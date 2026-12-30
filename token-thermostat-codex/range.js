// Token Thermostat 2.0 • shared local activity matcher and provisional AA v5.1 ranges
(()=>{
const software = [
  ['Coding & refactoring', [
    [1, 'Trace where a function is called', 'find function callers|trace call sites|locate function usage'],
    [1, 'Check which package version is installed', 'inspect package version|check dependency version|find installed library version'],
    [2, 'Correct a typo in a code comment or string', 'fix a typo in code|correct misspelling in source text|proofread code comments'],
    [2, 'Extract repeated code into a helper', 'factor out helper|remove duplicated code|extract shared function'],
    [2, 'Add input validation to a small function', 'validate function input|guard invalid arguments|add parameter checks'],
    [2, 'Convert callbacks to async and await', 'modernize async callback|replace promise callback|use async await'],
    [3, 'Implement a bounded feature from a spec', 'code scoped feature|implement ticket requirement|build specified behavior'],
    [3, 'Refactor a module behind its public interface', 'restructure module internals|refactor without api change|preserve public behavior'],
    [3, 'Add pagination to a collection endpoint', 'implement api pagination|page through results|add limit and offset'],
    [3, 'Make a parser handle optional fields', 'support optional parser fields|parse missing properties|handle nullable input'],
    [3, 'Replace a deprecated library call', 'remove deprecated api|update obsolete method|modernize library usage'],
    [3, 'Add types to a loosely typed module', 'type existing module|tighten type annotations|convert javascript typescript'],
    [4, 'Design a backward-compatible API change', 'evolve api contract safely|plan compatible endpoint change|version api response'],
    [4, 'Untangle a circular dependency', 'break import cycle|resolve circular imports|map dependency loop'],
    [4, 'Restructure a large module into clear layers', 'split monolithic module|separate code responsibilities|design module boundaries'],
    [4, 'Plan a safe migration from one framework API', 'framework api migration plan|map framework upgrade changes|replace legacy framework interface'],
    [4, 'Reduce allocations in a hot code path', 'optimize allocation-heavy code|profile object churn|lower hot path memory use'],
    [4, 'Design a plugin interface for independent extensions', 'define plugin contract|design extension points|create modular plugin api'],
    [5, 'Redesign a core service without breaking consumers', 'rearchitect shared service|replace core implementation safely|multi-client service redesign'],
    [5, 'Plan a cross-package language migration', 'migrate packages to new language|coordinate codebase conversion|stage repository-wide language switch'],
    [5, 'Split a tightly coupled system into deployable services', 'decompose coupled application|plan service boundaries|separate release units'],
    [5, 'Design a versioned API transition across clients', 'coordinate api version rollout|migrate many api consumers|plan multi-client contract transition'],
  ]],
  ['Debugging & tests', [
    [1, 'Read a stack trace to find the failing line', 'locate stack trace failure|identify exception line|read runtime traceback'],
    [1, 'Check whether a test is being discovered', 'verify test discovery|find skipped test file|inspect test runner selection'],
    [2, 'Reproduce a bug with a minimal input', 'make minimal reproduction|isolate failing input|shrink bug case'],
    [2, 'Add a regression test for a fixed defect', 'write bug regression test|prevent issue returning|cover prior failure'],
    [2, 'Test empty and boundary values', 'check edge case inputs|test zero and blank values|exercise boundary conditions'],
    [2, 'Replace a flaky wait with a deterministic check', 'remove timing-dependent test|fix flaky asynchronous assertion|wait for observable state'],
    [3, 'Trace a failure through the request lifecycle', 'follow request failure|debug end to end request|inspect middleware path'],
    [3, 'Build unit tests around a module contract', 'cover module behavior|write isolated unit tests|test function contract|write unit tests for a Python function|test Python helper behavior'],
    [3, 'Mock an external dependency in a test', 'stub remote service|fake api dependency|isolate network call tests'],
    [3, 'Find the first commit that introduced a regression', 'bisect regression commit|trace bug introduction|narrow failing change history'],
    [3, 'Add coverage for permission-denied behavior', 'test forbidden response|cover access denial|assert unauthorized operation handling'],
    [3, 'Test retry behavior after a transient error', 'verify retry policy|test temporary service failure|cover backoff handling'],
    [4, 'Diagnose an intermittent production-only defect', 'investigate rare live bug|analyze nonreproducible failure|trace production-only issue'],
    [4, 'Design a test matrix for a complex state machine', 'cover state transition combinations|plan stateful test cases|test lifecycle branches'],
    [4, 'Find a race condition across concurrent requests', 'debug request race|identify shared state timing bug|analyze concurrency failure|debug a race condition|track intermittent concurrent update bug'],
    [4, 'Build a reliable integration test environment', 'stabilize integration test setup|design test service dependencies|make integration tests repeatable'],
    [4, 'Analyze why a test suite slows over time', 'profile growing test suite|find slow test bottlenecks|reduce test runtime'],
    [4, 'Verify data consistency across asynchronous jobs', 'test background job consistency|trace eventual state mismatch|check async task ordering'],
    [5, 'Investigate a data-loss incident across services', 'trace missing records across systems|analyze multi-service data loss|reconstruct incident data flow'],
    [5, 'Design failure-injection tests for a distributed system', 'plan chaos test scenarios|simulate dependency outages|test distributed recovery paths'],
    [5, 'Reconstruct a race across queues and database writes', 'debug queue database ordering|trace concurrent job corruption|analyze cross-system timing defect'],
    [5, 'Validate recovery after a partial deployment failure', 'test rollback after partial rollout|verify mixed-version recovery|exercise interrupted release recovery'],
  ]],
  ['Web & interface development', [
    [1, 'Find a typo in project documentation', 'find a typo in the README|correct README spelling mistake|spot documentation typo'],
    [1, 'Check an asset path served from the public folder', 'verify public asset url|find static file route|check browser asset path'],
    [2, 'Add a responsive layout breakpoint', 'add mobile breakpoint|adjust responsive css|fit layout to small screens'],
    [2, 'Wire a button to an existing page action', 'connect button handler|add click behavior|hook up interface control'],
    [2, 'Show an inline message when a form is invalid', 'display form validation error|add field feedback|surface invalid input message'],
    [2, 'Make a dialog close with the Escape key', 'support escape dialog close|keyboard dismiss modal|add escape key handler'],
    [3, 'Build a searchable list with empty states', 'implement filterable list|add list search|show no results message'],
    [3, 'Create a multi-step form that preserves entries', 'build step form|retain values between screens|implement wizard form'],
    [3, 'Add accessible labels and keyboard navigation', 'improve keyboard accessibility|label interface controls|support tab navigation'],
    [3, 'Connect a page to a JSON API', 'fetch api data in browser|render remote json|wire frontend to endpoint'],
    [3, 'Add loading and error states to a data view', 'show pending state|handle frontend fetch errors|render request status'],
    [3, 'Build a small interactive chart view', 'create browser chart|visualize values in interface|add interactive graph'],
    [3, 'Refactor a React component for clarity', 'refactor my React component|simplify an existing React component|make a bounded React component change while preserving behavior'],
    [4, 'Improve page performance on a slow device', 'optimize mobile page speed|profile frontend rendering|reduce client load time'],
    [4, 'Design an accessible drag-and-drop interaction', 'plan keyboard accessible dragging|build reorder interaction accessibly|support pointer and keyboard move'],
    [4, 'Implement route-level access checks in a web app', 'guard protected pages|enforce frontend route permissions|add authenticated route handling'],
    [4, 'Build a robust client-side cache for page data', 'design browser data cache|avoid duplicate api requests|manage stale page data'],
    [4, 'Coordinate a frontend migration with gradual adoption', 'stage interface framework migration|support old and new frontend|plan incremental client rewrite'],
    [5, 'Design a resilient web app for offline use', 'plan offline-first browser architecture|support offline editing and sync|design reconnect behavior'],
    [5, 'Rebuild a large interface while keeping routes stable', 'replace frontend incrementally|preserve deep links during redesign|migrate large app interface'],
    [5, 'Design secure rendering for user-supplied rich content', 'sanitize rich text rendering|prevent unsafe html display|secure user content pipeline'],
    [5, 'Plan a multi-region web experience with consistent state', 'architect global web application|coordinate regional user state|design cross-region interface consistency'],
  ]],
  ['Data & databases', [
    [1, 'Inspect the columns in a database table', 'list table columns|check schema fields|view database table structure'],
    [1, 'Count records matching a simple condition', 'count filtered rows|query matching records|check database row total'],
    [2, 'Write a query that filters and sorts records', 'compose select where order query|sort filtered database results|write basic sql query'],
    [2, 'Add an index for a frequent lookup', 'create lookup index|index common query field|speed up exact-match search'],
    [2, 'Normalize inconsistent date values in a dataset', 'standardize date formats|clean mixed date fields|parse inconsistent timestamps'],
    [2, 'Import a small CSV with column checks', 'load csv safely|validate columns before import|ingest delimited file'],
    [3, 'Model relationships for a new data feature', 'design relational tables|map entity relationships|plan feature schema'],
    [3, 'Write a query that joins several related tables', 'join related tables|combine relational records|build multi-table sql query'],
    [3, 'Build a repeatable database migration', 'write schema migration|version database change|make migration reversible'],
    [3, 'Deduplicate records using a defined matching rule', 'remove duplicate rows safely|match similar records|identify duplicate database entries'],
    [3, 'Aggregate events into daily metrics', 'group event data by day|calculate daily counts|roll up event records'],
    [3, 'Validate incoming data against a schema', 'check payload schema|reject malformed records|enforce data shape'],
    [4, 'Tune a slow query using its execution plan', 'analyze query plan|optimize expensive sql|reduce database query latency'],
    [4, 'Design a schema migration with minimal downtime', 'online schema change plan|migrate tables without outage|stage database alteration'],
    [4, 'Reconcile conflicting records across data sources', 'resolve source data conflicts|compare mismatched records|reconcile integrated datasets'],
    [4, 'Plan retention and archival for a growing dataset', 'design data lifecycle policy|archive old database records|manage table growth'],
    [4, 'Model audit history for mutable business records', 'store record change history|design audit trail tables|track database revisions'],
    [4, 'Design a reliable pipeline for late-arriving events', 'handle delayed event data|build late data pipeline|reprocess out-of-order records'],
    [5, 'Plan a zero-downtime migration of a large database', 'move large database without outage|stage production data migration|coordinate database cutover|design a database migration with zero downtime|plan zero downtime schema change'],
    [5, 'Design recovery for corruption across replicated stores', 'recover replicated data corruption|plan multi-store restore|reconcile damaged database replicas'],
    [5, 'Rebuild an analytics model with changing source schemas', 'adapt warehouse model to evolving feeds|redesign analytics ingestion|handle breaking upstream data changes'],
    [5, 'Design privacy-aware retention across connected datasets', 'coordinate deletion across data stores|plan privacy lifecycle for linked data|retain only permitted records'],
  ]],
  ['Infrastructure & releases', [
    [1, 'Check which local script starts the app', 'find app start command|locate development script|inspect package run scripts'],
    [1, 'Read the build output for the first error', 'locate first build failure|inspect compiler output|find build error message'],
    [2, 'Add a health endpoint to a small service', 'create service health route|expose readiness status|add basic health check'],
    [2, 'Pin a dependency to a known compatible version', 'lock package version|constrain dependency release|avoid floating dependency'],
    [2, 'Add environment variable validation at startup', 'check required config variables|fail on missing environment setting|validate runtime configuration'],
    [2, 'Update a build script for a renamed command', 'fix package build command|adjust script after rename|update task runner entry'],
    [3, 'Configure a continuous integration test job', 'add ci test workflow|run checks on pull requests|configure automated build job'],
    [3, 'Package an app into a reproducible container', 'write container build recipe|create reproducible image|containerize service'],
    [3, 'Add structured logs with request identifiers', 'include correlation ids in logs|emit structured application events|trace requests in logs'],
    [3, 'Set up a staging release with smoke checks', 'deploy to staging environment|add post-deploy smoke test|verify staging rollout'],
    [3, 'Configure a cache for generated static assets', 'cache static build output|set asset cache headers|improve static delivery'],
    [3, 'Automate a database backup and restore check', 'schedule database backup verification|test backup restoration|validate saved database copies'],
    [4, 'Design a staged rollout with automatic rollback signals', 'plan progressive delivery|define rollback thresholds|release behind health gates'],
    [4, 'Investigate a deployment that works only on one host', 'debug host-specific release|compare production machine environments|find deployment configuration drift'],
    [4, 'Reduce build time across a multi-package repository', 'speed up monorepo builds|cache shared compilation work|optimize package build graph'],
    [4, 'Plan secret rotation without interrupting services', 'rotate application credentials safely|stage secret replacement|avoid downtime during credential change'],
    [4, 'Design monitoring for a critical background worker', 'instrument queue worker health|alert on stuck jobs|monitor async processor reliability'],
    [4, 'Separate configuration for test and production environments', 'isolate deployment configuration|prevent environment setting leakage|manage per-stage runtime config'],
    [5, 'Plan a region-by-region platform migration with rollback', 'coordinate global infrastructure cutover|stage regional system migration|prepare multi-region rollback'],
    [5, 'Recover a release after a failed partial infrastructure change', 'restore service after incomplete rollout|repair interrupted infrastructure update|recover mixed deployment state'],
    [5, 'Design disaster recovery across application and data layers', 'coordinate full stack recovery plan|restore app and database together|design cross-layer continuity'],
    [5, 'Move a production platform with strict availability needs', 'replatform high availability service|coordinate zero downtime infrastructure move|plan complex production cutover'],
  ]],
  ['AI & automation', [
    [4, 'Create an email triage system', 'build an inbox triage workflow|design automated email routing|set up email triage rules|automate inbox prioritization'],
    [1, 'Find where a prompt template is stored', 'locate prompt file|search prompt template|find assistant instruction source'],
    [1, 'Check which model an automation calls', 'inspect model setting|identify automation provider|find configured inference model'],
    [2, 'Add a clear output format to an existing prompt', 'specify prompt response shape|add structured output instruction|request consistent result format'],
    [2, 'Turn a repeated manual step into a small script', 'automate repetitive command|write a simple helper script|script routine task'],
    [2, 'Add a confirmation step before an automation writes', 'require approval before update|add write confirmation|gate automated record changes'],
    [2, 'Parse a model response into validated fields', 'extract structured response fields|validate generated json|parse assistant output'],
    [3, 'Build a retrieval step over a small document set', 'search local documents for context|implement bounded document retrieval|add source lookup to assistant'],
    [3, 'Create a prompt test set with expected outcomes', 'write prompt evaluation cases|compare assistant responses|test instruction behavior'],
    [3, 'Connect an assistant to a read-only data tool', 'wire model to lookup tool|add safe query integration|enable read only assistant action'],
    [3, 'Add retries and timeouts to an automation flow', 'handle tool timeouts|retry temporary automation failures|set bounded operation timeout'],
    [3, 'Build a small classifier for incoming requests', 'sort requests automatically|implement text classification|route messages by category'],
    [3, 'Log automation decisions for later review', 'record workflow decisions|add audit events to automation|capture model action rationale'],
    [4, 'Design evaluations for an assistant with multiple tools', 'test tool selection accuracy|evaluate multi-tool assistant|measure correct action routing'],
    [4, 'Reduce unsupported answers with source-grounded retrieval', 'improve grounded response quality|trace claims to retrieved passages|reduce unverified assistant responses'],
    [4, 'Design human review for uncertain automation results', 'route low confidence cases for review|set human escalation thresholds|add exception approval queue'],
    [4, 'Analyze cost and latency across an AI workflow', 'profile model workflow expense|measure agent latency|compare inference cost by stage'],
    [4, 'Build a safe fallback when a model call fails', 'design model outage fallback|handle failed inference request|degrade assistant service gracefully'],
    [4, 'Separate tool permissions by workflow role', 'scope automation tool access|design least privilege agent roles|limit tools per workflow step'],
    [4, 'Build a test harness for agent handoffs', 'test agent handoff behavior|verify delegated output contracts|exercise workflow transfer cases'],
    [5, 'Evaluate an AI workflow before a high-impact release', 'assess consequential automation readiness|test high stakes assistant release|verify model system safety gates'],
    [5, 'Migrate a production assistant without losing traceability', 'replace deployed assistant architecture|preserve audit links during migration|transition live agent platform safely'],
    [5, 'Design resilient automation across several external services', 'coordinate multi-api workflow recovery|plan cross-provider automation resilience|handle partial external tool outages'],
  ]],
];
;
const people = [
  ['Recruiting & hiring', [
    [1, 'Find the approved job description', 'job description|role profile|position summary'],
    [1, 'Check the interview schedule', 'interview calendar|candidate schedule|panel times'],
    [1, 'Look up the hiring approval status', 'headcount approval|requisition status|open role approval'],
    [1, 'Locate the candidate application', 'resume|application file|candidate record'],
    [2, 'Organize interview panel availability', 'panel availability|interview slots|schedule coordination'],
    [3, 'Draft a new job description from approved role needs', 'write a job description|write job description|create role profile|new position description'],
    [2, 'Prepare a standard interview packet', 'interview materials|candidate packet|panel packet'],
    [2, 'Check application materials for completeness', 'application checklist|missing resume|candidate documents'],
    [3, 'Draft a role-specific interview guide', 'interview questions|structured interview|hiring guide'],
    [3, 'Write a candidate status update', 'candidate follow-up|applicant update|recruiting email'],
    [3, 'Prepare an offer letter from approved terms', 'offer letter|employment offer|approved offer terms'],
    [3, 'Summarize interview feedback by job criteria', 'interview debrief|panel feedback|job criteria summary'],
    [4, 'Compare finalists against stated role requirements', 'finalist comparison|candidate qualifications|job requirements'],
    [4, 'Plan a search for a hard-to-fill role', 'talent sourcing plan|difficult vacancy|recruiting strategy'],
    [4, 'Review a hiring process for inconsistent steps', 'selection process review|hiring consistency|process audit'],
    [4, 'Assess reference-check questions for relevance', 'reference check|reference questions|job-related inquiry'],
    [5, 'Plan a response to a disputed hiring decision', 'hiring complaint|selection dispute|candidate challenge'],
    [5, 'Review a proposed selection process for legal risk', 'selection risk|employment law review|hiring compliance'],
    [5, 'Resolve conflicting finalist evidence for human review', 'conflicting references|candidate evidence|finalist concerns'],
    [5, 'Plan a sensitive executive search transition', 'executive search|confidential recruitment|leadership hire'],
    [1, 'Verify the posted application deadline', 'application due date|posting deadline|closing date'],
    [2, 'Refresh a recruiting tracker with confirmed updates', 'candidate tracker|applicant spreadsheet|recruiting log']
  ]],
  ['Onboarding & training', [
    [1, 'Find the new-hire checklist', 'onboarding checklist|new employee steps|starter checklist'],
    [1, 'Look up the orientation location and time', 'orientation details|first day schedule|new hire location'],
    [1, 'Locate the current training calendar', 'learning calendar|course schedule|training dates'],
    [1, 'Check whether required training is recorded', 'training completion|course status|learning record'],
    [2, 'Update an onboarding checklist from approved steps', 'onboarding list edit|starter tasks|first week checklist'],
    [2, 'Assemble role-specific first-week materials', 'welcome materials|role onboarding|first week packet'],
    [2, 'Organize training attendance records', 'attendance log|course roster|training records'],
    [2, 'Format a training resource list', 'learning resources|course links|training catalog'],
    [3, 'Draft a first-week welcome plan', 'welcome plan|new starter agenda|first week schedule'],
    [3, 'Write instructions for a routine workplace process', 'how-to guide|employee instructions|process training'],
    [3, 'Create a short refresher lesson from approved policy', 'policy refresher|microlearning|staff training lesson'],
    [3, 'Prepare a role transition knowledge checklist', 'knowledge transfer|handover checklist|role transition'],
    [4, 'Design a training path for a new role', 'role learning path|training curriculum|skills development'],
    [4, 'Diagnose recurring onboarding delays', 'onboarding bottlenecks|new hire delays|process diagnosis'],
    [4, 'Evaluate whether a training program meets its goals', 'training evaluation|learning outcomes|course effectiveness'],
    [4, 'Plan support for a team adopting a new procedure', 'change training|procedure rollout|staff adoption'],
    [5, 'Plan a response to a serious training safety gap', 'safety training gap|critical skills|workplace risk training'],
    [5, 'Review mandatory training controls after a compliance failure', 'compliance training failure|mandatory learning|control review'],
    [5, 'Plan a sensitive return-to-work learning accommodation', 'return to work training|individual accommodation|access needs'],
    [5, 'Resolve conflicting accounts of training completion', 'training record conflict|completion dispute|learning evidence'],
    [1, 'Find the policy acknowledgment form', 'policy signoff|acknowledgment form|employee receipt'],
    [2, 'Prepare a course feedback form from approved questions', 'training survey|course evaluation form|learner feedback']
  ]],
  ['Performance & feedback', [
    [1, 'Find the current review form', 'performance review form|appraisal template|review document'],
    [1, 'Look up the review cycle dates', 'appraisal dates|review period|performance calendar'],
    [1, 'Locate the approved role expectations', 'job expectations|competency guide|role standards'],
    [1, 'Check whether a review was submitted', 'review submission|appraisal status|performance record'],
    [2, 'Organize review documents by employee and cycle', 'review files|appraisal records|cycle folders'],
    [2, 'Update a performance goal tracker with agreed goals', 'goal tracker|employee objectives|review goals'],
    [2, 'Prepare a standard check-in agenda', 'one-on-one agenda|manager check in|manager check-in topics'],
    [2, 'Format feedback notes for a review meeting', 'feedback notes|review preparation|manager notes'],
    [3, 'Draft a balanced performance review from documented facts', 'annual review|performance appraisal|documented feedback'],
    [3, 'Write a coaching plan for a missed work expectation', 'coaching plan|performance support|expectation follow-up'],
    [3, 'Prepare recognition language tied to specific contributions', 'employee recognition|specific praise|contribution note'],
    [3, 'Summarize agreed goals and follow-up dates', 'review recap|goal summary|check in follow-up'],
    [4, 'Assess a pattern of missed expectations from records', 'performance pattern|documented concerns|work quality review'],
    [4, 'Plan coaching steps for recurring underperformance', 'underperformance coaching|manager intervention|improvement steps'],
    [4, 'Reconcile differing manager feedback before a review', 'conflicting feedback|review calibration|manager comments'],
    [4, 'Draft a performance improvement plan from documented expectations', 'PIP|performance improvement plan|formal coaching plan'],
    [5, 'Plan a difficult performance conversation with an employee', 'difficult conversation|prepare for a difficult conversation with an employee|performance meeting|manager coaching'],
    [5, 'Review a proposed formal performance action for consistency', 'performance action review|disciplinary consistency|employment risk'],
    [5, 'Assess disputed review evidence for an impartial human decision', 'review dispute|contested performance facts|impartial assessment'],
    [5, 'Plan support after a high-impact performance breakdown', 'critical performance issue|service breakdown|employee support plan'],
    [1, 'Verify a review meeting time', 'appraisal meeting time|review appointment|manager calendar'],
    [2, 'Extract agreed action items from review notes', 'review actions|performance follow-up tasks|meeting commitments']
  ]],
  ['Compensation & benefits', [
    [1, 'Look up the PTO policy', 'PTO policy|paid time off policy|PTO rules|vacation policy lookup'],
    [1, 'Look up the published leave balance rules', 'leave policy|vacation balance|time off rules'],
    [1, 'Locate the approved salary band for a role', 'pay range|salary band|compensation range'],
    [1, 'Check the benefits contact for a plan question', 'benefits administrator|plan contact|benefits help'],
    [2, 'Organize benefit plan comparison documents', 'plan documents|benefit options|coverage comparison files'],
    [2, 'Update a compensation review tracker with approved figures', 'pay review tracker|salary updates|compensation spreadsheet'],
    [2, 'Prepare a standard benefits enrollment checklist', 'enrollment checklist|benefits steps|employee elections'],
    [2, 'Format a total rewards summary from approved materials', 'rewards summary|benefit overview|compensation handout'],
    [3, 'Draft a benefits change announcement from confirmed terms', 'plan change notice|benefit update|employee announcement'],
    [3, 'Prepare a compensation discussion brief for a manager', 'pay conversation|salary discussion|manager brief'],
    [3, 'Summarize employee benefit options in plain language', 'benefit summary|coverage choices|plan explainer'],
    [3, 'Draft a response to a routine payroll question', 'payroll inquiry|paycheck question|wage response'],
    [4, 'Compare proposed salary ranges with documented role scope', 'salary range review|role leveling|pay structure'],
    [4, 'Design a new compensation plan for human review', 'design a new compensation plan|compensation plan|compensation plan design|new pay program|incentive plan structure'],
    [4, 'Review a compensation proposal for internal consistency', 'pay proposal|compensation alignment|salary consistency'],
    [4, 'Model budget effects of a proposed benefits change', 'benefits cost model|plan cost impact|budget scenario'],
    [5, 'Plan a response to a disputed pay decision', 'pay dispute|compensation complaint|salary decision challenge'],
    [5, 'Review a pay equity concern for appropriate human assessment', 'pay equity concern|compensation fairness|equity review'],
    [5, 'Plan a sensitive benefits response after a life event', 'sensitive benefits issue|leave coverage|life event support'],
    [5, 'Assess a proposed executive compensation change for governance review', 'executive pay|compensation governance|leadership package'],
    [1, 'Look up benefit eligibility rules', 'benefit eligibility|who qualifies for benefits|plan qualification rules'],
    [2, 'Extract confirmed compensation components from a policy', 'pay components|compensation terms|salary policy details']
  ]],
  ['Employee relations & HR', [
    [1, 'Find the bereavement leave rules', 'bereavement leave policy|funeral leave|bereavement time off'],
    [1, 'Look up the HR contact for a workplace concern', 'HR contact|people team|employee relations contact'],
    [1, 'Locate the current complaint reporting procedure', 'reporting channel|complaint procedure|raise a concern'],
    [1, 'Check the status of an HR policy acknowledgment', 'policy receipt|handbook acknowledgment|employee signoff'],
    [2, 'Organize HR case documents by date and type', 'case file organization|HR records|employee relations documents'],
    [2, 'Prepare a neutral intake form from approved questions', 'complaint intake|HR intake form|concern report template'],
    [2, 'Update an employee relations action log with confirmed steps', 'HR action log|case follow-up|confirmed next steps'],
    [2, 'Prepare an employee offboarding checklist', 'offboarding process|employee exit checklist|departure steps'],
    [3, 'Draft a neutral acknowledgment of an employee concern', 'complaint acknowledgment|HR response|concern received'],
    [3, 'Draft questions for a respectful exit interview', 'exit interview questions|departure interview|employee exit feedback'],
    [3, 'Summarize a workplace concern without conclusions', 'HR concern summary|intake summary|employee report recap'],
    [3, 'Prepare a response plan for an employee resignation', 'resignation response|employee gives notice|resignation next steps'],
    [4, 'Plan fair fact gathering for a workplace complaint', 'complaint fact finding|HR investigation plan|workplace inquiry'],
    [4, 'Assess policy options for a recurring team conflict', 'team conflict|employee relations options|workplace resolution'],
    [4, 'Review a proposed HR process for privacy and consistency', 'HR process review|employee privacy|consistent handling'],
    [4, 'Plan a neutral investigation interview sequence', 'investigation interviews|witness sequence|HR interview plan'],
    [5, 'Plan an impartial response to a harassment complaint', 'handle a harassment complaint|harassment complaint|workplace harassment report|harassment investigation'],
    [5, 'Assess retaliation concerns and immediate safeguards for review', 'retaliation concern|employee protection|interim safeguards'],
    [5, 'Assess conflicting accounts of workplace retaliation', 'investigate conflicting accounts of workplace retaliation|retaliation investigation|conflicting retaliation accounts|retaliation allegation review'],
    [5, 'Check disputed overtime claims against time records and shift notes', 'disputed overtime|conflicting timesheets|overtime investigation|compare shift notes with timecards'],
    [1, 'Verify the date a policy took effect', 'policy effective date|HR policy date|handbook revision'],
    [2, 'Extract documented events from an HR chronology', 'HR chronology|case timeline|employee relations events']
  ]],
  ['Leadership & team planning', [
    [1, 'Find the current team roster', 'staff roster|team list|department directory'],
    [1, 'Look up the approved reporting structure', 'organization chart|reporting lines|team structure'],
    [1, 'Locate the next leadership meeting agenda', 'leadership agenda|management meeting|executive meeting topics'],
    [1, 'Check the owner of an agreed team action', 'action owner|team commitment|assigned follow-up'],
    [2, 'Update a team responsibility matrix from approved decisions', 'RACI update|responsibility chart|team ownership'],
    [2, 'Organize team planning notes by decision and owner', 'planning notes|decision log|team meeting records'],
    [2, 'Prepare a routine one-to-one discussion outline', 'leader one on one|staff conversation|manager agenda'],
    [2, 'Format a quarterly team priorities list', 'team priorities|quarterly objectives|planning list'],
    [3, 'Draft a team update from confirmed decisions', 'staff update|team announcement|leadership communication'],
    [3, 'Prepare a succession discussion worksheet', 'succession planning|leadership continuity|role coverage'],
    [3, 'Write a meeting brief for a team structure change', 'reorganization brief|team structure change|manager communication'],
    [3, 'Summarize workload concerns raised by a team', 'capacity concerns|workload summary|staff feedback'],
    [4, 'Assess staffing capacity against committed work', 'staffing capacity|workforce planning|team workload'],
    [4, 'Analyze retention, morale, and turnover patterns', 'employee retention analysis|staff morale trends|turnover analysis'],
    [4, 'Plan leadership coverage for a key role transition', 'leadership transition|coverage plan|continuity planning'],
    [4, 'Reconcile competing team priorities for a human decision', 'priority conflict|team tradeoffs|leadership choices'],
    [5, 'Plan a sensitive communication about a major team change', 'reorganization communication|major change|staffing announcement'],
    [5, 'Assess leadership succession risks for board discussion', 'succession risk|governance discussion|leadership continuity risk'],
    [5, 'Plan a response to a serious team trust breakdown', 'team trust crisis|leadership intervention|workplace repair'],
    [5, 'Review a proposed workforce reduction plan for human impact', 'workforce reduction|staffing reduction|employee impact review'],
    [1, 'Verify the date of the next planning review', 'planning review date|leadership calendar|team review schedule'],
    [2, 'Extract unresolved staffing decisions from meeting notes', 'staffing decisions|open leadership actions|planning decision list']
  ]]
];
;
'use strict';

// Activity suggestions for requests that depend on judgment and communication.
// Rows use [estimated level, task name, search aliases].
const judgmentRows = [
  ['Intuition & gut checks', [
    [1, 'Spot the detail that feels out of place', 'odd detail|does anything stand out|which detail is different'],
    [1, 'Check whether a message sounds unusually abrupt', 'short reply|sounds curt|abrupt message'],
    [2, 'Mark the sentence that weakens the point', 'weak sentence|unclear point|what muddies this'],
    [2, 'Tighten a request that feels too tentative', 'too hesitant|sound more confident|tentative ask'],
    [3, 'Probe a gut feeling and identify what might be off', 'gut check|gut check this draft|something feels off|quick second opinion'],
    [3, 'Flag the parts of a proposal that may confuse people', 'confusing proposal|what will readers question|unclear offer'],
    [4, 'Explain why an exchange feels tense', 'why does this feel tense|underlying tension|read this exchange'],
    [4, 'Find the assumption that makes a plan feel shaky', 'shaky plan|hidden assumption|what feels risky'],
    [5, 'Assess an uneasy client exchange before replying', 'uneasy client email|sensitive client exchange|careful read before reply'],
    [5, 'Weigh whether a troubling signal deserves escalation', 'red flag|should I raise this|concerning signal'],
    [1, 'Tell whether a note sounds rushed', 'rushed note|quickly written|does this feel hurried'],
    [2, 'Make a vague concern more specific', 'vague concern|make concern concrete|clarify what bothers me'],
    [3, 'Sort a list of concerns into likely and minor issues', 'rank concerns|main worries|sort issues by importance'],
    [4, 'Separate evidence from a hunch in a situation', 'fact versus feeling|is this just a hunch|evidence and intuition'],
    [5, 'Evaluate an ambiguous warning without overreading it', 'ambiguous warning|am I reading too much into this|uncertain warning'],
    [1, 'Notice a change in someone’s usual wording', 'change in wording|different tone lately|wording shift'],
    [2, 'Remove a phrase that makes feedback sound dismissive', 'dismissive phrase|soften feedback|sounds condescending'],
    [3, 'Summarize what seems clear and what remains uncertain', 'what is clear here|uncertainties summary|sort out what we know'],
    [4, 'Test whether a reaction fits the facts provided', 'does my reaction fit|sanity check my response|am I overreacting'],
    [5, 'Judge whether to pause before making a consequential reply', 'should I wait to reply|high stakes response|pause before responding'],
    [2, 'Rephrase an instinctive objection as a useful question', 'turn objection into question|ask without accusing|constructive concern'],
    [4, 'Identify what information would resolve a nagging doubt', 'resolve my doubt|what should I check|missing information gut feeling'],
  ]],
  ['Reading tone & subtext', [
    [1, 'Label whether a sentence sounds warm or formal', 'warm or formal|sentence tone|how does this sound'],
    [1, 'Check if a reply reads as annoyed', 'sounds annoyed|is this irritated|annoyed reply'],
    [2, 'Assess whether an email sounds too harsh', 'is my email too harsh|does this sound too harsh|harsh email tone check'],
    [2, 'Make an overly cheerful note sound more neutral', 'too upbeat|tone down enthusiasm|more neutral'],
    [3, 'Summarize the tone of a short conversation', 'conversation tone|how did this exchange go|tone summary'],
    [3, 'Explain what a writer may be implying in a note', 'what are they implying|meaning of this note|what might this note mean'],
    [4, 'Map possible unstated disagreement from the exchange', 'where do they disagree|unstated disagreement|what are they not agreeing on'],
    [4, 'Read an indirect response and map plausible meanings', 'indirect answer|what could this mean|interpret vague response|read between the lines|what is my client really saying'],
    [5, 'Interpret a sensitive message while preserving uncertainty', 'sensitive message meaning|careful subtext read|ambiguous personal email'],
    [5, 'Assess whether a written exchange signals a relationship problem', 'relationship strain at work|is something wrong between us|strained correspondence'],
    [1, 'Check whether a request sounds optional or firm', 'optional or required|how strong is this ask|firm request'],
    [2, 'Make a reminder sound polite without weakening it', 'polite reminder|gentle nudge|courteous follow up'],
    [3, 'Describe how a recipient might hear a difficult sentence', 'how will this land|recipient reaction|how might they take this|how will this land with my team'],
    [4, 'Identify the emotional shift across a message thread', 'tone shift|change in mood|thread emotional arc'],
    [4, 'Separate reported facts from assumptions in a tense exchange', 'facts versus assumptions|what do we know versus infer|check assumptions in this exchange'],
    [1, 'Tell whether a phrase sounds sarcastic', 'sarcasm check|does this sound sarcastic|ironic wording'],
    [2, 'Replace a defensive phrase with a calmer one', 'defensive wording|less defensive|calmer phrasing'],
    [3, 'Suggest a clarifying question for an implied concern', 'what should I ask them|clarifying question|check what they meant'],
    [4, 'Explain how status or context may shape the message', 'power dynamics in message|context and tone|status subtext|emotional intelligence'],
    [5, 'Plan a response to a public misunderstanding across audiences', 'public misunderstanding response|address a misread announcement|respond to confusion across audiences'],
    [2, 'Adjust a follow-up so it does not sound impatient', 'impatient follow up|less pushy check in|patient wording'],
    [4, 'Spot where a polite refusal may be hiding', 'soft no|polite refusal|are they saying no'],
  ]],
  ['Difficult conversations', [
    [1, 'Find a respectful opening for a hard conversation', 'start hard conversation|opening line|difficult talk opener'],
    [1, 'Check whether an apology names the mistake', 'real apology|does apology own it|apology check'],
    [2, 'Make a boundary clear without sounding hostile', 'set a boundary|firm but kind|clear limit'],
    [2, 'Rewrite criticism to focus on the behavior', 'constructive criticism|focus on behavior|less personal feedback'],
    [3, 'Draft a calm reply to a frustrated colleague', 'upset colleague reply|calm response|frustrated coworker'],
    [3, 'Prepare talking points for a difficult check-in', 'hard check in|conversation talking points|sensitive meeting prep'],
    [4, 'Plan how to tell a client about an unexpected setback', 'bad news to client|explain setback|client delay conversation'],
    [4, 'Explore possible tension without assuming its cause', 'workplace conflict|map both sides|conflict next steps|I suspect two of my partners are at odds|possible unstated disagreement'],
    [5, 'Draft a careful message about a serious service failure', 'major service failure|serious client apology|careful failure response'],
    [5, 'Prepare for a conversation where trust may be damaged', 'repair trust conversation|serious breach of trust|difficult trust talk'],
    [1, 'Check whether an apology includes an excuse', 'apology excuse|does this sound defensive|apology wording'],
    [2, 'Turn a heated reply into a composed one', 'heated email|calm down my reply|less reactive'],
    [3, 'Draft a respectful disagreement about a decision', 'disagree respectfully|push back politely|professional disagreement'],
    [4, 'Prepare a tactful way to raise a recurring problem', 'recurring issue conversation|raise a pattern|tactful concern'],
    [5, 'Plan what to say when delivering personally difficult news', 'personally hard news|sensitive news conversation|tell someone difficult news'],
    [1, 'Find a neutral phrase to pause an argument', 'pause argument|de-escalation phrase|cool things down'],
    [2, 'Make a request for change specific and fair', 'ask them to change|specific request|fair behavior request'],
    [3, 'Draft a follow-up after an uncomfortable meeting', 'after difficult meeting|awkward meeting follow up|conversation recap'],
    [4, 'Anticipate concerns before a candid conversation', 'prepare for pushback|likely reactions|hard talk concerns'],
    [5, 'Balance candor and care in a sensitive explanation', 'be honest but kind|sensitive explanation|careful candid message'],
    [2, 'Remove blame from a problem-solving message', 'remove blame|non blaming wording|focus on solution'],
    [4, 'Choose whether to address a conflict now or later', 'when to raise conflict|talk now or wait|timing a hard conversation'],
  ]],
  ['Negotiation & persuasion', [
    [1, 'Identify the main request in an offer', 'what are they asking for|main ask in offer|offer request'],
    [1, 'Check whether a proposal includes a deadline', 'proposal deadline|is there a time limit|offer expiry'],
    [2, 'Make a counterproposal sound collaborative', 'collaborative counteroffer|counterproposal wording|negotiate politely'],
    [2, 'Strengthen a request with one clear reason', 'add a reason|support this ask|persuasive sentence'],
    [3, 'Draft a concise ask for better terms', 'ask for better terms|negotiate terms email|request improved offer'],
    [3, 'Summarize each side’s priorities before a negotiation', 'negotiation priorities|what each side wants|deal priorities summary'],
    [4, 'Find room to trade without giving away the core goal', 'negotiation tradeoffs|concessions strategy|protect core interest'],
    [4, 'Test whether a persuasive pitch answers likely objections', 'pitch objections|skeptical audience|pressure test proposal'],
    [5, 'Assess a high-stakes settlement proposal and its uncertainties', 'settlement offer judgment|evaluate serious proposal|settlement tradeoffs'],
    [5, 'Plan a negotiation when the other side has more leverage', 'uneven leverage negotiation|weaker bargaining position|high stakes negotiation plan'],
    [1, 'Spot the strongest reason in a short pitch', 'best argument|strongest reason|pitch main point'],
    [2, 'Trim an overlong persuasion email', 'shorten pitch email|concise proposal|cut sales language'],
    [3, 'Draft a tactful request for a decision', 'request a decision|move this forward|decision ask'],
    [4, 'Compare a firm opening with a cooperative opening', 'anchor or collaborate|negotiation opening|opening offer styles'],
    [5, 'Weigh the risks of accepting, countering, or walking away', 'accept counter or walk|deal decision|negotiation options'],
    [1, 'Check whether a stated offer is conditional', 'conditional offer|offer conditions|what is this offer based on'],
    [2, 'Replace pressure language with a credible reason to act', 'less pressure|ethical urgency|reason to act'],
    [3, 'Prepare a short case for a proposed change', 'make the case|proposal rationale|pitch a change'],
    [4, 'Identify interests hidden beneath stated positions', 'interests versus positions|underlying negotiation needs|what matters to them'],
    [5, 'Design a persuasive approach that preserves the relationship', 'persuade without damaging relationship|delicate negotiation|relationship first deal'],
    [2, 'Make a concession sound deliberate and bounded', 'bounded concession|give ground carefully|concession wording'],
    [4, 'Find the fairest framing for a difficult counteroffer', 'fair counteroffer|reasonable pushback|counteroffer framing'],
  ]],
  ['Decisions & tradeoffs', [
    [1, 'Identify the decision a note is asking for', 'what decision is needed|decision in this note|identify the choice'],
    [1, 'List the stated options in a short proposal', 'list choices|what are the options|proposal alternatives'],
    [2, 'Clarify a decision question before comparing options', 'clarify decision|what exactly are we choosing|frame the question'],
    [2, 'Turn a vague preference into a usable criterion', 'decision criteria|make preference concrete|what matters most'],
    [3, 'Summarize the pros and cons of two practical choices', 'pros and cons|compare two choices|option summary'],
    [3, 'Draft a short recommendation with its main reason', 'recommendation and reason|brief recommendation|which option and why'],
    [4, 'Compare competing priorities and expose the tradeoffs', 'competing priorities|tradeoff analysis|what do we give up'],
    [4, 'Stress-test a decision against the strongest downside', 'worst case check|skeptical decision review|downside test'],
    [5, 'Evaluate an ambiguous decision with serious consequences', 'high stakes choice|uncertain consequential decision|careful decision analysis'],
    [5, 'Recommend whether to act now or preserve options', 'act now or wait|preserve options|irreversible decision timing'],
    [1, 'Check which option has the earliest deadline', 'earliest deadline option|time limit comparison|which comes first'],
    [2, 'Separate must-haves from nice-to-haves', 'must haves|priority list|essential versus optional'],
    [3, 'Summarize what is known and missing for a choice', 'decision facts and gaps|what do we know|decision information summary'],
    [4, 'Compare a safe choice with a higher-upside choice', 'safe versus upside|risk reward choice|conservative option comparison'],
    [5, 'Weigh a decision when facts and values point different ways', 'facts versus values|hard values decision|conflicting priorities decision'],
    [1, 'Find the stated reason for a recommendation', 'why recommend this|reason for recommendation|stated rationale'],
    [2, 'Rewrite a decision memo so the choice is explicit', 'clear decision memo|state the choice|memo recommendation rewrite'],
    [3, 'Build a simple decision table from stated criteria', 'decision matrix|compare criteria table|option scorecard'],
    [4, 'Identify who bears each cost in a proposed choice', 'who pays the cost|distribution of tradeoffs|affected people'],
    [5, 'Assess whether a decision can be reversed if it goes wrong', 'reversible decision|can we undo this|decision recovery options'],
    [2, 'Turn an indecisive paragraph into a clear choice', 'too many caveats|make a choice clear|decisive wording'],
    [4, 'Find the smallest next step that reduces uncertainty', 'cheap test|small next step|reduce decision uncertainty'],
  ]],
  ['Writing & communication', [
    [1, 'Check whether the main point appears first', 'main point first|lead with the ask|burying the point'],
    [1, 'Find the clearest subject line for a message', 'email subject line|clear subject|subject line suggestion'],
    [2, 'Make a message shorter while keeping its meaning', 'shorten this message|trim wording|make concise'],
    [2, 'Make a request easier to answer', 'clear question|easy to respond|simplify my ask'],
    [3, 'Draft a warm introduction to a new contact', 'intro email|introduce myself|warm introduction'],
    [3, 'Write a concise update for a busy reader', 'brief status update|executive update|quick progress note'],
    [4, 'Shape a complicated explanation for a skeptical audience', 'skeptical reader|explain complex issue|audience focused explanation'],
    [4, 'Organize a nuanced message without losing important caveats', 'keep nuance|complex message structure|preserve qualifications'],
    [5, 'Draft a careful public-facing statement after a serious mistake', 'public apology statement|crisis communication|serious mistake statement'],
    [5, 'Explain a consequential decision to people who may disagree', 'explain unpopular decision|high stakes announcement|audience may object'],
    [1, 'Check whether a message names its next step', 'clear next step|what happens next|message action'],
    [2, 'Make an update sound direct but considerate', 'direct and kind|clear considerate update|balanced wording'],
    [3, 'Turn rough notes into a coherent client update', 'client update from notes|organize rough notes|polished update'],
    [4, 'Adapt one explanation for technical and nontechnical readers', 'two audiences|technical and simple explanation|explain for different audiences'],
    [5, 'Communicate uncertainty without undermining justified confidence', 'explain uncertainty|confident but careful|uncertain findings message'],
    [1, 'Spot jargon that a general reader may miss', 'jargon check|technical jargon|words readers may not know'],
    [2, 'Rewrite a paragraph in plain English', 'rewrite this paragraph in plain English|plain language rewrite|simplify this paragraph'],
    [3, 'Draft a tactful note declining an invitation or request', 'polite decline|say no kindly|decline request email'],
    [4, 'Balance empathy, facts, and a firm limit in a message', 'empathy and boundaries|kind but firm note|balance facts and care'],
    [5, 'Review a sensitive announcement for likely misreadings', 'sensitive announcement review|how could this be misread|careful message review'],
    [2, 'Replace abstract wording with concrete language', 'make it specific|less abstract|concrete wording'],
    [4, 'Choose what to explain and what to leave out for clarity', 'what to include|simplify without omitting|communication priorities'],
  ]],
];

const judgment = judgmentRows;
;
const work = [
  ['Legal research & casework', [
    [2, 'Format a complaint from approved text', 'format an approved complaint|apply a complaint template to approved text'],
    [4, 'Prepare a summary judgment motion', 'draft a motion for summary judgment|draft a summary judgment motion|prepare a summary judgment filing'],
    [5, 'Draft a Supreme Court brief', 'write a US Supreme Court brief|draft an appellate brief|prepare a Supreme Court merits brief'],
    [1, 'Check a filing date in a docket', 'court docket date|filing date lookup|recorded docket date'],
    [1, 'Find a rule in a supplied court guide', 'court rule lookup|local rule search|court guide reference'],
    [1, 'Locate a cited case in a research folder', 'find cited case|case citation lookup|locate authority'],
    [1, 'Retrieve a recorded hearing time', 'hearing time lookup|court calendar time|hearing schedule'],
    [2, 'Proofread a case chronology', 'case timeline proofreading|chronology typo check|edit event timeline'],
    [2, 'Extract exhibit labels from an index', 'exhibit label list|extract exhibit numbers|index exhibit names'],
    [2, 'Format a deposition question outline', 'deposition outline formatting|format examination questions|organize deposition outline'],
    [2, 'Revise headings in a research outline', 'research outline headings|edit memo headings|organize legal outline'],
    [3, 'Summarize a hearing transcript', 'hearing transcript recap|summarize court testimony|transcript key points'],
    [3, 'Draft a neutral case status note', 'case status note|matter progress summary|draft status update'],
    [3, 'Prepare a witness interview checklist', 'witness interview checklist|interview preparation list|witness questions checklist'],
    [3, 'Outline a document review protocol', 'document review steps|review protocol outline|records review procedure'],
    [4, 'Compare two interpretations of a rule', 'compare rule interpretations|analyze rule language|rule application alternatives'],
    [4, 'Map evidence to disputed timeline events', 'evidence timeline mapping|match records to events|timeline evidence chart'],
    [4, 'Assess gaps in a draft case theory', 'case theory gap review|evaluate factual theory|case narrative weaknesses'],
    [4, 'Design a privilege review workflow', 'privilege screening workflow|design review process|review escalation design'],
    [5, 'Reconcile conflicting dates across case records', 'reconcile record dates|conflicting chronology sources|case date discrepancy analysis'],
    [5, 'Synthesize a multi-source procedural history', 'procedural history synthesis|combine docket and correspondence|case history reconstruction'],
    [5, 'Evaluate competing readings of a contract clause', 'competing contract readings|clause interpretation comparison|contract language analysis'],
    [5, 'Build a source-traced case decision brief', 'case decision brief|multi-source legal briefing|trace evidence to recommendation'],
    [4, 'Design a deposition exhibit sequence', 'deposition exhibit order|plan exhibit sequence|visual testimony sequence'],
    [5, 'Reconstruct document lineage across drafts', 'draft lineage reconstruction|compare document history|trace revisions across files']
  ]],
  ['Firm operations & billing', [
    [1, 'Look up an office meeting room', 'meeting room availability|office room lookup|conference room schedule'],
    [1, 'Find a vendor contact in a directory', 'vendor contact lookup|find supplier phone|directory contact search'],
    [1, 'Check the status of a submitted invoice', 'invoice status lookup|check invoice processing|vendor bill status'],
    [1, 'Locate the current office supply order form', 'office order form|find supply request|office purchasing template'],
    [2, 'Standardize matter code formatting in a list', 'matter code cleanup|format matter numbers|normalize billing codes'],
    [2, 'Sort meeting action items by owner', 'sort action items|meeting follow-up owners|organize task list'],
    [2, 'Correct invoice line descriptions', 'edit invoice descriptions|invoice wording cleanup|revise billing line text'],
    [2, 'Prepare a new hire equipment checklist', 'new hire equipment list|onboarding hardware checklist|staff setup checklist'],
    [3, 'Summarize unbilled time by team', 'unbilled time summary|team billing recap|timekeeper hours overview'],
    [3, 'Draft a weekly operations update', 'weekly office update|operations summary draft|firm status bulletin'],
    [3, 'Prepare a client intake handoff summary', 'intake handoff summary|new inquiry briefing|lead intake recap'],
    [3, 'Create a recurring meeting agenda', 'recurring meeting agenda|weekly practice group agenda|agenda draft'],
    [4, 'Analyze attorney performance trends in a dashboard', 'attorney performance dashboard|lawyer metrics analysis|performance trend visualization'],
    [4, 'Design an intake routing decision tree', 'intake routing flowchart|lead assignment decision tree|design intake triage'],
    [4, 'Analyze attorney billing realization', 'analyze billing realization by attorney|compare billed fees with worked value|attorney realization rate'],
    [4, 'Model staffing coverage for upcoming leave', 'leave coverage planning|staff schedule scenario|workload coverage model'],
    [5, 'Reconcile billed time against approved adjustments', 'reconcile invoice adjustments|compare billing approvals and entries|billing variance investigation'],
    [5, 'Trace an intake conversion drop across reports', 'intake conversion analysis|reconcile lead funnel reports|conversion decline investigation'],
    [5, 'Evaluate staffing and capacity across practice groups', 'firm capacity assessment|practice group workload synthesis|staffing demand analysis'],
    [5, 'Reconstruct an invoice review history from records', 'invoice approval history|rebuild billing review timeline|trace invoice comments'],
    [4, 'Design a document production quality checklist', 'production quality checklist|document delivery controls|design records production review'],
    [5, 'Analyze tradeoffs of merging practices', 'merger tradeoff analysis|help me think through the tradeoffs of merging practices|practice combination assessment']
  ]],
  ['Finance & business planning', [
    [1, 'Look up a monthly budget category total', 'budget category lookup|monthly expense total|find budget line amount'],
    [1, 'Find a renewal date in a vendor schedule', 'vendor renewal date|contract renewal lookup|subscription end date'],
    [1, 'Check a department expense limit', 'department spending limit|expense cap lookup|budget threshold check'],
    [1, 'Retrieve the latest sales tax rate table', 'sales tax table lookup|find tax rate|rate schedule reference'],
    [2, 'Categorize transactions in a sample ledger', 'categorize ledger items|transaction coding cleanup|sort sample expenses'],
    [2, 'Update assumptions in a budget worksheet', 'edit budget assumptions|revise forecast inputs|change planning spreadsheet'],
    [2, 'Format a cash flow table for review', 'cash flow table formatting|format finance worksheet|clean cash forecast layout'],
    [2, 'Extract vendor costs from purchase records', 'vendor cost extraction|list purchase amounts|collect supplier charges'],
    [3, 'Summarize monthly expense variances', 'monthly expense variance recap|budget variance summary|expense change overview'],
    [3, 'Draft a quarterly planning memo', 'quarterly plan memo|business planning draft|write planning overview'],
    [3, 'Prepare a revenue forecast assumptions note', 'revenue assumptions summary|forecast note|sales projection explanation'],
    [3, 'Compare planned and actual spending', 'planned actual spending summary|budget versus actual recap|spending comparison note'],
    [4, 'Evaluate pricing options for a new service', 'service pricing analysis|compare pricing models|new offering price options'],
    [4, 'Build a scenario model for cash reserves', 'cash reserve scenario model|liquidity planning spreadsheet|model reserve options'],
    [4, 'Analyze client concentration by revenue share', 'revenue concentration analysis|customer share metrics|client mix assessment'],
    [4, 'Design a performance dashboard for business units', 'business unit dashboard design|division KPI visualization|department metrics dashboard'],
    [5, 'Reconcile forecast assumptions across business plans', 'reconcile financial forecasts|compare planning assumptions|cross-plan projection conflicts'],
    [5, 'Assess the impact of multiple cost scenarios', 'multiple cost scenario analysis|evaluate expense alternatives|cost sensitivity assessment'],
    [5, 'Synthesize market, staffing and revenue signals', 'business outlook synthesis|combine market and revenue data|multi-source planning analysis'],
    [5, 'Build a decision brief for a major investment', 'investment decision brief|capital allocation analysis|multi-source investment review'],
    [4, 'Stress test a yearly operating budget', 'annual budget stress test|test budget sensitivity|operating plan downside cases'],
    [5, 'Reconstruct margin changes from source reports', 'margin change reconstruction|trace profitability shifts|reconcile margin reports']
  ]],
  ['Creative work & design', [
    [1, 'Find a brand color in a style guide', 'brand color lookup|style guide color code|find palette reference'],
    [1, 'Locate a saved design asset', 'find design asset|locate brand image|search creative files'],
    [1, 'Check image dimensions for a layout', 'image dimension lookup|check graphic size|asset pixel dimensions'],
    [1, 'Retrieve a campaign tagline from notes', 'campaign tagline search|find slogan in notes|retrieve creative phrase'],
    [2, 'Trim a creative brief to a word limit', 'shorten creative brief|edit brief word count|condense design request'],
    [2, 'Organize feedback comments by screen', 'sort design comments|group feedback by page|organize interface notes'],
    [2, 'Revise image captions for consistency', 'edit image captions|caption consistency check|polish gallery labels'],
    [2, 'Format a storyboard panel list', 'storyboard panel formatting|organize scene list|format visual outline'],
    [3, 'Draft a creative brief for a campaign', 'campaign creative brief|write design brief|brand project brief'],
    [3, 'Summarize feedback from a design review', 'design critique summary|review comments recap|creative feedback digest'],
    [3, 'Prepare a visual concept presentation outline', 'concept presentation outline|design pitch structure|visual proposal slides'],
    [3, 'Create a photo shoot preparation list', 'photo shoot checklist|prepare image session|photography planning list'],
    [4, 'Develop visual directions for a new identity', 'brand identity directions|visual concept development|design route exploration'],
    [4, 'Design a responsive event page concept', 'responsive event page concept|web layout design|event landing page wireframe'],
    [4, 'Evaluate poster layouts for readability', 'poster layout assessment|compare graphic hierarchy|print design legibility'],
    [4, 'Create a data graphic for a public report', 'report infographic design|visualize report data|design information graphic'],
    [5, 'Synthesize audience research into a design system', 'audience research design synthesis|multi-source design system|research driven style guide'],
    [5, 'Develop a campaign concept across formats', 'cross-format campaign concept|multi-channel creative direction|integrated campaign design'],
    [5, 'Reconcile brand rules with accessibility needs', 'brand accessibility reconciliation|accessible visual design review|contrast and brand constraints'],
    [5, 'Build an evidence-based portfolio narrative', 'portfolio story development|synthesize project outcomes|design work case study'],
    [4, 'Design a reusable slide template system', 'presentation template system|slide master design|reusable deck components'],
    [5, 'Create a visual brief from scattered stakeholder notes', 'stakeholder notes design brief|combine creative requirements|multi-source visual brief']
  ]],
  ['Personal life & travel', [
    [1, 'Look up a museum opening time', 'museum hours lookup|check attraction schedule|find gallery opening time'],
    [1, 'Find a saved hotel confirmation', 'hotel booking confirmation|locate lodging email|find reservation details'],
    [1, 'Check a local transit fare', 'transit fare lookup|bus ticket price|train fare information'],
    [1, 'Retrieve a packing list from notes', 'find packing list|travel checklist lookup|retrieve trip notes'],
    [2, 'Update a household grocery list', 'edit grocery list|add shopping items|revise household list'],
    [2, 'Sort family calendar events by date', 'sort family calendar|organize upcoming events|order household schedule'],
    [2, 'Edit a weekend packing checklist', 'weekend bag checklist|update packing items|revise travel packing list'],
    [2, 'Organize hobby supplies by project', 'sort hobby materials|categorize craft supplies|organize project equipment'],
    [3, 'Plan a family vacation itinerary', 'plan a family trip|family trip itinerary|plan a family vacation'],
    [3, 'Summarize household maintenance tasks', 'home maintenance task recap|household repairs summary|organize upkeep notes'],
    [3, 'Plan a family meal rotation', 'family meal plan|weekly dinner schedule|meal rotation draft'],
    [3, 'Create a reading plan for a long book', 'reading schedule|book chapter plan|set reading milestones'],
    [4, 'Compare travel routes with time and cost tradeoffs', 'route time cost comparison|travel option analysis|compare ways to get there'],
    [4, 'Design a household project sequence', 'home project timeline|plan renovation steps|household work sequence'],
    [4, 'Plan a hobby learning path with milestones', 'hobby skill roadmap|learning milestones plan|sequence practice projects'],
    [4, 'Build a trip budget across multiple stops', 'multi stop trip budget|travel cost planning|estimate vacation expenses'],
    [5, 'Reconcile family travel details across reservations', 'reconcile trip bookings|combine family reservation details|travel itinerary conflict check'],
    [5, 'Plan accessible travel with changing constraints', 'accessible trip planning|travel options with mobility needs|multi-constraint vacation plan'],
    [5, 'Synthesize household priorities into a yearly plan', 'annual household planning|combine family goals and tasks|yearly home priorities'],
    [5, 'Coordinate a multi-household family gathering plan', 'family gathering coordination|multi-family event planning|reconcile guest travel and schedule'],
    [4, 'Design a seasonal home maintenance calendar', 'seasonal upkeep calendar|yearly home care schedule|maintenance plan design'],
    [5, 'Compare long-term hobby and travel budget choices', 'hobby travel spending tradeoffs|compare personal budget options|multi-year leisure plan']
  ]],
  ['Research & learning', [
    [1, 'Look up a term in a reference glossary', 'glossary term lookup|find definition in reference|search learning glossary'],
    [1, 'Find the publication date of an article', 'article publication date|research source date lookup|check when study appeared'],
    [1, 'Locate a chapter in a course reading list', 'course chapter lookup|find assigned reading|reading list reference'],
    [1, 'Retrieve a saved note on a research topic', 'find topic note|search research notes|retrieve study note'],
    [2, 'Extract key terms from a lecture transcript', 'lecture keyword extraction|list transcript concepts|pull terms from class notes'],
    [2, 'Organize citations by publication year', 'sort citations by date|arrange bibliography chronology|order sources by year'],
    [2, 'Clean formatting in a reading log', 'reading log cleanup|format study tracker|standardize book notes'],
    [2, 'Convert rough notes into question cards', 'make study question cards|turn notes into flashcards|organize revision prompts'],
    [3, 'Summarize a research article for discussion', 'article discussion summary|research paper recap|study findings overview'],
    [3, 'Draft a book club discussion guide', 'book group questions|reading discussion guide|draft literature prompts'],
    [3, 'Prepare a lesson outline from supplied material', 'lesson outline draft|organize teaching notes|course session plan'],
    [3, 'Create a weekly language practice plan', 'language study schedule|weekly practice routine|foreign language learning plan'],
    [4, 'Compare methods used in several studies', 'compare research methods|study design analysis|evaluate methodology differences'],
    [4, 'Design a self-study curriculum from course catalogs', 'self study curriculum design|sequence online courses|build independent learning plan'],
    [4, 'Evaluate evidence quality across review articles', 'review article evidence assessment|compare literature review quality|research synthesis critique'],
    [4, 'Build a concept map from technical readings', 'technical reading concept map|connect concepts across papers|design learning diagram'],
    [5, 'Synthesize a field overview from diverse sources', 'field overview synthesis|combine books papers and lectures|multi-source subject survey'],
    [5, 'Reconcile conflicting findings in a research set', 'resolve study result conflicts|compare contradictory findings|research evidence reconciliation'],
    [5, 'Develop a long-term learning roadmap across goals', 'multi-goal learning roadmap|long range study plan|combine skill development objectives'],
    [5, 'Assess uncertainty in a body of published evidence', 'research uncertainty assessment|evaluate evidence limitations|synthesize study caveats'],
    [4, 'Design a spaced repetition plan for an exam', 'exam spaced repetition schedule|memory practice design|plan review intervals'],
    [5, 'Build a source-linked literature review outline', 'literature review structure|map citations to themes|research outline with sources']
  ]]
];
;

const levels = [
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

const activities = [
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

function searchActivities(text, group = '') {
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

function suggestTasks(text) {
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

function estimateTask(text) {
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
const presets=[[15,20,30],[25,35,40],[30,40,46],[45,55,61],[56,61,65]];
const rules=[
[/appellate brief|supreme court|litigation strategy|novel legal|appeal brief/,[58,63,65]],
[/dispositive|summary judgment|court filing|draft.*(?:motion|legal brief)|write.*brief for court/,[56,61,65]],
[/case law|legal research|controlling authorit|research.*precedent/,[54,60,65]],
[/compensation|partner economics/,[48,55,61]],
[/negotiat|crisis|sensitive dispute|settlement offer/,[52,59,63]],
[/demand letter|redline|deposition/,[45,55,61]],
[/architectur|zero downtime|legacy migration/,[57,62,65]],
[/cross file|multi file|across .*files|multiple services/,[52,59,63]],
[/debug|fix.*bug|root cause/,[45,53,59]],
[/dashboard|design.*workflow|research.*sources/,[45,55,61]],
[/unit test|test suite/,[35,45,50]],
[/summari[sz].*(contract|agreement|lease)/,[40,50,56]],
[/summari[sz].*(thread|chain)|analy[sz].*email/,[40,48,55]],
[/summari[sz]|meeting notes|action items/,[30,40,46]],
[/triage|check.*inbox|check.*e ?mail|sort.*mail/,[25,30,35]],
[/schedul|calendar invite/,[30,35,42]],
[/acknowledg|thank you|confirm receipt/,[25,35,40]],
[/draft.*(?:email|letter|reply)|write.*(?:email|letter|reply)|respond to.*mail|client update/,[35,42,48]],
[/change.*(?:colou?r|font)|typo/,[20,30,40]],
[/proofread|spell check/,[25,35,45]],
[/(?:find|locate|retrieve|look up|search for).*?(?:email|attachment|date|message)/,[15,20,30]]
];
function profile(raw='',level=3,manual=null){
 const q=activeRequest(raw);
 const parts=activeClauses(raw);
 level=Math.max(1,Math.min(5,Number(level)||3));
 let [min,opt,max]=presets[level-1],reason='Difficulty preset',confidence='high',estimatedLevel=level;
 if(raw.trim()){
 const ranges=parts.map(part=>{
 const context=contextualIntent(part);
 const simple=/^(?:please )?(?:proofread|fix typos|format |locate |find .*email|look up )/.test(part)&&!/(?:strategy|reconcile|analy|assess|advise)/.test(part);
 const rule=simple?[/./,/find|locate|look up/.test(part)?presets[0]:[25,35,45]]:rules.find(([re])=>re.test(part));
 const match=exactActivity(part);
 const candidate=indexedMatches(part)[0];
 const vague=!/\s/.test(part)&&!match;
 const known=!vague&&Boolean(context||rule||match||candidate?.score>=550);
 const base=context?.values||rule?.[1]||presets[(match?.level||estimateTask(part)?.level||level)-1];
 const factors=[/diagnos|debug|reason|prove|root cause/,/ambiguous|conflict|uncertain|competing/,/reconcil|synthesi|multiple sources|across documents/,/statut|litigat|fiduciary|regulatory/,/exact|verbatim|pinpoint|reconcile/,/multi.week|hundreds|lengthy|large repo/,/across apps|integrat|automat|orchestrat/,/novel|unprecedented|invent/];
 const weight=factors.reduce((a,re,i)=>a+(re.test(part)?[20,15,15,15,10,10,10,5][i]:0),0);
 const bump=simple||match||context?0:weight>=45?5:weight>=25?3:0;
 return {values:base.map(n=>Math.min(65,n+bump)),level:context?.level||estimateTask(part)?.level||level,
  confidence:known?(context||match?'high':'medium'):'low',
  reason:vague?'Broad estimate · add details':context?.reason||match?.name||(rule?'Task pattern':candidate?.score>=550?'Similar to '+candidate.task.name:'Broad estimate · add details')};
 });
 const best=ranges.sort((a,b)=>b.values[1]-a.values[1])[0];
 if(best){[min,opt,max]=best.values;reason=best.reason;confidence=ranges.some(r=>r.confidence==='low')?'low':best.confidence;estimatedLevel=best.level}
 else{[min,opt,max]=presets[2];reason='No clear positive request · add details';confidence='low';estimatedLevel=3}
 if(confidence==='low' && !/add details/.test(reason)) reason+=' · clarify remaining work';
 }
 if(manual!==null){opt=manual;min=Math.max(0,opt-5);max=Math.min(100,opt+5);reason='Manual target';confidence='high';estimatedLevel=level}
 const review=estimatedLevel===1?'':/court|appellate brief|legal|contract|settlement|litigat|motion|pleading|lease|counsel|\bappeal\b/.test(q)?'Verify sources with counsel.':/payroll|financial|medical|\btax(?:es)?\b|deploy|send |payment|compensation/.test(q)?'Human review before action.':'';
 return {min,opt,max,open:max===65&&manual===null,reason,review,confidence,level:estimatedLevel,tier:1+[20,30,40,50,56,62].filter(n=>opt>=n).length};
}
function paint(node,p,score,rows=[]){
 node.replaceChildren();
 if(!p)return;
 const line=document.createElement('div');
 line.style.cssText='display:flex;justify-content:space-evenly;gap:6px;text-align:center;margin:8px auto;font:500 12px/1.4 system-ui';
 for(const [key,value] of [['Minimum',p.min],['Optimal',p.opt],['Maximum',p.max+(p.open?'+':'')]]){
 const item=document.createElement('div');item.textContent=key;
 const n=document.createElement('strong');n.style.cssText='display:block;font-size:21px;font-variant-numeric:tabular-nums;'+(key==='Optimal'?'color:var(--aqua,var(--task,inherit))':'');n.textContent=value;item.append(n);line.append(item);
 }
 const note=document.createElement('div');note.style.cssText='font:12px/1.45 system-ui;text-align:center;opacity:.9;overflow-wrap:anywhere';
 note.textContent='Estimated · Tier '+p.tier+'/7 · '+p.reason+'. '+(p.open?'Ceiling unknown. ':score>p.max?'Above range · check cost before stepping up. ':'Maximum marks likely diminishing returns. ')+p.review;
 if(score==null){
 const candidate=rows.filter(r=>r.score>=p.min&&r.score<p.opt&&r.cost>0&&!['none','persistent'].includes(r.e)).sort((a,b)=>a.cost-b.cost)[0];
 if(candidate)note.textContent+=' Below optimum, within range: '+candidate.name+' · '+(candidate.effort||candidate.e)+' ('+candidate.score+'). Review before use.';
 }
 node.append(line,note);
}
globalThis.ThermoV2={profile,paint,activities,suggestTasks,estimateTask};
})();
