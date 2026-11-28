// Hebrew content for the portfolio. Interface strings sit next to their English originals in
// src/hallway/createHallway.js (the L("English","עברית") helper); this file holds the longer content.
// Product and tool names stay in English, as is usual in Hebrew tech writing. Slides are not translated.

export const LANGS = ["en", "he"];

export const he = {
  // same order and count as `skills` in hallwayData.js: [name, tools]
  skills: [
    ["סקריפטים", "Bash, Python, PowerShell"],
    ["ווב", "HTML, CSS, JS, React, NGINX, Apache"],
    ["מסדי נתונים", "MySQL, MariaDB, PostgreSQL"],
    ["וירטואליזציה", "VMware, KVM, Hyper-V, Proxmox"],
    ["קונטיינרים", "Docker, Compose, Kubernetes, Helm"],
    ["ניהול תצורה", "Ansible"],
    ["כלי CI/CD", "Azure DevOps, Jenkins"],
    ["ניטור", "Grafana, Prometheus, Elastic"],
    ["פלטפורמות ענן", "Azure, On-Premise"],
    ["תשתית כקוד", "Terraform"],
    ["Windows", "AD, DNS, DHCP, IIS, CA, FTP, GPO"],
    ["Linux", "משפחת RedHat, משפחת Debian"],
    ["ניהול קוד מקור", "GitHub, GitTea, Azure Repos, BitBucket"],
    ["בינה מלאכותית יישומית", "מודלי שפה מקומיים, מעקות בטיחות, אימות פלט"]
  ],

  aboutParagraphs: [
    "כמהנדס DevOps אני מתמקד בפיתוח היכולות שלי בפתרון בעיות, תחקור תקלות, אוטומציה של פריסות ואופטימיזציה של מערכות ליעילות, כשאבטחת מידע ושיטות העבודה המומלצות שלה תמיד לנגד עיניי.",
    "אני עובד עם כלים כמו Docker, Elastic, BASH, Python, PowerShell, צינורות CI/CD ועוד רבים אחרים כדי לייעל תהליכים."
  ],

  // project descriptions by title; the part before the colon is the tagline on the TV
  projects: {
    "ISO-Updates": "מפעל לתמונות זהב: 34 תמונות של מערכות הפעלה Linux, FreeBSD ו-Windows נבנות, מתעדכנות ונסרקות לאבטחה באופן אוטומטי, ומשוחררות רק אחרי אישור אנושי.",
    "Suricata Quarantine Gateway": "נקודת ביקורת לכל תמונת שרת חדשה: היא רצה ברשת מבודדת בזמן ש-145,311 חוקי זיהוי בוחנים את התעבורה שלה, וקונסולת ווב מוציאה את פסק הדין.",
    "Cloud-Init": "שרת ריק שמגדיר את עצמו: כל שרת ענן חדש מגדיר בעלייה הראשונה את השם, הגישה, הרשת והדיסק שלו, על פני 17 מערכות הפעלה, בלי שמהנדס יתחבר אליו.",
    "License Validator": "בדיקת רישוי שבועית: 115 אפליקציות ושירותים נבדקים, מושווים למדיניות החברה ומדווחים לצ'אט ולדשבורדים, בלי שאיש לוחץ על כפתור.",
    "Versions Monitoring": "תג עדכון לכל מה שאנחנו מריצים: משימה אוטומטית אחת בודקת 139 אפליקציות, שירותים ומערכות הפעלה לגרסאות חדשות, ושולחת לצ'אט הצוות טבלה בירוק ואדום.",
    "Installer": "ספר מתכונים לשרתי ענן: 207 מתכונים מוכנים, הבנויים מ-300 אבני בניין ב-Bash, מקימים אפליקציה שלמה על שרת חדש, באותה הדרך בכל פעם.",
    "TicketMaster": "פקיד דואר שלא ישן לעולם: מיילים על כשלים נאספים, מפוענחים ונרשמים כשורה אחת לכל כשל בגיליון משותף, 17 שדות בכל שורה, בלי העתקה ידנית."
  }
};
