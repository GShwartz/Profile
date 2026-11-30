// Education room. One entry per school, newest first. Every view in the room comes from this list:
//   - the side panel: one card per school, listing its credentials
//   - the chalkboard timeline: one column per school, oldest on the left (the wide board fits four)
//   - the books on the credenza: one per credential that has `book`
//   - the framed certificates on the walls: one per credential with `card: true` (three on the left wall, the rest on the right)
//
// School fields:
//   school : name                                          'text' or { en, he }
//   years  : the span shown on the chalkboard              'text' or { en, he }
//   color  : the chalk colour of its chalkboard column
//   board  : short lines under the course on the chalkboard (about four fit)
//   topics : the topic list in the side panel, separated by " | " ('' for none)
//   credentials (newest first; the first one is the title on the chalkboard):
//     title : 'text' or { en, he }
//     year  : 'text' or { en, he }
//     note  : optional, e.g. "graduated with distinction"; added after the title in the panel and on the certificate
//     book  : optional cover colour of its book on the credenza
//     bookSub : optional small line on the book cover instead of the school name
//     card  : true to hang a framed certificate for it
//     panel : false to leave it out of the side panel (e.g. a book-only item)
// A missing `he` falls back to the English.

const education = [
  {
    school: { en: 'Self-directed', he: 'לימוד עצמי' },
    years: { en: '2022 – Present', he: '2022 – היום' },
    color: '#86c2a6',
    board: [],
    topics: '',
    credentials: [
      { title: { en: 'Self-learning & improving', he: 'למידה ושיפור עצמי' }, year: { en: '2022 – Present', he: '2022 – היום' }, book: '#2c4a40' },
    ],
  },
  {
    school: 'SELA',
    years: '2022',
    color: '#d9b47a',
    board: ['Terraform, Azure DevOps', 'Git, GitHub, Azure, AWS', 'Ansible', 'Grafana and Prometheus'],
    topics: 'Terraform | Azure DevOps | GIT | GitHub | Azure & AWS | Ansible | Grafana & Prometheus',
    credentials: [
      { title: { en: 'DevOps Bootcamp', he: 'בוטקאמפ DevOps' }, year: '2022', book: '#1d2b4a', card: true },
    ],
  },
  {
    school: { en: 'ITQ & Ministry of Innovation', he: 'ITQ ומשרד החדשנות' },
    years: '2021',
    color: '#b3c2b6',
    board: ['Windows Server 2019', 'Cisco CCNA v7.0', 'Linux Essentials, CyberOps', 'IBM QRadar, Check Point R80'],
    topics: 'Windows Server 2019 | Cisco networking CCNA v7.0 | Linux Essentials | Cisco CyberOps IBM QRADAR | Checkpoint R80',
    credentials: [
      { title: { en: 'Cyber Security Hands-On Bootcamp', he: 'בוטקאמפ סייבר מעשי' }, year: '2021', book: '#1f4a3d', card: true },
      { title: 'Cisco CCNA v7.0', year: '2021', book: '#24364f', bookSub: 'Networking', panel: false },
    ],
  },
  {
    school: 'INT',
    years: '2017 – 2020',
    color: '#b4bcc6',
    board: [{ en: 'graduated with distinction', he: 'סיום בהצטיינות' }, 'Windows Server 2016 (2018)', 'MCSA (2017)'],
    topics: '',
    credentials: [
      { title: 'Cybersecurity Practitioner', year: '2019 – 2020', note: { en: 'graduated with distinction', he: 'סיום בהצטיינות' }, book: '#5a1f2e', card: true },
      { title: 'Windows Server 2016', year: '2018', book: '#2f3b4f', card: true },
      { title: 'MCSA', year: '2017', book: '#8a6a24', card: true },
    ],
  },
];

export default education;
