// Skills room: the disciplines on the black-glass monolith and the rows in the side panel.
// The order here is the order on the wall. Add, remove or reorder entries freely.
//   name  : the full name (side panel)                     { en, he }
//   short : the label on the monolith, keep it short        { en, he }
//   tools : the tools shown for it                          'text' or { en, he } when the Hebrew differs
// A missing `he` falls back to the English.

const skills = [
  { name: { en: 'Scripting', he: 'סקריפטים' }, short: { en: 'Scripting', he: 'סקריפטים' }, tools: 'Bash, Python, PowerShell, Go, Groovy' },
  { name: { en: 'Web', he: 'ווב' }, short: { en: 'Web', he: 'ווב' }, tools: 'HTML, CSS, JS, React, NGINX, Apache' },
  { name: { en: 'Databases', he: 'מסדי נתונים' }, short: { en: 'Databases', he: 'מסדי נתונים' }, tools: 'MySQL, MariaDB (Galera), PostgreSQL, Redis' },
  { name: { en: 'Virtualization', he: 'וירטואליזציה' }, short: { en: 'Virtualization', he: 'וירטואליזציה' }, tools: 'VMware, KVM, Hyper-V, Proxmox' },
  { name: { en: 'Containerization', he: 'קונטיינרים' }, short: { en: 'Containers', he: 'קונטיינרים' }, tools: 'Docker, Compose, Kubernetes, Helm, RKE2, Rancher, Harbor' },
  { name: { en: 'Configuration Mgmt', he: 'ניהול תצורה' }, short: { en: 'Config Mgmt', he: 'ניהול תצורה' }, tools: 'Ansible' },
  { name: { en: 'CI/CD Tools', he: 'כלי CI/CD' }, short: { en: 'CI/CD', he: 'CI/CD' }, tools: 'Azure DevOps, Jenkins, ArgoCD, Argo Rollouts' },
  { name: { en: 'Monitoring', he: 'ניטור' }, short: { en: 'Monitoring', he: 'ניטור' }, tools: 'Grafana, Prometheus, Alertmanager, Elastic (ELK), Nagios' },
  { name: { en: 'Networking & Security', he: 'רשתות ואבטחה' }, short: { en: 'Net & Security', he: 'רשת ואבטחה' }, tools: 'Calico, HAProxy, Traefik, cert-manager, TLS, nftables, Vault, RBAC' },
  { name: { en: 'Storage & Backup', he: 'אחסון וגיבוי' }, short: { en: 'Storage', he: 'אחסון' }, tools: { en: 'Longhorn, S3 object storage (MinIO), backups and restores', he: 'Longhorn, אחסון אובייקטים S3 (MinIO), גיבויים ושחזורים' } },
  { name: { en: 'Cloud Platforms', he: 'פלטפורמות ענן' }, short: { en: 'Cloud', he: 'ענן' }, tools: 'Azure, On-Premise' },
  { name: { en: 'Infrastructure as Code', he: 'תשתית כקוד' }, short: { en: 'IaC', he: 'IaC' }, tools: 'Terraform, Ansible, Jenkins pipelines' },
  { name: { en: 'Windows OS', he: 'Windows' }, short: { en: 'Windows', he: 'Windows' }, tools: 'AD, DNS, DHCP, IIS, CA, FTP, GPO' },
  { name: { en: 'Linux OS', he: 'Linux' }, short: { en: 'Linux', he: 'Linux' }, tools: { en: 'RedHat family, Debian family', he: 'משפחת RedHat, משפחת Debian' } },
  { name: { en: 'SCM', he: 'ניהול קוד מקור' }, short: { en: 'SCM', he: 'ניהול קוד' }, tools: 'GitHub, GitTea, Azure Repos, BitBucket' },
  { name: { en: 'Applied AI', he: 'בינה מלאכותית יישומית' }, short: { en: 'Applied AI', he: 'בינה מלאכותית' }, tools: { en: 'Local LLMs, guardrails, output validation', he: 'מודלי שפה מקומיים, מעקות בטיחות, אימות פלט' } },
];

export default skills;
