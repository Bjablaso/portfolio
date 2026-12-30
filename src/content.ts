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
  color: string; // the project's page in the browser app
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
    color: '#f0895f',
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
    color: '#f6cf5b',
    tags: ['React', 'TypeScript', 'Three.js', 'React Three Fiber'],
    url: 'https://github.com/Bjablaso/portfolio',
  },
  {
    id: 'logistics',
    title: 'Logistics Management System',
    line: 'Inventory tracking for small businesses.',
    points: ['One shared codebase with Kotlin Multiplatform'],
    color: '#7cc3c4',
    tags: ['Kotlin Multiplatform'],
  },
];

// The road trip in the My story app. Add a stop and the road makes room for it.
export const STORY = [
  { art: 'wave', color: '#f6cf5b', title: 'Hi, I’m Brandon', text: 'I like solving problems and writing clean, efficient code. Come along, it’s a short drive.' },
  { art: 'desert', color: '#f0895f', title: 'Arizona State', text: 'I studied software engineering at the Ira A. Fulton Schools of Engineering, working in Java, Python, SQL and C.' },
  { art: 'code', color: '#eca7b3', title: 'My first internship', text: 'From February to August 2025 I built web apps in JavaScript and connected them to REST APIs at Global Career Accelerator.' },
  { art: 'cap', color: '#bba8dc', title: 'Graduation day', text: 'May 2026: Bachelor of Science in Software Engineering. Now I’m working on my Java certification.' },
  { art: 'desk', color: '#7cc3c4', title: 'I built a desk', text: 'Then I put it on the internet, made it 99% lighter, and let you sit at it.' },
  { art: 'road', color: '#86a9dd', title: 'Next stop: your team?', text: 'I’m looking for a place to keep learning and build things people use.', links: true },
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
