// Gathers the room content files into the shapes createLobby() takes, in one language.
// To change what a room says, edit its file here (about.js, skills.js, projects.js, education.js, contact.js).
import * as about from './about';
import skills from './skills';
import projects, { SLIDE_SET } from './projects';
import education from './education';
import { linkedin } from './contact';

export const LANGS = ['en', 'he'];

// { en, he } -> the chosen language (English when the Hebrew is missing); plain text passes through.
const pick = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] ?? v.en : v);

export function getContent(lang) {
  const t = (v) => pick(v, lang);
  return {
    aboutP: about.paragraphs.map(t),
    aboutTags: about.tags,
    skills: skills.map((s) => [t(s.name), t(s.tools)]),
    skShort: skills.map((s) => t(s.short)),
    projects: projects.map((p) => ({
      t: p.title,
      l: p.language,
      y: p.year,
      d: t(p.description),
      g: p.githubLink,
      s: p.demoLink,
      v: p.videoLink,
      sl: p.slides
        ? Array.from({ length: p.slides.count }, (_, k) => `${process.env.PUBLIC_URL}/slides/${SLIDE_SET}/${p.slides.dir}/${k + 1}.webp`)
        : [],
    })),
    education: education.map((e) => ({
      school: t(e.school),
      years: t(e.years),
      color: e.color,
      board: (e.board || []).map(t),
      topics: e.topics || '',
      credentials: e.credentials.map((c) => ({ ...c, title: t(c.title), year: t(c.year), note: c.note ? t(c.note) : '', bookSub: c.bookSub ? t(c.bookSub) : '' })),
    })),
    linkedin,
  };
}
