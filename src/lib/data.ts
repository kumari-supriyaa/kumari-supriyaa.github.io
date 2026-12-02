// Everything on the site comes from Supriya's CV. Edit here, not in components.

export const person = {
  name: 'Kumari Supriya Anand',
  short: 'Supriya Anand',
  role: 'Information Security Analyst',
  employer: 'Wells Fargo',
  focus: ['Identity & Access Management', 'Risk & Compliance', 'Security Reporting'],
  email: 'supirosera@gmail.com',
  linkedin: 'https://www.linkedin.com/in/supriya-anand-180386b6/',
  cv: '/Supriya_Anand_CV.pdf',
  thesis: 'https://drive.google.com/file/d/1aYJaQ7gWxbZUda7smsvxd-ZoKugT5G-g/view?usp=drivesdk',
}

/** The six acts of the access lifecycle — the scroll story over the 3D graph. */
export const stages = [
  {
    key: 'request',
    verb: 'Request',
    title: 'Every identity begins as a request.',
    body:
      'At Infosys I ran the end-to-end user-access lifecycle for a banking client: primary accounts for bank employees, SQL database accounts, each one traced through policy and approval chains.',
    tag: 'Infosys · Identity Administrator',
  },
  {
    key: 'provision',
    verb: 'Provision',
    title: 'Least privilege, at enterprise scale.',
    body:
      'At Wells Fargo I provision user access across 90+ enterprise applications: the right people, the right entitlements, and nothing more.',
    tag: 'Wells Fargo · 90+ applications',
  },
  {
    key: 'authenticate',
    verb: 'Authenticate',
    title: 'Trust is configured, never assumed.',
    body:
      'I installed, integrated and deployed Okta Identity Management in client environments. Before that, at DXC, I enforced group policies, OUs and VPN access across Windows NT and UNIX.',
    tag: 'Okta · Active Directory · UNIX',
  },
  {
    key: 'recertify',
    verb: 'Recertify',
    title: 'Access is reviewed, not inherited.',
    body:
      'Recertification campaigns, permission audits across Active Directory and Exchange, and structured change reports that surface anomalies before an auditor has to.',
    tag: 'Audit · Recertification',
  },
  {
    key: 'risk',
    verb: 'Assess risk',
    title: 'Find the risk. Write it down. Close it.',
    body:
      'I identify and evaluate complex business and technology risks, support audit findings, and write the SOPs that turn one good fix into a repeatable control.',
    tag: 'Risk assessment · SOPs · Compliance',
  },
  {
    key: 'report',
    verb: 'Report',
    title: 'Then make it legible.',
    body:
      'Power BI dashboards and SQL that consolidate access, risk and compliance data across 90+ applications into real-time visibility for leadership.',
    tag: 'Power BI · DAX · SQL',
  },
] as const

/** Tools on the inner shell of the graph. Tap one to inspect it. */
export const tools = [
  { id: 'okta', name: 'Okta', kind: 'Identity', note: 'Installed, integrated and deployed Okta Identity Management in client environments at Wells Fargo.' },
  { id: 'ad', name: 'Active Directory', kind: 'Directory', note: 'Users, security groups, distribution lists, OUs and group policies at DXC Technology.' },
  { id: 'iam', name: 'IAM', kind: 'Discipline', note: 'Joiner–mover–leaver lifecycle, provisioning and recertification since 2018.' },
  { id: 'unix', name: 'UNIX Security', kind: 'Platform', note: 'Group-policy security and VPN access management across Windows NT and UNIX.' },
  { id: 'exchange', name: 'MS Exchange', kind: 'Messaging', note: 'Audited mailboxes, permissions and public-folder access during field-site transfers.' },
  { id: 'servicenow', name: 'ServiceNow', kind: 'ITSM', note: 'Incident, problem and change resolution, plus UAT for new modules at Infosys.' },
  { id: 'powerbi', name: 'Power BI', kind: 'Reporting', note: 'Dashboards giving leadership real-time visibility into provisioning, risk exposure and compliance.' },
  { id: 'dax', name: 'DAX', kind: 'Reporting', note: 'Measures and data models behind Power BI KPI reporting.' },
  { id: 'sql', name: 'SQL', kind: 'Data', note: 'Joins, subqueries and aggregations over access and audit data to speed up risk assessments.' },
  { id: 'pq', name: 'Power Query', kind: 'Data', note: 'ETL and data cleaning for automated trade-process and data-management reports.' },
  { id: 'excel', name: 'Excel', kind: 'Data', note: 'Utilization reports, PivotTables and root-cause analysis for audits and client meetings.' },
  { id: 'risk', name: 'Risk Assessment', kind: 'Governance', note: 'Evaluating business and technology risks and supporting audit findings.' },
  { id: 'sop', name: 'SOPs', kind: 'Governance', note: 'Writing and maintaining Standard Operating Procedures for compliance adherence.' },
  { id: 'uat', name: 'UAT', kind: 'Quality', note: 'User Acceptance Testing with SRS, dbAccessGate and Q1IM for new applications.' },
] as const

export const stats = [
  { value: '7+', label: 'years in identity, access & security' },
  { value: '90+', label: 'enterprise applications provisioned' },
  { value: '3', label: 'global enterprises: Wells Fargo, DXC, Infosys' },
  { value: 'MBA', label: 'Engineering Management, Germany' },
]

export const experience = [
  {
    role: 'Information Security Analyst',
    org: 'Wells Fargo',
    from: 'Mar 2021',
    to: 'Present',
    active: true,
    tags: ['IAM', 'Okta', 'Power BI', 'SQL', 'Risk'],
    points: [
      'Provision user access across 90+ enterprise applications, run risk assessments and implement internal-control improvements.',
      'Built and maintain Power BI dashboards and client reports giving leadership real-time visibility into access provisioning, risk exposure and compliance status.',
      'Write and optimise SQL to extract, join and aggregate access and audit data, accelerating risk assessments and cutting manual reporting.',
      'Automated recurring trade-process and data-management reports for faster, compliant problem resolution.',
      'Identify and evaluate complex business and technology risks, supporting audit findings through new and revised SOPs.',
      'Installed, integrated and deployed Okta Identity Management in client environments, strengthening authentication and access governance.',
    ],
  },
  {
    role: 'Associate Professional System Administrator',
    org: 'DXC Technology',
    from: 'Feb 2020',
    to: 'Mar 2021',
    active: false,
    tags: ['Active Directory', 'Exchange', 'UNIX', 'VPN'],
    points: [
      'Managed user accounts, security groups and distribution lists across Active Directory and Microsoft Exchange, protecting proprietary data through field-site transfers.',
      'Maintained and audited permissions, mailboxes and public-folder access, with structured reports to track change and surface anomalies.',
      'Built organisational units and enforced security through group policies on Windows NT and UNIX, including VPN access management.',
    ],
  },
  {
    role: 'Identity Administrator',
    org: 'Infosys',
    from: 'Aug 2018',
    to: 'Aug 2019',
    active: false,
    tags: ['User lifecycle', 'SQL', 'UAT', 'ServiceNow'],
    points: [
      'Managed the end-to-end user-access lifecycle for a banking client: SQL database accounts, primary accounts for bank employees and user recertification.',
      'Prepared Excel utilisation reports and root-cause analyses for audits and client meetings.',
      'Ran UAT for new applications with SRS, ServiceNow, dbAccessGate and Q1IM, coordinating incident, problem and change resolution.',
    ],
  },
]

export const skillGroups = [
  { code: 'IAM', title: 'Security & Governance', items: ['IAM', 'Okta', 'Access Provisioning', 'Recertification', 'Risk Assessment', 'Regulatory Compliance'] },
  { code: 'INFRA', title: 'Systems & Infrastructure', items: ['Active Directory', 'MS Exchange', 'Group Policy', 'UNIX Security', 'Windows NT', 'VPN Access'] },
  { code: 'BI', title: 'Business Intelligence', items: ['Power BI', 'DAX', 'Power Query', 'Data Modeling', 'Report Automation', 'KPI Reporting'] },
  { code: 'SQL', title: 'Databases & Querying', items: ['SQL Joins', 'Subqueries', 'Aggregations', 'Relational DBs', 'ETL', 'Indexing'] },
  { code: 'DATA', title: 'Data & Tools', items: ['Excel', 'PivotTables', 'ServiceNow', 'Lotus Notes', 'Data Validation', 'Data Cleaning'] },
  { code: 'TEAM', title: 'How I work', items: ['Stakeholder communication', 'Root-cause analysis', 'SOP documentation', 'UAT', 'Cross-functional collaboration'] },
]

export const education = [
  { school: 'IU International University of Applied Sciences', place: 'Germany', degree: 'MBA, Engineering Management', years: '2022 – 2024', grade: 'Grade 2.8' },
  { school: 'Lakshmi Narain College of Technology', place: 'India', degree: 'B.E., Computer Science & Engineering', years: '2014 – 2018', grade: 'CGPA 7.87 / 10' },
]

export const thesis = {
  title: 'Implementation of the UPI Payment System in the International Market',
  kind: 'MBA thesis · Data analysis · 2024',
  findings: [
    { h: 'Drivers', p: 'What makes UPI adoptable outside India, and what holds it back.' },
    { h: 'Inclusion', p: 'How real-time mobile payments bring millions into the formal financial system.' },
    { h: 'Regulation', p: 'Regulatory hurdles and technical constraints in cross-border rollout.' },
    { h: 'Benchmark', p: "UPI against international real-time payment systems, on volume and scale." },
    { h: 'Strategy', p: 'Data-supported proposals for international expansion.' },
  ],
}

/** Synthetic data for the query console demo, clearly labelled as such on the page. */
export const queries = [
  {
    id: 'orphans',
    label: 'Orphaned accounts',
    sql: `SELECT a.app_name,
       COUNT(*) AS orphaned
FROM   accounts a
LEFT JOIN hr_identities h
       ON h.employee_id = a.owner_id
WHERE  h.employee_id IS NULL
   OR  h.status = 'TERMINATED'
GROUP BY a.app_name
ORDER BY orphaned DESC;`,
    cols: ['app_name', 'orphaned'],
    rows: [['ledger-core', 14], ['hr-portal', 9], ['trade-ops', 7], ['vpn-gateway', 4], ['mail-archive', 2]],
    insight: '36 accounts with no active owner. Revoke and recertify.',
  },
  {
    id: 'recert',
    label: 'Overdue recertifications',
    sql: `SELECT r.manager,
       COUNT(*) FILTER (WHERE r.due < CURRENT_DATE) AS overdue,
       COUNT(*) AS total
FROM   recert_items r
WHERE  r.campaign = 'Q4'
GROUP BY r.manager
HAVING COUNT(*) FILTER (WHERE r.due < CURRENT_DATE) > 0
ORDER BY overdue DESC;`,
    cols: ['manager', 'overdue', 'total'],
    rows: [['mgr_0412', 11, 40], ['mgr_0177', 8, 22], ['mgr_0890', 5, 31], ['mgr_0233', 3, 18]],
    insight: '27 overdue reviews concentrated in two teams. Escalate first.',
  },
  {
    id: 'tier',
    label: 'Access by risk tier',
    sql: `SELECT e.risk_tier,
       COUNT(DISTINCT g.user_id) AS users,
       SUM(CASE WHEN g.privileged THEN 1 ELSE 0 END) AS privileged
FROM   grants g
JOIN   entitlements e ON e.id = g.entitlement_id
GROUP BY e.risk_tier
ORDER BY e.risk_tier;`,
    cols: ['risk_tier', 'users', 'privileged'],
    rows: [['T1 critical', 48, 31], ['T2 high', 210, 44], ['T3 medium', 1384, 12], ['T4 low', 4120, 0]],
    insight: 'Privileged access sits where it should: T1 and T2.',
  },
] as const

export const nav = [
  { id: 'top', label: 'Intro' },
  { id: 'lifecycle', label: 'Lifecycle' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'lab', label: 'Console' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
] as const
