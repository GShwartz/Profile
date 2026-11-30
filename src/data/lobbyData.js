// Content for the lobby portfolio.
// Projects come from ./projectsData.jsx (your existing file). Education text lives in src/lobby/createLobby.js
// (search for "Education room" and "rooms.education").

export const linkedinUrl = "https://www.linkedin.com/in/gilshwartz/";

// [name, tools]  (the Skills room lists them; the order sets the slice order)
export const skills = [
  ["Scripting", "Bash, Python, PowerShell"],
  ["Web", "HTML, CSS, JS, React, NGINX, Apache"],
  ["Databases", "MySQL, MariaDB, PostgreSQL"],
  ["Virtualization", "VMware, KVM, Hyper-V, Proxmox"],
  ["Containerization", "Docker, Compose, Kubernetes, Helm"],
  ["Configuration Mgmt", "Ansible"],
  ["CI/CD Tools", "Azure DevOps, Jenkins"],
  ["Monitoring", "Grafana, Prometheus, Elastic"],
  ["Cloud Platforms", "Azure, On-Premise"],
  ["Infrastructure as Code", "Terraform"],
  ["Windows OS", "AD, DNS, DHCP, IIS, CA, FTP, GPO"],
  ["Linux OS", "RedHat family, Debian family"],
  ["SCM", "GitHub, GitTea, Azure Repos, BitBucket"],
  ["Applied AI", "Local LLMs, guardrails, output validation"]
];

// About paragraphs (shown on the TV in the About room and in the side panel on phones)
export const aboutParagraphs = [
  "As a DevOps Engineer I am focused on building my skills in problem solving, troubleshooting, automating deployments and optimizing systems for efficiency with security best practices always in mind.",
  "I am working with tools like Docker, Elastic, BASH, Python, PowerShell, CI/CD pipelines and many others to help streamline processes.",
];

// Which set of slide decks to show: public/slides/<SLIDE_SET>/<dir>/1.webp ... ('hr' now; a 'tech' set can sit beside it).
export const SLIDE_SET = 'hr';

// Maps your projectsData.jsx entries to the shape the lobby uses.
export const mapProjects = (projects) =>
  projects.map((p) => ({
    t: p.title,
    l: p.language,
    y: p.year,
    d: p.description,
    g: p.githubLink,
    s: p.demoLink,
    v: p.videoLink,
    sl: p.slides
      ? Array.from({ length: p.slides.count }, (_, k) => `${process.env.PUBLIC_URL}/slides/${SLIDE_SET}/${p.slides.dir}/${k + 1}.webp`)
      : [],
  }));
