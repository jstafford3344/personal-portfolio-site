// All site content lives here. Edit this file to update the portfolio;
// layout and behaviour code never needs to change for content updates.

/** Roles, newest first. start/end are fractional years (month / 12); end: null = current. */
export const ROLES = [
  {
    co: 'Sporttrade', title: 'Site Reliability Engineer', dates: 'Nov 2023 – Present',
    start: 2023.83, end: null, level: 8, short: 'SRE',
    bullets: [
      'Own infrastructure for a CFTC-regulated Designated Contract Market spanning two data centers (Proxmox, Ceph, FortiGate), AWS and GCP.',
      'Authored the disaster recovery and business continuity plan (DR/BCP), approved by the CFTC and exercised quarterly against a one-hour RTO.',
      'Maintain 99.9% production availability, with Datadog monitoring of service latency, error rates and uptime.',
      'Cut $20K per year through right-sizing and FinOps reviews of cloud, data center and hardware spend.',
      'Operate four Kubernetes clusters (three GKE, one EKS) and the platform tooling around them: Helm, Istio, Teleport, Jenkins, SonarQube and Artifactory.',
      'Build golden images for 24 Linux servers with Packer, Ansible and Digital Rebar.',
      'Rolled a Debian upgrade across the fleet with zero downtime through non-production validation and off-hours change windows.',
      'Architect and deploy microservices with developers using Docker, Helm and Ansible.',
      'Build CI/CD pipelines with Jenkins, Ansible and Terraform that give teams push-button deployments.',
      'Set up and troubleshoot IPsec VPN and FortiGate firewall connectivity for market makers and partners.',
      'Administer PostgreSQL, including Google Cloud SQL replication and storage.',
      'Benchmark matching-engine releases through performance testing.',
      'Lead incident response for production issues as part of the on-call rotation.',
      'Build and submit the data files for CFTC regulatory reporting.',
      'Build Python and Go services that automate Operations workflows.',
    ],
  },
  {
    co: 'Sporttrade', title: 'Trading Operations Manager', dates: 'Mar 2022 – Nov 2023',
    start: 2022.17, end: 2023.83, level: 7, short: 'Trading Ops',
    bullets: [
      'Managed a nine-person market operations team covering up to 100 games and 20K tradable outcomes a day, seven days a week.',
      "Primary technical contact for the exchange's two market makers; onboarded both, covering connectivity setup and exchange protocol questions.",
      "Integrated Sportradar and BetGenius game-state feeds and delivered them over the exchange's in-house reliable messaging protocol.",
      'Reconciled daily market-maker PnL against capital requirements and built Python (Streamlit) tools to detect breaks and discrepancies.',
      'Wrote the runbooks for exchange operations, reference data listing, and halting and settling tradable outcomes.',
    ],
  },
  {
    co: 'Sporttrade', title: 'Lead Technical Operations Engineer', dates: 'Apr 2021 – Mar 2022',
    start: 2021.25, end: 2022.17, level: 6, short: 'Lead TechOps',
    bullets: [
      'Joined pre-launch and wrote all of the Ansible playbooks that start trading sessions, connect clients and open the market each day.',
      'Automated exchange startup, shutdown and settlement, cutting the runtime from about 30 minutes to 5.',
      'Wrote scripts to halt trading, update reference data and shut down the trading system.',
      'Tech lead for Tier 3 application and network support for market makers.',
      'Built Datadog monitors, alerting and executive business-metrics dashboards.',
    ],
  },
  {
    co: 'Nasdaq Fixed Income', title: 'Systems Operations Analyst', dates: 'Oct 2020 – Apr 2021',
    start: 2020.75, end: 2021.25, level: 5, short: 'Nasdaq',
    bullets: [
      'Performed scheduled and ad hoc Linux maintenance to keep the NFI trading platform available through trading hours.',
      'Automated client application instance provisioning and other repetitive tasks with Bash and Python, removing manual steps.',
      'Led production incident management, coordinating internal stakeholders through resolution.',
      'Worked with Market Operations and Integration teams to deliver UAT environment changes for member firm inquiries.',
    ],
  },
  {
    co: 'Nasdaq Fixed Income', title: 'Senior Client Services Analyst', dates: 'Jun 2018 – Oct 2020',
    start: 2018.42, end: 2020.75, level: 4, short: '',
    bullets: [
      'Received the Nasdaq CEO Award for migrating the NFI matching engine to Nasdaq Financial Framework.',
      'Diagnosed and resolved FIX and OUCH order entry and ITCH market data issues for member firms.',
      "Ran order entry and drop copy (STP) conformance testing to certify new member firms' client software against the NFI platform.",
      'Flagged pre- and post-trade credit limit rejects to member firms and internal teams.',
      'Supported electronic trading in on-the-run and off-the-run Treasuries, bills, when-issued securities, curves and swaps.',
    ],
  },
  {
    co: 'Billtrust', title: 'Senior Client Services Representative', dates: 'Oct 2017 – May 2018',
    start: 2017.75, end: 2018.42, level: 3, short: 'Billtrust',
    bullets: [
      'Debugged Python ETL scripts and XML parsers in the pipeline that transformed client billing files into electronic invoices.',
      'Wrote SQL queries to trace invoice delivery failures and correct billing data integrity issues at the database level.',
      'Partnered with client IT teams to configure SFTP file transfers and diagnose failures in inbound billing file ingestion.',
    ],
  },
  {
    co: 'SofterWare', title: 'Client Relations & Technical Support', dates: 'Sep 2014 – Oct 2017',
    start: 2014.67, end: 2017.75, level: 2, short: 'SofterWare',
    bullets: [
      'Built Salesforce reports and dashboards with churn early-warning indicators for at-risk accounts.',
      'Queried MySQL databases to retrieve and troubleshoot client data for DonorPerfect and EZCare support cases.',
      'Drove annual recurring revenue to 106% of target through targeted client outreach and marketing campaigns.',
    ],
  },
  {
    co: 'City Year', title: 'Corps Member, Project & Team Leader', dates: 'Jan 2012 – Jun 2014',
    start: 2012, end: 2014.5, level: 1, short: 'City Year',
    link: {
      url: 'https://www.cityyear.org/about',
      blurb: 'Education nonprofit whose AmeriCorps members serve full-time in public schools as student success coaches.',
    },
    bullets: [
      'Progressed from Corps Member to Project Leader and Team Leader across the Philadelphia and Jacksonville sites.',
    ],
  },
];

/** Search aliases: lowercase query -> trusted regex source (no capture groups). */
export const ALIASES = {
  kubernetes: 'kubernetes|gke|eks', k8s: 'kubernetes|gke|eks',
  terraform: 'terraform', ansible: 'ansible',
  linux: 'linux|debian', datadog: 'datadog|monitor',
  aws: 'aws', gcp: 'gcp|google cloud|cloud sql|gke', postgresql: 'postgresql',
  networking: 'vpn|firewall|fortigate|connectivity|network',
  python: 'python|streamlit', go: '\\bgo\\b', sql: 'sql',
  fix: '\\bfix\\b|ouch|order entry|drop copy', itch: 'itch|market data',
  protocols: '\\bfix\\b|ouch|itch|order entry|drop copy|market data',
  'trading protocols': '\\bfix\\b|ouch|itch|order entry|drop copy|market data',
  performance: 'performance|benchmark|latency|optimi|tuning|right-siz',
  'performance tuning': 'performance|benchmark|latency|optimi|tuning|right-siz',
  optimization: 'performance|benchmark|latency|optimi|tuning|right-siz',
  latency: 'latency', 'ci/cd': 'ci/cd|jenkins',
  'incident response': 'incident|on-call|tier 3', incidents: 'incident|on-call|tier 3',
  leadership: 'managed|tech lead|team leader|primary contact|led incident',
  'disaster recovery': 'disaster recovery|dr/bcp|rto', dr: 'disaster recovery|dr/bcp|rto',
  automation: 'automat|ansible|terraform|pipeline',
  monitoring: 'datadog|monitor|alert|dashboards',
  uptime: 'uptime', finops: 'finops|\\$20k',
};

export const SUGGESTIONS = ['kubernetes', 'FIX', 'disaster recovery', 'automation', 'python', 'monitoring', 'leadership', 'networking'];

export const TAPE = [
  { label: 'UPTIME', value: '99.9%', delta: '▲', tone: 'up', query: 'uptime' },
  { label: 'OPEN TIME', value: '30m→5m', delta: '▼83%', tone: 'up', query: 'automation' },
  { label: 'FINOPS', value: '$20K/yr', delta: '▲', tone: 'up', query: 'finops' },
  { label: 'RTO', value: '1h', delta: 'CFTC ✓', tone: 'up', query: 'disaster recovery' },
  { label: 'K8S', value: '4 clusters', delta: 'GKE·EKS', tone: 'flat', query: 'kubernetes' },
  { label: 'FLEET', value: '24 hosts', delta: 'DEBIAN', tone: 'flat', query: 'linux' },
  { label: 'OUTCOMES/DAY', value: '20K', delta: '▲', tone: 'up', query: 'leadership' },
  { label: 'FIX·OUCH·ITCH', value: 'CONNECTED', delta: '●', tone: 'up', query: 'trading protocols' },
  { label: 'NASDAQ', value: 'CEO AWARD', delta: '★', tone: 'flat', query: 'nasdaq' },
];

export const BOOK = {
  bids: [
    { name: 'Kubernetes', query: 'kubernetes' }, { name: 'Ansible', query: 'ansible' },
    { name: 'Linux', query: 'linux' }, { name: 'Datadog', query: 'datadog' },
    { name: 'Networking', query: 'networking' }, { name: 'Terraform', query: 'terraform' },
    { name: 'GCP', query: 'gcp' }, { name: 'PostgreSQL', query: 'postgresql' },
  ],
  asks: [
    { name: 'Python', query: 'python' }, { name: 'SQL', query: 'sql' },
    { name: 'Trading protocols', query: 'protocols' }, { name: 'Automation', query: 'automation' },
    { name: 'Performance tuning & optimization', query: 'performance' }, { name: 'Incident response', query: 'incident response' },
    { name: 'Go', query: 'go' }, { name: 'DR / BCP', query: 'dr' },
  ],
};

/** Selected work. `problem` copy is drafted; set reviewed: true once Joseph has checked it. */
export const CASES = [
  {
    kicker: 'Resilience', title: 'A disaster recovery plan the regulator signed off on', metric: '1 hr RTO',
    problem: 'A CFTC-regulated exchange has to show it can survive losing a data center and keep trading.',
    approach: 'Wrote the DR and business continuity plan covering two data centers, AWS and GCP, and set up a quarterly test against the recovery target.',
    result: 'Approved by the CFTC. Tested every quarter against a one-hour recovery time objective.',
    reviewed: true,
  },
  {
    kicker: 'Automation', title: 'Opening a new exchange every morning, automatically', metric: '30 → 5 min',
    problem: 'Before launch, starting a trading session, connecting clients and settling markets were manual, multi-step procedures.',
    approach: 'Wrote all of the Ansible that starts sessions, connects clients and opens trading, plus scripts to halt trading, update reference data and shut down.',
    result: 'Startup, shutdown and settlement dropped from about 30 minutes to 5.',
    reviewed: true,
  },
  {
    kicker: 'Operations', title: 'Upgrading an exchange fleet without downtime', metric: '0 min down',
    problem: '24 production Linux servers needed a Debian upgrade on a platform that trades seven days a week.',
    approach: 'Built golden images with Packer, Ansible and Digital Rebar, proved them in non-production, then rolled changes out during off-hours windows.',
    result: 'Fleet-wide upgrade completed with no production downtime.',
    reviewed: true,
  },
  {
    kicker: 'Cost', title: 'Right-sizing cloud and data center spend', metric: '$20K / yr',
    problem: 'Spend across GCP, AWS and data center hardware needed a regular review against what the exchange actually used.',
    approach: 'Ran FinOps reviews of each environment and right-sized workloads and hardware.',
    result: 'About $20K saved every year.',
    reviewed: true,
  },
];

/** Email is assembled at runtime so it never appears whole in the HTML source. */
export const CONTACT = { user: 'jstafford3344', domain: 'gmail.com', linkedin: 'linkedin.com/in/joseph-stafford-38082a34' };
