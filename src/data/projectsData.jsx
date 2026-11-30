// Projects shown in the lobby's Projects room (one TV and one card each, in this order).
// `slides` points at public/slides/<set>/<dir>/1.webp ... <count>.webp (the set is SLIDE_SET in lobbyData.js, 'hr' now), rendered from the .pptx decks (kept locally in Archive/src/assets/slides).
// Optional links: githubLink, demoLink (shown as "Script"), videoLink.
const projects = [
  {
    title: 'ISO-Updates',
    description:
      'A golden-image factory: 34 operating-system images across Linux, FreeBSD and Windows are built, updated and security-scanned automatically, and released only after a person approves.',
    language: 'Jenkins | Proxmox | Ansible | Python | Shell | Security scanning',
    year: '2026',
    slides: { dir: 'iso-updates', count: 9 },
  },
  {
    title: 'Suricata Quarantine Gateway',
    description:
      'A checkpoint every new server image passes: it runs on an isolated network while 145,311 detection rules watch its traffic, and a web console gives the verdict.',
    language: 'Suricata | Python | FastAPI | Vue 3 | TypeScript | Jenkins | Local AI',
    year: '2026',
    slides: { dir: 'suricata-gateway', count: 9 },
  },
  {
    title: 'Cloud-Init',
    description:
      'A blank server that sets itself up: every new cloud server configures its name, access, network and disk on first boot, across 17 operating-system targets, with no engineer logging in.',
    language: 'Linux | Bash | Windows | PowerShell | Networking | Cloud provisioning',
    year: '2026',
    slides: { dir: 'cloud-init', count: 9 },
  },
  {
    title: 'License Validator',
    description:
      'A weekly license check: 115 apps and services are looked up, compared with company policy and reported to chat and dashboards, with nobody pressing a button.',
    language: 'Python | Web APIs | Jenkins | Monitoring | Regex',
    year: '2026',
    slides: { dir: 'license-validator', count: 9 },
  },
  {
    title: 'Versions Monitoring',
    description:
      'An update badge for everything we run: one unattended job checks 139 apps, services and operating systems for newer releases and posts a green-or-red table to the team chat.',
    language: 'Python | Jenkins | REST APIs | Regex | Linux',
    year: '2026',
    slides: { dir: 'versions-monitoring', count: 9 },
  },
  {
    title: 'Installer',
    description:
      'A recipe book for cloud servers: 207 ready-to-run recipes built from 300 reusable Bash building blocks set up a complete application on a fresh server, the same way every time.',
    language: 'Bash | Linux | NGINX | Apache | MySQL | PostgreSQL | Docker | Kubernetes',
    year: '2026',
    slides: { dir: 'installer', count: 9 },
  },
  {
    title: 'TicketMaster',
    description:
      'A mail clerk that never sleeps: failure emails are collected, decoded and recorded as one row per failure in a shared sheet, 17 fields each, with no manual copying.',
    language: 'Python | pandas | PowerShell | Jenkins | Google Sheets API | OAuth 2.0',
    year: '2026',
    slides: { dir: 'ticketmaster', count: 9 },
  },
];

export default projects;
