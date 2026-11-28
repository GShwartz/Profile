import React, { useEffect, useRef } from 'react';
import createHallway from '../hallway/createHallway';
import projectsData from '../data/projectsData';
import { skills, aboutParagraphs, linkedinUrl, mapProjects } from '../data/hallwayData';
import photoUrl from '../assets/images/profile-hallway.jpg';

// Mounts the 3D hallway. The scene and the on-screen controls are created inside the div and removed on unmount.
function Hallway() {
  const ref = useRef(null);

  useEffect(
    () =>
      createHallway(ref.current, {
        projects: mapProjects(projectsData),
        skills,
        aboutP: aboutParagraphs,
        photoUrl,
        linkedin: linkedinUrl,
      }),
    []
  );

  return <div ref={ref} className="hallway-root" />;
}

export default Hallway;
