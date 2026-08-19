/* ============================================================================
   The searchable corpus.
   Every record, view, action, setting, report and person below is real data
   observed on the 172.16.15.185 tenant or verified in the ServiceOps code-graph
   inventory (docs/16, docs/i-want-you-to-act-as-a-Technician…). Nothing invented.
   ========================================================================== */

export type Kind =
  | 'request' | 'problem' | 'change' | 'release' | 'task'
  | 'asset' | 'ci' | 'patch' | 'cve' | 'knowledge'
  | 'project' | 'purchase' | 'contract'
  | 'view' | 'action' | 'setting' | 'report' | 'person' | 'module';

export type Group =
  | 'jump' | 'views' | 'records' | 'actions' | 'people'
  | 'reports' | 'knowledge' | 'settings' | 'navigate' | 'ask';

export interface Item {
  id: string;
  kind: Kind;
  /** Record identifier shown as an ID pill (§7.2) */
  ref?: string;
  title: string;
  /** Second line — description, or metadata when absent */
  desc?: string;
  /** Fixed metadata: status, assignee, age (§ row anatomy 3 fixed + 1 adaptive) */
  status?: string;
  statusTone?: 'open' | 'progress' | 'pending' | 'done' | 'closed' | 'critical' | 'high';
  assignee?: string;
  age?: string;
  /** The adaptive 4th field — whatever disambiguates this result set */
  extra?: string;
  /** Sub-type, for multi-table entities (patch spans 12+ OS tables) */
  subtype?: string;
  count?: number;
  route?: string;
  /** Words that should match this item beyond its title */
  keywords?: string[];
  /** Admin destinations carry a docs.motadata.com setup guide */
  setupGuide?: boolean;
  /** Commercial boundary — shown, marked, explained (never silently omitted) */
  licenceGated?: boolean;
  /** Security boundary — never rendered, never acknowledged */
  restricted?: boolean;
  /** Structured filter this row applies, shown as its sub-line */
  filter?: string;
  parent?: string;
}

/* ---------------------------------------------------------------- records */

export const RECORDS: Item[] = [
  { id: 'r1', kind: 'request', ref: 'INC-208', title: 'Request for Vysor Software', status: 'Open', statusTone: 'open', assignee: 'James', age: '9h', extra: 'Adam', keywords: ['vysor', 'software', 'install'] },
  { id: 'r2', kind: 'request', ref: 'INC-209', title: 'Hardware Repair', status: 'In Progress', statusTone: 'progress', assignee: 'Unassigned', age: '3h', extra: 'Jerry', keywords: ['hardware', 'repair'] },
  { id: 'r3', kind: 'request', ref: 'SR-197', title: 'Hardware Repair', status: 'In Progress', statusTone: 'progress', assignee: 'Unassigned', age: '2d', extra: 'Rosy', keywords: ['hardware', 'repair'] },
  { id: 'r4', kind: 'request', ref: 'SR-196', title: 'Hardware Repair', status: 'In Progress', statusTone: 'progress', assignee: 'Unassigned', age: '2d', extra: 'Adam', keywords: ['hardware', 'repair'] },
  { id: 'r5', kind: 'request', ref: 'INC-204', title: 'Laptop not working', status: 'Open', statusTone: 'open', assignee: 'Sakshi Asudhani', age: '1d', extra: 'Stuti', keywords: ['laptop', 'broken', 'not working'] },
  { id: 'r6', kind: 'request', ref: 'SR-201', title: 'Request for New Laptop', status: 'Open', statusTone: 'open', assignee: 'Keya', age: '2d', extra: 'Nirali Kevlani', keywords: ['laptop', 'new'] },
  { id: 'r7', kind: 'request', ref: 'SR-189', title: 'Laptop request', status: 'In Progress', statusTone: 'progress', assignee: 'Yash Gaudani', age: '4d', extra: 'Nirali Kevlani', keywords: ['laptop'] },
  { id: 'r8', kind: 'request', ref: 'INC-199', title: 'Login Failure', status: 'Pending', statusTone: 'pending', assignee: 'Unassigned', age: '2d', extra: 'Adam', keywords: ['login', 'password', 'auth'] },
  { id: 'r9', kind: 'request', ref: 'INC-198', title: 'Login failure', status: 'In Progress', statusTone: 'progress', assignee: 'Unassigned', age: '2d', extra: 'Jerry', keywords: ['login', 'password'] },
  { id: 'r10', kind: 'request', ref: 'INC-194', title: 'Internet is Down', status: 'In Progress', statusTone: 'progress', assignee: 'Adam', age: '2d', extra: 'Jerry', keywords: ['internet', 'network', 'down', 'wifi'] },
  { id: 'r11', kind: 'request', ref: 'INC-186', title: 'Internet Connectivity Issue', status: 'In Progress', statusTone: 'progress', assignee: 'Adam', age: '6d', extra: 'Jerr', keywords: ['internet', 'network', 'connectivity', 'wifi'] },
  { id: 'r12', kind: 'request', ref: 'INC-193', title: 'Need Microsoft Office', status: 'In Progress', statusTone: 'progress', assignee: 'Jerry', age: '2d', extra: 'Jerry', keywords: ['office', 'microsoft', 'software'] },
  { id: 'r13', kind: 'request', ref: 'INC-207', title: 'Need Snagit Software', status: 'Open', statusTone: 'open', assignee: 'Unassigned', age: '9h', extra: 'Jerry', keywords: ['snagit', 'software'] },
  { id: 'r14', kind: 'request', ref: 'INC-187', title: 'Cannot Create KB Article', status: 'Open', statusTone: 'open', assignee: 'Keya', age: '4d', extra: 'Jerry', keywords: ['kb', 'knowledge', 'article'] },
  { id: 'r15', kind: 'request', ref: 'SR-202', title: 'Request for travel reimbursement', status: 'In Progress', statusTone: 'progress', assignee: 'Unassigned', age: '1d', extra: 'stuti', keywords: ['travel', 'reimbursement', 'expense'] },
  { id: 'r16', kind: 'request', ref: 'INC-195', title: 'Critical Bug', status: 'Pending', statusTone: 'pending', assignee: 'Unassigned', age: '2d', extra: 'Jerry', keywords: ['bug', 'critical'] },
  { id: 'r17', kind: 'request', ref: 'INC-210', title: 'jj', status: 'Pending', statusTone: 'pending', assignee: 'Unassigned', age: '2h', extra: 'Jerry', keywords: [] },
  { id: 'r18', kind: 'request', ref: 'SR-205', title: '------', status: 'In Progress', statusTone: 'progress', assignee: 'Unassigned', age: '11h', extra: 'Juli', keywords: [] },
  { id: 'r19', kind: 'task', ref: 'TA-105', title: 'Follow up on Vysor licence', status: 'Open', statusTone: 'open', assignee: 'Yash Gaudani', age: '9h', extra: 'on INC-208', parent: 'INC-208', keywords: ['task', 'vysor'] },

  { id: 'a1', kind: 'asset', ref: 'AST-13', title: 'DESKTOP-5JPPI6F', subtype: 'Hardware', status: 'In Use', statusTone: 'done', assignee: 'Keya', age: '', extra: '172.16.14.111', keywords: ['desktop', 'windows', 'laptop', 'pc', 'machine'] },
  { id: 'a2', kind: 'asset', ref: 'AST-9', title: 'yash-gaudani-Latitude-5420', subtype: 'Hardware', status: 'In Use', statusTone: 'done', assignee: 'Yash Gaudani', extra: '10.97.99.92', keywords: ['dell', 'latitude', 'linux', 'laptop'] },
  { id: 'a3', kind: 'asset', ref: 'AST-7', title: 'PMGs-MacBook.local', subtype: 'Hardware', status: 'In Use', statusTone: 'done', assignee: 'Unassigned', extra: '10.20.41.136', keywords: ['mac', 'macbook', 'apple', 'laptop'] },
  { id: 'a4', kind: 'asset', ref: 'AST-4', title: 'DESKTOP-PMG', subtype: 'Hardware', status: 'In Stock', statusTone: 'open', assignee: 'Unassigned', extra: '10.20.40.72', keywords: ['desktop', 'stock'] },
  { id: 'a5', kind: 'asset', ref: 'AST-2', title: 'localhost.localdomain', subtype: 'Linux Desktop', status: 'In Use', statusTone: 'done', assignee: 'Unassigned', extra: '172.16.12.139', keywords: ['linux', 'localhost'] },

  { id: 'c1', kind: 'ci', ref: 'CI-5', title: 'localhost.localdomain', subtype: 'Linux Desktop', status: 'Operational', statusTone: 'done', extra: 'Agent', keywords: ['ci', 'config item'] },
  { id: 'c2', kind: 'ci', ref: 'CI-8', title: 'hostname', subtype: 'Base CI', status: 'Operational', statusTone: 'done', extra: 'Manual', keywords: ['ci'] },

  { id: 'p1', kind: 'patch', ref: 'PCH-160', title: 'Update for Microsoft Defender Antivirus antimalware platform — KB4052623', subtype: 'Windows', status: 'Unspecified', statusTone: 'closed', extra: '91.92 MB', keywords: ['defender', 'antivirus', 'kb4052623', 'definition', 'malware'] },
  { id: 'p2', kind: 'patch', ref: 'PCH-151', title: '2026-07 Cumulative Update for .NET Framework 3.5, 4.8', subtype: 'Windows', status: 'Critical', statusTone: 'critical', extra: 'Security', keywords: ['dotnet', '.net', 'cumulative', 'framework'] },
  { id: 'p3', kind: 'patch', ref: 'PCH-168', title: 'demo1', subtype: 'Windows', status: 'Critical', statusTone: 'critical', extra: 'Tools', keywords: ['demo'] },
  { id: 'p4', kind: 'patch', ref: 'PCH-88', title: 'ClamAV definition update', subtype: 'Ubuntu', status: 'Low', statusTone: 'done', extra: 'Third Party', keywords: ['clamav', 'defender', 'antivirus', 'definition'] },

  { id: 'v1', kind: 'cve', ref: 'CVE-2024-30099', title: 'Windows Kernel Elevation of Privilege Vulnerability', status: 'High', statusTone: 'high', extra: 'CVSS 7.0', subtype: 'CWE-367', keywords: ['kernel', 'privilege', 'elevation', 'windows'] },
  { id: 'v2', kind: 'cve', ref: 'CVE-2024-30076', title: 'Windows Container Manager Service Elevation of Privilege', status: 'Medium', statusTone: 'pending', extra: 'CVSS 6.8', subtype: 'CWE-59', keywords: ['container', 'privilege'] },
  { id: 'v3', kind: 'cve', ref: 'CVE-2024-30063', title: 'Windows Distributed File System (DFS) Remote Code Execution', status: 'Critical', statusTone: 'critical', extra: 'CVSS 8.8', subtype: 'CWE-22', keywords: ['dfs', 'rce', 'remote code'] },

  { id: 'k1', kind: 'knowledge', ref: 'KB-4', title: 'How to Reset Your Password', extra: '4 reads', keywords: ['password', 'reset', 'login', 'forgot'] },
  { id: 'k2', kind: 'knowledge', ref: 'KB-1', title: 'Connecting to Company VPN', extra: 'most searched', keywords: ['vpn', 'remote', 'connect', 'network'] },
  { id: 'k3', kind: 'knowledge', ref: 'KB-3', title: 'Navigating the Support Portal', extra: '1 read', keywords: ['portal', 'support', 'navigate'] },
  { id: 'k4', kind: 'knowledge', ref: 'KB-9', title: 'What happens when an SLA goes overdue', keywords: ['sla', 'overdue', 'breach', 'escalation'] },

  { id: 'j1', kind: 'project', ref: 'PRJ-8', title: 'motadata', status: 'Open', statusTone: 'open', assignee: 'Ahmedraza Ansari', age: '4d', extra: 'due 20 Aug' },
  { id: 'j2', kind: 'project', ref: 'PRJ-7', title: 'Project Enhancement', status: 'Planning', statusTone: 'pending', assignee: 'Stuti', age: '12d', extra: 'due 31 Aug' },

  { id: 'o1', kind: 'purchase', ref: 'PO-4', title: 'Test Purchase 1', status: 'Generated', statusTone: 'open', assignee: 'Unassigned', extra: 'Dell Technologies' },
  { id: 'o2', kind: 'purchase', ref: 'PO-3', title: 'windows', status: 'Generated', statusTone: 'open', assignee: 'Unassigned', extra: 'Microsoft' },

  /* A record that exists but this user's Scope excludes — never rendered (Z-4) */
  { id: 'x1', kind: 'request', ref: 'INC-4501', title: 'Executive escalation — payroll', restricted: true, status: 'Open', statusTone: 'open' },
];

/* ------------------------------------------------------------------ views */
/* The 12 saved views that already ship on Requests, plus computed date
   filters — now buildable because Overdue / Request Due In are real fields.  */

export const VIEWS: Item[] = [
  { id: 'w1', kind: 'view', title: 'My Overdue Requests', desc: 'ship-with saved search', count: 7, keywords: ['overdue', 'late', 'breached', 'past due', 'sla'] },
  { id: 'w2', kind: 'view', title: 'Overdue requests', filter: 'Overdue = true', count: 19, keywords: ['overdue', 'late', 'breached'] },
  { id: 'w3', kind: 'view', title: 'Requests due today', filter: 'Request Due In = Today', count: 12, keywords: ['due', 'today', 'overdue'] },
  { id: 'w4', kind: 'view', title: 'Requests due this week', filter: 'Request Due In = This Week', count: 31, keywords: ['due', 'week'] },
  { id: 'w5', kind: 'view', title: 'First response overdue', filter: 'First Response Overdue Requests = true', count: 5, keywords: ['overdue', 'response', 'first'] },
  { id: 'w6', kind: 'view', title: 'OLA violated', filter: 'OLA Violated = true', count: 3, keywords: ['ola', 'violated', 'overdue', 'breach'] },
  { id: 'w7', kind: 'view', title: 'My Urgent or High Priority Requests', desc: 'ship-with saved search', count: 4, keywords: ['urgent', 'high', 'priority', 'p1', 'p2'] },
  { id: 'w8', kind: 'view', title: 'Unassigned Requests in My Group', desc: 'ship-with saved search', count: 4, keywords: ['unassigned', 'group', 'queue', 'nobody'] },
  { id: 'w9', kind: 'view', title: 'My Unresolved Requests', desc: 'ship-with saved search', count: 23, keywords: ['my', 'mine', 'assigned to me', 'unresolved', 'open'] },
  { id: 'w10', kind: 'view', title: 'Requests Watched By Me', desc: 'ship-with saved search', count: 5, keywords: ['watch', 'watching', 'following'] },
  { id: 'w11', kind: 'view', title: 'All Open Requests', desc: 'ship-with saved search', count: 98, keywords: ['all', 'open'] },
  { id: 'w12', kind: 'view', title: 'All Spam Requests', desc: 'ship-with saved search', count: 2, keywords: ['spam', 'junk'] },
  { id: 'w13', kind: 'view', title: 'All Archived Requests', desc: 'ship-with saved search', count: 41, keywords: ['archive', 'archived', 'old'] },
  { id: 'w14', kind: 'view', title: 'All Hardware Assets Managed By Me', desc: 'saved view · Assets', count: 3, keywords: ['asset', 'managed', 'mine', 'hardware'] },
  { id: 'w15', kind: 'view', title: 'Missing Patches', desc: 'saved view · Patches', count: 27, keywords: ['patch', 'missing', 'new patch', 'pending'] },
  { id: 'w16', kind: 'view', title: 'Detected Vulnerabilities', desc: 'saved view · CVEs', count: 329, keywords: ['vulnerability', 'vulnerabilities', 'cve', 'security', 'count'] },
  { id: 'w17', kind: 'view', title: 'Pending my approval', desc: 'My Approvals · Pending', count: 2, keywords: ['approval', 'approve', 'pending', 'sign off'] },
];

/* ---------------------------------------------------------------- actions */

export const ACTIONS: Item[] = [
  { id: 'ac1', kind: 'action', title: 'Create Incident', extra: 'c then r', keywords: ['new', 'raise', 'log an incident', 'incident', 'report issue'] },
  { id: 'ac2', kind: 'action', title: 'Request Service', keywords: ['new', 'service', 'catalog', 'request'] },
  { id: 'ac3', kind: 'action', title: 'Create Problem', extra: 'c then p', keywords: ['new', 'problem', 'root cause'] },
  { id: 'ac4', kind: 'action', title: 'Create Change', extra: 'c then c', keywords: ['new', 'change', 'cab'] },
  { id: 'ac5', kind: 'action', title: 'Create Release', extra: 'c then l', keywords: ['new', 'release', 'deploy'] },
  { id: 'ac6', kind: 'action', title: 'Add Asset', extra: 'c then a', keywords: ['new', 'asset', 'hardware', 'device'] },
  { id: 'ac7', kind: 'action', title: 'Add CI', keywords: ['new', 'ci', 'configuration item', 'cmdb'] },
  { id: 'ac8', kind: 'action', title: 'Create Purchase Order', keywords: ['new', 'po', 'purchase', 'buy', 'order'] },
  { id: 'ac9', kind: 'action', title: 'Create Project', desc: 'the only way to start a project — the Projects list has no create button', keywords: ['new', 'project'] },
  { id: 'ac10', kind: 'action', title: 'Create Contract', keywords: ['new', 'contract', 'agreement'] },
  { id: 'ac11', kind: 'action', title: 'Create Task', extra: 'c then t', keywords: ['new', 'task', 'todo'] },
  { id: 'ac12', kind: 'action', title: 'Add Worklog', extra: 'c then w', keywords: ['worklog', 'time', 'log'] },
  { id: 'ac13', kind: 'action', title: 'Create Knowledge Article', keywords: ['new', 'kb', 'knowledge', 'article', 'document'] },
  { id: 'ac14', kind: 'action', title: 'Ask for Approval', keywords: ['approval', 'approve', 'sign off', 'authorise'] },
  { id: 'ac15', kind: 'action', title: 'Scan Barcode', desc: 'Assets', keywords: ['barcode', 'scan', 'qr'] },
  { id: 'ac16', kind: 'action', title: 'Scan QR Code', desc: 'Assets', keywords: ['qr', 'scan', 'barcode'] },
  { id: 'ac17', kind: 'action', title: 'Import Incident', desc: 'Requests', keywords: ['import', 'csv', 'bulk'] },
  { id: 'ac18', kind: 'action', title: 'Create Report', keywords: ['new', 'report'] },
  { id: 'ac19', kind: 'action', title: 'Create Dashboard', keywords: ['new', 'dashboard'] },
  { id: 'ac20', kind: 'action', title: 'Add Technician', desc: 'Admin · Users', keywords: ['user', 'onboard', 'onboarding', 'technician', 'agent', 'staff', 'new joiner'] },
];

/* --------------------------------------------------------- record actions */
/* Shown inline on the best-bet card and on row focus (Door 2 lives here).   */

export const RECORD_ACTIONS: Record<string, string[]> = {
  request: ['Close Request', 'Ask for Approval', 'Add Watcher', 'Run Scenario', 'Split Request', 'Convert to Service Request', 'Mark as Spam', 'Archive', 'Print'],
  asset: ['Generate Barcode', 'Asset Movement', 'Request Approval', 'Archive'],
  cve: ['View impacted endpoints', 'Approve for patching'],
  patch: ['Approve', 'Test', 'Deploy'],
};

/* ------------------------------------------------- detail-page tab targets */
/* Resolved per record — Approvals is conditional on the record having one.  */

export const TABS: Record<string, { name: string; note?: string; absent?: boolean }[]> = {
  request: [
    { name: 'Work' }, { name: 'Tasks', note: '1' }, { name: 'Approvals', absent: true },
    { name: 'Similar Tickets' }, { name: 'Relations', note: '0' }, { name: 'SLA', note: 'breached' },
    { name: 'Work Log' }, { name: 'Audit Trail' }, { name: 'Notifications' }, { name: 'Integration' },
  ],
  asset: [
    { name: 'Properties' }, { name: 'Hardware' }, { name: 'Baseline' }, { name: 'Software' },
    { name: 'Users' }, { name: 'Approvals' }, { name: 'Relationships' }, { name: 'Linked Events' },
    { name: 'History' }, { name: 'Notes' }, { name: 'Agent Information' }, { name: 'Financials' },
  ],
};

/* --------------------------------------------------------------- settings */
/* Descriptions are the product's own copy from the admin console — already
   written, already maintained, simply not indexed today.                    */

export const SETTINGS: Item[] = [
  { id: 's1', kind: 'setting', title: 'Workflow', desc: 'Build rule-based flows that route and act on requests.', parent: 'Automation', setupGuide: true, keywords: ['automation', 'rule', 'flow', 'route'] },
  { id: 's2', kind: 'setting', title: 'SLA', desc: 'Set response and resolution targets with breach actions.', parent: 'Automation', setupGuide: true, keywords: ['sla', 'escalation', 'target', 'breach', 'response time', 'resolution'] },
  { id: 's3', kind: 'setting', title: 'Approval Workflow', desc: 'Define multi-stage approvals across any module.', parent: 'Automation', setupGuide: true, keywords: ['approval', 'sign off', 'multi stage', 'authorise'] },
  { id: 's4', kind: 'setting', title: 'Auto Assignment', desc: 'Route work using round-robin or load-balanced logic.', parent: 'Automation', setupGuide: true, keywords: ['assign', 'route', 'round robin', 'load balance', 'automatically', 'distribute'] },
  { id: 's5', kind: 'setting', title: 'Scenario', desc: 'Run multiple actions on a request in one click.', parent: 'Automation', setupGuide: true, keywords: ['scenario', 'macro', 'bulk', 'several actions', 'one click'] },
  { id: 's6', kind: 'setting', title: 'Incident Schedules', desc: 'Schedule recurring incidents for planned maintenance.', parent: 'Automation', setupGuide: true, keywords: ['recurring', 'schedule', 'maintenance', 'planned'] },
  { id: 's7', kind: 'setting', title: 'Task Schedule', desc: 'Schedule recurring tasks for automatic creation.', parent: 'Automation', setupGuide: true, keywords: ['recurring', 'task', 'schedule'] },
  { id: 's8', kind: 'setting', title: 'Event Notifications', desc: 'Send alerts when system events trigger.', parent: 'Automation', setupGuide: true, keywords: ['notification', 'alert', 'email', 'trigger'] },
  { id: 's9', kind: 'setting', title: 'Custom Script', desc: 'Add scripts to extend form behavior.', parent: 'Automation', setupGuide: true, keywords: ['script', 'code', 'custom', 'javascript'] },
  { id: 's10', kind: 'setting', title: 'Integrations', desc: 'Connect third-party tools via API and plugins.', parent: 'Automation', setupGuide: true, keywords: ['integration', 'api', 'plugin', 'webhook', 'jira', 'teams', 'slack', 'connect'] },

  { id: 's11', kind: 'setting', title: 'Technicians', desc: 'Add, edit and deactivate the people who work on tickets.', parent: 'Users', setupGuide: true, keywords: ['user', 'agent', 'staff', 'onboard', 'onboarding', 'add technician', 'people'] },
  { id: 's12', kind: 'setting', title: 'Requesters', desc: 'Manage the employees who raise requests.', parent: 'Users', setupGuide: true, keywords: ['user', 'employee', 'end user', 'onboard'] },
  { id: 's13', kind: 'setting', title: 'Roles', desc: 'Control what each user can see and do.', parent: 'Users', setupGuide: true, keywords: ['role', 'permission', 'access', 'rights'] },
  { id: 's14', kind: 'setting', title: 'Technician Groups', desc: 'Group technicians for assignment and queues.', parent: 'Users', setupGuide: true, keywords: ['group', 'team', 'queue'] },
  { id: 's15', kind: 'setting', title: 'LDAP Configurations', desc: 'Sync users from Active Directory or another LDAP source.', parent: 'Users', setupGuide: true, keywords: ['ldap', 'active directory', 'ad', 'sync', 'import users', 'onboarding'] },
  { id: 's16', kind: 'setting', title: 'Identity Providers', desc: 'Let people sign in with SAML or OAuth single sign-on.', parent: 'Users', setupGuide: true, keywords: ['sso', 'saml', 'oauth', 'okta', 'azure', 'single sign on', 'login'] },
  { id: 's17', kind: 'setting', title: 'SCIM Provisioning', desc: 'Create and deactivate users automatically from your IdP.', parent: 'Users', setupGuide: true, keywords: ['scim', 'provisioning', 'onboarding', 'offboarding', 'automatic'] },

  { id: 's18', kind: 'setting', title: 'AI Studio', desc: 'Configure AI agents and teams with role-based goals and behavior.', parent: 'AI', setupGuide: true, keywords: ['ai', 'agent', 'studio', 'assistant', 'bot'] },
  { id: 's19', kind: 'setting', title: 'Text Intelligence', desc: 'Summarise, classify and draft with AI across the service desk.', parent: 'AI', setupGuide: true, keywords: ['ai', 'summarise', 'text', 'draft'] },
  { id: 's20', kind: 'setting', title: 'Knowledge Collections', desc: 'Choose which knowledge an AI agent can read.', parent: 'AI', setupGuide: true, keywords: ['ai', 'knowledge', 'collection', 'rag'] },
  { id: 's21', kind: 'setting', title: 'Smart Suggestions', desc: 'Suggest solutions and fields as technicians type.', parent: 'AI', setupGuide: true, keywords: ['ai', 'suggestion', 'smart'] },
  { id: 's22', kind: 'setting', title: 'Vector Store', desc: 'Manage the embedding store behind semantic search and AI.', parent: 'AI · Governance', setupGuide: true, keywords: ['vector', 'embedding', 'semantic', 'ai'] },

  { id: 's23', kind: 'setting', title: 'Search Preference', desc: 'Tune search fields, weightings, and result behavior.', parent: 'Organization · System Preference', setupGuide: true, keywords: ['search', 'index', 'indexing', 'notes', 'attachment', 'conversation'] },
  { id: 's24', kind: 'setting', title: 'Data Indexing', desc: 'Rebuild and monitor the search index.', parent: 'Organization · Application Maintenance', setupGuide: true, keywords: ['index', 'reindex', 'rebuild', 'search'] },
  { id: 's25', kind: 'setting', title: 'Business Hours', desc: 'Define working hours and holidays used by SLA timers.', parent: 'Organization', setupGuide: true, keywords: ['hours', 'working', 'holiday', 'calendar', 'sla'] },
  { id: 's26', kind: 'setting', title: 'Password Policy', desc: 'Set complexity, expiry and lockout rules.', parent: 'Organization · Security', setupGuide: true, keywords: ['password', 'security', 'complexity', 'policy', 'lockout'] },
  { id: 's27', kind: 'setting', title: 'Announcements', desc: 'Publish notices to technicians and the support portal.', parent: 'Organization', setupGuide: true, keywords: ['announcement', 'notice', 'broadcast'] },
  { id: 's28', kind: 'setting', title: 'Departments', desc: 'Maintain the department list used across records.', parent: 'Organization', setupGuide: true, keywords: ['department', 'org'] },
  { id: 's29', kind: 'setting', title: 'Priority', desc: 'Define priority values and the impact × urgency matrix.', parent: 'Organization', setupGuide: true, keywords: ['priority', 'matrix', 'impact', 'urgency', 'p1'] },
  { id: 's30', kind: 'setting', title: 'Managed Services Provider', desc: 'Run multiple customer companies from one tenant.', parent: 'Organization', setupGuide: true, keywords: ['msp', 'multi tenant', 'company', 'customer'] },
  { id: 's31', kind: 'setting', title: 'Privacy Regulations', desc: 'Configure GDPR-style consent and data-retention rules.', parent: 'Organization · Privacy', setupGuide: true, keywords: ['gdpr', 'privacy', 'pii', 'consent', 'retention'] },

  { id: 's32', kind: 'setting', title: 'Prohibited Software Rule', desc: 'Block software from being installed on managed endpoints.', parent: 'Asset Management · Software Rules', setupGuide: true, keywords: ['prohibited', 'block', 'software', 'stop', 'installing', 'banned', 'blacklist'] },
  { id: 's33', kind: 'setting', title: 'Auto Uninstallation Policy', desc: 'Remove software automatically when it is detected.', parent: 'Asset Management · Software Rules', setupGuide: true, keywords: ['uninstall', 'remove', 'software', 'automatic'] },
  { id: 's34', kind: 'setting', title: 'Software Normalization Rule', desc: 'Group software variants under one canonical name.', parent: 'Asset Management · Software Rules', setupGuide: true, keywords: ['normalize', 'software', 'canonical', 'dedupe'] },
  { id: 's35', kind: 'setting', title: 'Deployment Policies', desc: 'Control when and how patches reach endpoints.', parent: 'Patch Management', setupGuide: true, keywords: ['patch', 'deploy', 'policy', 'rollout'] },
  { id: 's36', kind: 'setting', title: 'Patch Repository', desc: 'Choose patch sources and sync schedules.', parent: 'Patch Management', setupGuide: true, keywords: ['patch', 'repository', 'source', 'sync'] },
  { id: 's37', kind: 'setting', title: 'Vulnerability Database', desc: 'Sync the CVE database and set its schedule.', parent: 'Vulnerability Management', setupGuide: true, keywords: ['cve', 'vulnerability', 'database', 'sync'] },

  { id: 's38', kind: 'setting', title: 'Change Types', desc: 'Define standard, normal and emergency change paths.', parent: 'Change Management', setupGuide: true, keywords: ['change', 'type', 'standard', 'emergency', 'cab'] },
  { id: 's39', kind: 'setting', title: 'Change Risk', desc: 'Define the risk levels a change can carry.', parent: 'Change Management', setupGuide: true, keywords: ['change', 'risk'] },
  { id: 's40', kind: 'setting', title: 'Change Template', desc: 'Pre-fill recurring changes from a template.', parent: 'Change Management', setupGuide: true, keywords: ['change', 'template'] },
  { id: 's41', kind: 'setting', title: 'Request Form', desc: 'Choose which fields appear on a request and who sees them.', parent: 'Request Management', setupGuide: true, keywords: ['form', 'field', 'request', 'layout'] },
  { id: 's42', kind: 'setting', title: 'Request Status', desc: 'Define the statuses a request moves through.', parent: 'Request Management', setupGuide: true, keywords: ['status', 'state', 'lifecycle'] },
  { id: 's43', kind: 'setting', title: 'Problem Status', desc: 'Define the statuses a problem moves through.', parent: 'Problem Management', setupGuide: true, keywords: ['status', 'state'] },
  { id: 's44', kind: 'setting', title: 'Change Status', desc: 'Define the statuses a change moves through.', parent: 'Change Management', setupGuide: true, keywords: ['status', 'state'] },
  { id: 's45', kind: 'setting', title: 'Asset Status', desc: 'Define the statuses an asset moves through.', parent: 'Asset Management', setupGuide: true, keywords: ['status', 'state'] },
  { id: 's46', kind: 'setting', title: 'Task Status', desc: 'Define the statuses a task moves through.', parent: 'Task Management', setupGuide: true, keywords: ['status', 'state'] },

  { id: 's47', kind: 'setting', title: 'Chat', desc: 'Set up live chat with requesters.', parent: 'Support Channels', setupGuide: true, keywords: ['chat', 'live', 'messaging'] },
  { id: 's48', kind: 'setting', title: 'Virtual Agent', desc: 'Chat flow plus Slack, Teams, WhatsApp and 5 more channels.', parent: 'Support Channels', setupGuide: true, licenceGated: true, keywords: ['virtual agent', 'chatbot', 'bot', 'slack', 'teams', 'whatsapp', 'telegram'] },
  { id: 's49', kind: 'setting', title: 'Outgoing Email Servers', desc: 'Configure how ServiceOps sends mail.', parent: 'Support Channels · Emails', setupGuide: true, keywords: ['email', 'smtp', 'outgoing', 'mail server'] },
  { id: 's50', kind: 'setting', title: 'Incoming Email Servers', desc: 'Turn inbound mail into requests.', parent: 'Support Channels · Emails', setupGuide: true, keywords: ['email', 'imap', 'incoming', 'mailbox'] },
];

/* ---------------------------------------------------------------- reports */

export const REPORTS: Item[] = [
  { id: 'rp1', kind: 'report', title: 'OOTB - MTTR and Resolved Volume by Technician', extra: 'Matrix', keywords: ['mttr', 'resolution time', 'technician', 'performance'] },
  { id: 'rp2', kind: 'report', title: 'OOTB - MTTR and Resolved Volume by Priority', extra: 'Matrix', keywords: ['mttr', 'priority'] },
  { id: 'rp3', kind: 'report', title: 'OOTB - MTTR and Resolved Volume by Category', extra: 'Matrix', keywords: ['mttr', 'category'] },
  { id: 'rp4', kind: 'report', title: 'OOTB - Request SLA Scorecard by Technician', extra: 'Matrix', keywords: ['sla', 'scorecard', 'compliance', 'technician'] },
  { id: 'rp5', kind: 'report', title: 'OOTB - Requests by Department and Category', extra: 'Matrix', keywords: ['department', 'category', 'volume'] },
  { id: 'rp6', kind: 'report', title: 'OOTB - Request with Approval Stage Details', extra: 'Summary', keywords: ['approval', 'stage'] },
  { id: 'rp7', kind: 'report', title: 'OOTB - Request with SLA History', extra: 'Summary', keywords: ['sla', 'history'] },
  { id: 'rp8', kind: 'report', title: 'Since Last Responded', extra: 'Tabular', keywords: ['response', 'waiting'] },
  { id: 'rp9', kind: 'report', title: 'Change volume by risk', extra: 'Summary', keywords: ['change', 'risk', 'volume'] },
];

/* ----------------------------------------------------------------- people */

export const PEOPLE: Item[] = [
  { id: 'u1', kind: 'person', title: 'Yash Gaudani', desc: 'yash.gaudani@motadata.com', extra: 'Technician · Network', keywords: ['yash'] },
  { id: 'u2', kind: 'person', title: 'Nirali Kevlani', desc: 'nirali.kevlani@motadata.com', extra: 'Technician', keywords: ['nirali'] },
  { id: 'u3', kind: 'person', title: 'Sakshi Asudhani', desc: 'sakshi@motadata.com', extra: 'Technician', keywords: ['sakshi'] },
  { id: 'u4', kind: 'person', title: 'Jerry', desc: 'jerry@motadata.com', extra: 'Requester · 14 open', keywords: ['jerry'] },
  { id: 'u5', kind: 'person', title: 'Keya', desc: 'keya.desai@motadata.com', extra: 'Technician · 5 open', keywords: ['keya'] },
  { id: 'u6', kind: 'person', title: 'Adam', desc: 'adam@motadata.com', extra: 'Requester', keywords: ['adam'] },
  { id: 'u7', kind: 'person', title: 'Rosy', desc: 'rosy.cordeiro@motadata.com', extra: 'Technician', keywords: ['rosy'] },
];

/* ---------------------------------------------------------------- modules */
/* 16 rail entries → 30 destinations. Four are hover-only flyout groups.     */

export const MODULES: Item[] = [
  /* Deliberately no 'ticket' keyword — the vocabulary map resolves that, so
     the rescue banner fires and the user learns the product's word. */
  { id: 'm1', kind: 'module', title: 'Requests', desc: 'Incidents and service requests', count: 98, keywords: ['incident', 'sr', 'service desk', 'servicedesk'] },
  { id: 'm2', kind: 'module', title: 'Problems', desc: 'Root cause behind recurring incidents', keywords: ['problem', 'root cause', 'known error'] },
  { id: 'm3', kind: 'module', title: 'Changes', desc: 'Planned modifications · list and calendar view', count: 85, keywords: ['change', 'cab', 'change management', 'rfc'] },
  { id: 'm4', kind: 'module', title: 'Releases', desc: 'Planned deployments', keywords: ['release', 'deploy'] },
  { id: 'm5', kind: 'module', title: 'Hardware Assets', desc: 'Asset Management', count: 13, keywords: ['asset', 'hardware', 'device', 'laptop', 'machine', 'inventory'] },
  { id: 'm6', kind: 'module', title: 'Software Assets', desc: 'Asset Management', keywords: ['software', 'asset'] },
  { id: 'm7', kind: 'module', title: 'Software Licenses', desc: 'Asset Management', keywords: ['licence', 'license', 'software'] },
  { id: 'm8', kind: 'module', title: 'Contracts', desc: 'Asset Management', keywords: ['contract', 'agreement', 'vendor'] },
  { id: 'm9', kind: 'module', title: 'Purchases', desc: 'Asset Management', count: 3, keywords: ['purchase', 'po', 'procurement', 'order'] },
  { id: 'm10', kind: 'module', title: 'CMDB', desc: 'Configuration items and dependencies', count: 7, keywords: ['cmdb', 'ci', 'configuration', 'dependency', 'relationship'] },
  { id: 'm11', kind: 'module', title: 'Detected CVEs', desc: 'Vulnerability', count: 329, keywords: ['cve', 'vulnerability', 'vulnerabilities', 'security', 'exploit', 'vuln'] },
  { id: 'm12', kind: 'module', title: 'Vulnerabilities', desc: 'Vulnerability · patch view', keywords: ['vulnerability', 'vuln'] },
  { id: 'm13', kind: 'module', title: 'Patches', desc: 'Patch Management', count: 27, keywords: ['patch', 'update', 'hotfix', 'kb'] },
  { id: 'm14', kind: 'module', title: 'Patch Deployment', desc: 'Patch Management', keywords: ['patch', 'deploy', 'rollout'] },
  { id: 'm15', kind: 'module', title: 'Automatic Patch Deployment', desc: 'Patch Management', keywords: ['patch', 'automatic', 'automation'] },
  { id: 'm16', kind: 'module', title: 'Package Deployments', desc: 'Deployment', keywords: ['package', 'deploy', 'software'] },
  { id: 'm17', kind: 'module', title: 'Endpoint', desc: 'Patch Management', keywords: ['endpoint', 'computer', 'device'] },
  { id: 'm18', kind: 'module', title: 'Projects', desc: 'IT initiatives and delivery', count: 7, keywords: ['project', 'delivery'] },
  { id: 'm19', kind: 'module', title: 'Knowledge', desc: 'Articles, FAQs and runbooks', count: 5, keywords: ['knowledge', 'kb', 'article', 'runbook', 'doc', 'how to'] },
  { id: 'm20', kind: 'module', title: 'Reports', desc: '5 report types across 20 modules', count: 105, keywords: ['report', 'analytics', 'export'] },
  { id: 'm21', kind: 'module', title: 'My Approvals', desc: 'Pending · Approved · Rejected · Ignored · Referred Back', count: 2, keywords: ['approval', 'approve', 'sign off'] },
  { id: 'm22', kind: 'module', title: 'My Tasks', desc: 'Work assigned to you', keywords: ['task', 'todo', 'my work'] },
  { id: 'm23', kind: 'module', title: 'My Team', desc: 'People in your group', count: 19, keywords: ['team', 'people', 'colleagues'] },
  { id: 'm24', kind: 'module', title: 'Dashboard', desc: 'Helpdesk and contract dashboards', keywords: ['dashboard', 'home', 'overview'] },
  { id: 'm25', kind: 'module', title: 'Service Catalog', desc: 'Requestable services', keywords: ['catalog', 'catalogue', 'service', 'request service'] },
  { id: 'm26', kind: 'module', title: 'Calendar', desc: 'Scheduled work and changes', keywords: ['calendar', 'schedule'] },
];

/* -------------------------------------------------------- vocabulary map */
/* Two people pick the same word for a concept under 20% of the time
   (Furnas et al. 1987). This table is not an enhancement — without it,
   "ticket" returns nothing, which is what happens in the product today.     */

export const SYNONYMS: Record<string, string[]> = {
  ticket: ['request', 'incident'], tickets: ['request', 'incident'],
  case: ['request'], cases: ['request'], issue: ['request', 'problem'],
  agent: ['technician'], agents: ['technician'], engineer: ['technician'],
  box: ['asset'], machine: ['asset'], device: ['asset'], pc: ['asset'], computer: ['asset'],
  ci: ['configuration item'], kb: ['knowledge'], doc: ['knowledge'], runbook: ['knowledge'],
  breach: ['overdue'], breached: ['overdue'], late: ['overdue'], 'past due': ['overdue'],
  p1: ['urgent'], p2: ['high'], vuln: ['vulnerability'], cve: ['vulnerability'],
  hotfix: ['patch'], update: ['patch'], po: ['purchase order'],
  'sign off': ['approval'], signoff: ['approval'],
  'active directory': ['ldap'], ad: ['ldap'], okta: ['identity provider', 'sso'],
  reindex: ['data indexing'], chatbot: ['virtual agent'], bot: ['virtual agent'],
  gdpr: ['privacy'], pii: ['privacy'],
};

export const ALL_ITEMS: Item[] = [
  ...RECORDS, ...VIEWS, ...ACTIONS, ...SETTINGS, ...REPORTS, ...PEOPLE, ...MODULES,
];
