// Everything the site says lives here. Change the words without touching components.

export const LINKS = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/brandon-jablasone-772a19384' },
  { name: 'GitHub', url: 'https://github.com/Bjablaso' },
  { name: 'Handshake', url: 'https://app.joinhandshake.com/profiles/6y2mqm' },
];

// Fill either of these in and the buttons appear on their own.
export const EMAIL = '';
export const RESUME_URL = ''; // e.g. '/brandon-jablasone-resume.pdf'

export const INTRO =
  'Software engineer and Arizona State graduate. I build web applications, backend systems and interactive things, like the desk you’re looking at.';

export const ABOUT = [
  'I’m a software engineer who likes solving problems and writing clean, efficient code.',
  'I work in Java, JavaScript, Python, SQL and C, and I enjoy building web applications, backend systems and interactive user experiences.',
  'I’m always learning, and looking for a team to grow with.',
];

export interface Project {
  id: string;
  title: string;
  line: string;
  points: string[];
  tags: string[];
  url?: string;
  play?: boolean;
}

export const PROJECTS: Project[] = [
  {
    id: 'siliconvsim',
    title: 'SiliconVSim',
    line: 'Two tech giants buy, build and battle startups while the market changes under them every quarter.',
    points: [
      'Singleton quarter cycle on a circular linked list, so the market never runs out of year',
      'Observer pushes market events to each company; Builder and Decorator handle setup and battle advantages',
      '25 JUnit tests, with JaCoCo, Checkstyle and SpotBugs in the build',
    ],
    tags: ['Java', 'JUnit', 'Gradle', 'Design patterns'],
    url: 'https://github.com/Bjablaso/Bjablason_SiliconVSim',
    play: true,
  },
  {
    id: 'portfolio',
    title: 'This portfolio',
    line: 'A 3D desk you can walk around, with a working desktop inside the monitor.',
    points: [
      'Scroll drives one camera rig; frames are only drawn when something moves',
      'Window manager built on a reducer: focus, drag, resize, minimise, search',
      'Model cut from 149 MB to 1.3 MB with a repeatable script',
    ],
    tags: ['React', 'TypeScript', 'Three.js', 'React Three Fiber'],
    url: 'https://github.com/Bjablaso/portfolio',
  },
  {
    id: 'logistics',
    title: 'Logistics Management System',
    line: 'Inventory tracking for small businesses.',
    points: ['One shared codebase with Kotlin Multiplatform'],
    tags: ['Kotlin Multiplatform'],
  },
];

export const LANGUAGES = ['Java', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'C', 'Kotlin'];
export const TOOLS = ['React', 'Three.js', 'React Three Fiber', 'REST APIs', 'JUnit', 'Gradle'];

export const JOB = {
  company: 'Global Career Accelerator',
  role: 'Software Development Intern',
  dates: 'February to August 2025',
  did: [
    'Developed interactive web applications in JavaScript',
    'Integrated REST APIs',
    'Built responsive interfaces',
    'Collaborated with team members',
  ],
};

export const SCHOOL = {
  name: 'Arizona State University',
  degree: 'B.S. in Software Engineering',
  faculty: 'Ira A. Fulton Schools of Engineering',
  date: 'May 2026',
  now: 'Java certification',
  next: 'Security+, Network+ and cloud fundamentals',
};

// Measured on the old and new model files. Bars are drawn to true scale.
export const REBUILD = [
  { what: '3D model download', before: 149.3, after: 1.3, unit: ' MB' },
  { what: 'Triangles on the desk', before: 2712, after: 90, unit: 'k' },
];
