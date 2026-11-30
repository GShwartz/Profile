// Projects room: one TV and one panel card per project, in this order.
//   title       : stays in English in both languages
//   description : { en, he }; the part before the colon is the tagline on the TV
//   language    : the tools, separated by " | "
//   year
//   slides      : { dir, count } -> public/slides/<SLIDE_SET>/<dir>/1.webp ... <count>.webp
//                 (rendered from the .pptx decks kept locally in Archive/src/assets/slides)
//   optional links: githubLink, demoLink (shown as "Script"), videoLink
// A missing `he` falls back to the English.

// Which set of slide decks to show ('hr' now; a 'tech' set can sit beside it in public/slides/).
export const SLIDE_SET = 'hr';

const projects = [
  {
    title: 'K8s-Base',
    description: {
      en: 'A Kubernetes platform from one button: a single build creates the machines and installs a dozen checked systems, from storage and secrets to monitoring and backups, in 22 steps and about 40 minutes.',
      he: 'פלטפורמת Kubernetes בלחיצת כפתור: בילד אחד יוצר את המכונות ומתקין תריסר מערכות שכל אחת נבדקת, מאחסון וסודות ועד ניטור וגיבויים, ב-22 שלבים ובכ-40 דקות.',
    },
    language: 'Kubernetes | Rancher | Helm | Jenkins | Python | Ansible | Go | Vault | Prometheus',
    year: '2026',
    slides: { dir: 'k8s-base', count: 11 },
  },
  {
    title: 'ISO-Updates',
    description: {
      en: 'A golden-image factory: 34 operating-system images across Linux, FreeBSD and Windows are built, updated and security-scanned automatically, and released only after a person approves.',
      he: 'מפעל לתמונות זהב: 34 תמונות של מערכות הפעלה Linux, FreeBSD ו-Windows נבנות, מתעדכנות ונסרקות לאבטחה באופן אוטומטי, ומשוחררות רק אחרי אישור אנושי.',
    },
    language: 'Jenkins | Proxmox | Ansible | Python | Shell | Security scanning',
    year: '2026',
    slides: { dir: 'iso-updates', count: 9 },
  },
  {
    title: 'Suricata Quarantine Gateway',
    description: {
      en: 'A checkpoint every new server image passes: it runs on an isolated network while 145,311 detection rules watch its traffic, and a web console gives the verdict.',
      he: 'נקודת ביקורת לכל תמונת שרת חדשה: היא רצה ברשת מבודדת בזמן ש-145,311 חוקי זיהוי בוחנים את התעבורה שלה, וקונסולת ווב מוציאה את פסק הדין.',
    },
    language: 'Suricata | Python | FastAPI | Vue 3 | TypeScript | Jenkins | Local AI',
    year: '2026',
    slides: { dir: 'suricata-gateway', count: 9 },
  },
  {
    title: 'Cloud-Init',
    description: {
      en: 'A blank server that sets itself up: every new cloud server configures its name, access, network and disk on first boot, across 17 operating-system targets, with no engineer logging in.',
      he: 'שרת ריק שמגדיר את עצמו: כל שרת ענן חדש מגדיר בעלייה הראשונה את השם, הגישה, הרשת והדיסק שלו, על פני 17 מערכות הפעלה, בלי שמהנדס יתחבר אליו.',
    },
    language: 'Linux | Bash | Windows | PowerShell | Networking | Cloud provisioning',
    year: '2026',
    slides: { dir: 'cloud-init', count: 9 },
  },
  {
    title: 'License Validator',
    description: {
      en: 'A weekly license check: 115 apps and services are looked up, compared with company policy and reported to chat and dashboards, with nobody pressing a button.',
      he: "בדיקת רישוי שבועית: 115 אפליקציות ושירותים נבדקים, מושווים למדיניות החברה ומדווחים לצ'אט ולדשבורדים, בלי שאיש לוחץ על כפתור.",
    },
    language: 'Python | Web APIs | Jenkins | Monitoring | Regex',
    year: '2026',
    slides: { dir: 'license-validator', count: 9 },
  },
  {
    title: 'Versions Monitoring',
    description: {
      en: 'An update badge for everything we run: one unattended job checks 139 apps, services and operating systems for newer releases and posts a green-or-red table to the team chat.',
      he: "תג עדכון לכל מה שאנחנו מריצים: משימה אוטומטית אחת בודקת 139 אפליקציות, שירותים ומערכות הפעלה לגרסאות חדשות, ושולחת לצ'אט הצוות טבלה בירוק ואדום.",
    },
    language: 'Python | Jenkins | REST APIs | Regex | Linux',
    year: '2026',
    slides: { dir: 'versions-monitoring', count: 9 },
  },
  {
    title: 'Installer',
    description: {
      en: 'A recipe book for cloud servers: 207 ready-to-run recipes built from 300 reusable Bash building blocks set up a complete application on a fresh server, the same way every time.',
      he: 'ספר מתכונים לשרתי ענן: 207 מתכונים מוכנים, הבנויים מ-300 אבני בניין ב-Bash, מקימים אפליקציה שלמה על שרת חדש, באותה הדרך בכל פעם.',
    },
    language: 'Bash | Linux | NGINX | Apache | MySQL | PostgreSQL | Docker | Kubernetes',
    year: '2026',
    slides: { dir: 'installer', count: 9 },
  },
  {
    title: 'TicketMaster',
    description: {
      en: 'A mail clerk that never sleeps: failure emails are collected, decoded and recorded as one row per failure in a shared sheet, 17 fields each, with no manual copying.',
      he: 'פקיד דואר שלא ישן לעולם: מיילים על כשלים נאספים, מפוענחים ונרשמים כשורה אחת לכל כשל בגיליון משותף, 17 שדות בכל שורה, בלי העתקה ידנית.',
    },
    language: 'Python | pandas | PowerShell | Jenkins | Google Sheets API | OAuth 2.0',
    year: '2026',
    slides: { dir: 'ticketmaster', count: 9 },
  },
];

export default projects;
