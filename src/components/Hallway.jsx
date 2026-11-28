import React, { useEffect, useRef, useState } from 'react';
import createHallway from '../hallway/createHallway';
import projectsData from '../data/projectsData';
import { skills, aboutParagraphs, linkedinUrl, mapProjects } from '../data/hallwayData';
import { he, LANGS } from '../data/i18n';
import photoUrl from '../assets/images/profile-hallway.jpg';

// Language: ?lang=he|en in the URL, otherwise English. The choice is not remembered between visits,
// so a plain visit always opens in English; switching writes ?lang= into the URL so a reload keeps it.
function initialLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (LANGS.includes(q)) return q;
  } catch (_) {}
  return 'en';
}

// Mounts the 3D scene. It is rebuilt when the language changes (3D text is baked into textures);
// `startRoom` lets the new scene open in the room the visitor was in, without the intro.
function Hallway() {
  const ref = useRef(null);
  const [view, setView] = useState(() => ({ lang: initialLang(), startRoom: null }));
  const { lang, startRoom } = view;

  useEffect(() => {
    const HE = lang === 'he';
    document.documentElement.lang = lang;
    document.documentElement.dir = HE ? 'rtl' : 'ltr';
    document.title = HE ? 'גיל שוורץ · מהנדס DevOps' : 'Gil Shwartz';
    const projects = mapProjects(projectsData).map((p) => (HE && he.projects[p.t] ? { ...p, d: he.projects[p.t] } : p));
    return createHallway(ref.current, {
      projects,
      skills: HE ? he.skills : skills,
      aboutP: HE ? he.aboutParagraphs : aboutParagraphs,
      photoUrl,
      linkedin: linkedinUrl,
      lang,
      startRoom,
      onLang: (next, room) => {
        try {
          localStorage.removeItem('lang'); // drop the choice older versions saved
          const u = new URL(window.location.href);
          if (next === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', next);
          window.history.replaceState(null, '', u);
        } catch (_) {}
        setView({ lang: next, startRoom: room || null });
      },
    });
  }, [lang, startRoom]);

  return <div ref={ref} className="hallway-root" />;
}

export default Hallway;
