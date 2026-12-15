// Merged portfolio search database & typo-tolerant fuzzy search engine
// (Migrated from SearchModal into AvatarChatDialog)

export const SEARCH_DATABASE = [
  // Pages & sections
  {
    id: 'page-home',
    category: 'page',
    title: 'Home Page',
    desc: 'Main portfolio homepage, hero, full stack and DevOps engineer profile.',
    route: '/',
    keywords: ['home', 'hero', 'start', 'top', 'bikash', 'dhakal'],
  },
  {
    id: 'sec-about',
    category: 'section',
    title: 'About',
    desc: 'Engineer background, full stack and DevOps focus, Kathmandu, Nepal.',
    target: 'about',
    keywords: ['about', 'bio', 'developer', 'kathmandu', 'nepal', 'whoami'],
  },
  {
    id: 'sec-experience',
    category: 'section',
    title: 'Experience',
    desc: 'Freelance full stack work, backend APIs, Docker & CI/CD automation.',
    target: 'experience',
    keywords: ['experience', 'work', 'freelance', 'clients', 'history', 'architecture', 'jobs', 'career'],
  },
  {
    id: 'sec-projects',
    category: 'section',
    title: 'Featured Projects (3D Gallery)',
    desc: 'Interactive 3D tunnel gallery: EMS, Live Chat, and E-Commerce App.',
    target: 'projects',
    keywords: ['projects', 'apps', 'works', 'showcase', 'gallery', 'featured'],
  },
  {
    id: 'page-projects',
    category: 'page',
    title: 'All Projects Page',
    desc: 'Full projects index with live demos and source repositories.',
    route: '/projects',
    keywords: ['all projects', 'projects page', 'project list', 'portfolio page'],
  },
  {
    id: 'page-tunnel',
    category: 'page',
    title: '3D Project Tunnel',
    desc: 'Fullscreen interactive 3D project gallery tunnel.',
    route: '/projects/tunnel',
    keywords: ['tunnel', '3d tunnel', '3d gallery', 'project tunnel'],
  },
  {
    id: 'page-tech-stack',
    category: 'page',
    title: 'Tech Stack Page',
    desc: 'Dedicated breakdown of frontend, backend, database, and DevOps tools.',
    route: '/tech-stack',
    keywords: ['tech stack', 'tech-stack', 'stack page', 'techstack'],
  },
  {
    id: 'page-resume',
    category: 'page',
    title: 'Resume / CV',
    desc: 'Curriculum vitae, career background, PDF download and credentials.',
    route: '/resume',
    keywords: ['resume', 'cv', 'pdf', 'credentials', 'career', 'bio', 'education', 'experience'],
  },
  {
    id: 'sec-education',
    category: 'section',
    title: 'Education',
    desc: 'B.Sc in Computer Science & Information Technology (2019 — 2023).',
    target: 'education',
    keywords: ['education', 'degree', 'bsc', 'csit', 'university', 'college', 'studies'],
  },
  {
    id: 'sec-skills',
    category: 'section',
    title: 'Skills & Tech Stack',
    desc: 'React 19, TypeScript, Node.js, Next.js, PostgreSQL, Tailwind CSS, Docker.',
    target: 'skills',
    keywords: ['skills', 'tech', 'stack', 'technologies', 'tools', 'languages', 'frameworks'],
  },
  {
    id: 'sec-deliver',
    category: 'section',
    title: 'What I Deliver',
    desc: 'Scalable architecture, CI/CD automation, containers & cloud deployment.',
    target: 'deliver',
    keywords: ['deliver', 'deliverables', 'performance', 'ui', 'architecture', 'lighthouse', 'accessibility'],
  },
  {
    id: 'sec-contact',
    category: 'section',
    title: 'Contact & Let’s Talk',
    desc: 'Reach out for freelance or full-time roles: bikashdhakal546@gmail.com.',
    target: 'contact',
    keywords: ['contact', 'email', 'hire', 'talk', 'message', 'inbox', 'collaborate', 'freelance'],
  },

  // Projects
  {
    id: 'proj-ems',
    category: 'project',
    title: 'Employee Management System (EMS)',
    desc: 'Role-based task dashboard with Admin & Employee portals.',
    route: '/demo/ems',
    keywords: ['ems', 'employee', 'management', 'dashboard', 'admin', 'tasks', 'react', 'demo'],
  },
  {
    id: 'proj-live-chat',
    category: 'project',
    title: 'Live Chat Application',
    desc: 'Real-time Socket.io, Node.js, Express, MongoDB messaging platform.',
    route: '/demo/live-chat',
    keywords: ['live', 'chat', 'messaging', 'socketio', 'websocket', 'nodejs', 'mongodb', 'demo'],
  },
  {
    id: 'proj-ecommerce',
    category: 'project',
    title: 'E-Commerce App',
    desc: 'Full-stack MERN storefront with catalog, cart, and checkout.',
    route: '/demo/ecommerce-app',
    keywords: ['ecommerce', 'store', 'shop', 'cart', 'mern', 'react', 'mongodb', 'demo'],
  },

  // Skills & tools
  {
    id: 'skill-react',
    category: 'skill',
    title: 'React 19 & Next.js',
    desc: 'Component architecture, SSR/SSG, Server Actions, modern state.',
    target: 'skills',
    keywords: ['react', 'nextjs', 'frontend', 'javascript', 'jsx', 'zustand', 'redux'],
  },
  {
    id: 'skill-ts',
    category: 'skill',
    title: 'TypeScript',
    desc: 'Strict type safety, generics, modern design patterns.',
    target: 'skills',
    keywords: ['typescript', 'ts', 'types', 'javascript', 'interfaces'],
  },
  {
    id: 'skill-node',
    category: 'skill',
    title: 'Node.js & Backend APIs',
    desc: 'Express, RESTful endpoints, GraphQL, auth, microservices.',
    target: 'skills',
    keywords: ['nodejs', 'node', 'express', 'backend', 'api', 'graphql', 'rest'],
  },
  {
    id: 'skill-db',
    category: 'skill',
    title: 'PostgreSQL, Prisma & Redis',
    desc: 'Relational modeling, Prisma ORM, MongoDB, Redis caching.',
    target: 'skills',
    keywords: ['database', 'postgres', 'postgresql', 'prisma', 'redis', 'mongodb', 'sql'],
  },
  {
    id: 'skill-anim',
    category: 'skill',
    title: 'GSAP & Framer Motion',
    desc: 'Fluid 60fps micro-interactions, scroll triggers, page transitions.',
    target: 'skills',
    keywords: ['animation', 'gsap', 'framer', 'motion', 'creative', 'transitions', 'scroll'],
  },
  {
    id: 'skill-tailwind',
    category: 'skill',
    title: 'Tailwind CSS & Design Tokens',
    desc: 'Design tokens, responsive layouts, dark and light themes.',
    target: 'skills',
    keywords: ['tailwind', 'css', 'design', 'tokens', 'styles', 'responsive', 'themes'],
  },
  {
    id: 'skill-devops',
    category: 'skill',
    title: 'Docker, Git & CI/CD',
    desc: 'GitHub Actions, Docker containers, AWS, and Vercel deployments.',
    target: 'skills',
    keywords: ['docker', 'git', 'github', 'actions', 'cicd', 'aws', 'vercel', 'devops'],
  },

  // Contact & socials
  {
    id: 'contact-mail',
    category: 'contact',
    title: 'Email (bikashdhakal546@gmail.com)',
    desc: 'Direct email link — always open for projects.',
    href: 'mailto:bikashdhakal546@gmail.com',
    keywords: ['email', 'mail', 'gmail', 'contact', 'write', 'inbox'],
  },
  {
    id: 'contact-github',
    category: 'contact',
    title: 'GitHub (@Dhakal009)',
    desc: 'Open source contributions, projects, and repositories.',
    href: 'https://github.com/Dhakal009',
    keywords: ['github', 'code', 'git', 'repo', 'source', 'profile'],
  },
  {
    id: 'contact-linkedin',
    category: 'contact',
    title: 'LinkedIn Profile',
    desc: 'Connect professionally on LinkedIn.',
    href: 'https://linkedin.com/in/bikash-dhakal',
    keywords: ['linkedin', 'social', 'network', 'connect', 'career'],
  },
  {
    id: 'contact-twitter',
    category: 'contact',
    title: 'Twitter / X Profile',
    desc: 'Thoughts on full stack development and DevOps.',
    href: 'https://twitter.com/bikash_dhakal',
    keywords: ['twitter', 'x', 'social', 'tweet'],
  },
];

const words = (text) => text.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);

const INDEX = SEARCH_DATABASE.map((item, order) => ({
  item,
  order,
  title: item.title.toLowerCase(),
  titleWords: words(item.title),
  kws: [...item.keywords.map((k) => k.toLowerCase()), item.category, `${item.category}s`],
  desc: item.desc.toLowerCase(),
  descWords: words(item.desc),
}));

function withinOneEdit(a, b) {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (la > lb) i++;
    else if (lb > la) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (la - i) + (lb - j) <= 1;
}

function isSubsequence(needle, hay) {
  let i = 0;
  for (const ch of hay) {
    if (ch === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
}

function scoreToken(token, e) {
  let best = 0;
  if (e.title.startsWith(token)) best = 100;
  else if (e.titleWords.some((w) => w.startsWith(token))) best = 80;
  else if (e.title.includes(token)) best = 55;

  for (const k of e.kws) {
    if (k === token) best = Math.max(best, 90);
    else if (k.startsWith(token)) best = Math.max(best, 65);
    else if (token.length >= 2 && k.includes(token)) best = Math.max(best, 30);
  }

  if (best < 30) {
    if (e.descWords.some((w) => w.startsWith(token))) best = Math.max(best, 22);
    else if (e.desc.includes(token)) best = Math.max(best, 12);
  }

  if (best === 0 && token.length >= 4) {
    if ([...e.titleWords, ...e.kws].some((w) => withinOneEdit(token, w))) best = 18;
  }
  if (best === 0 && token.length >= 3 && isSubsequence(token, e.title)) best = 8;

  return best;
}

export function searchPortfolio(query, limit = 3) {
  const tokens = (query || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];

  const rows = [];
  for (const entry of INDEX) {
    let total = 0;
    let ok = true;
    for (const t of tokens) {
      const s = scoreToken(t, entry);
      if (!s) {
        ok = false;
        break;
      }
      total += s;
    }
    if (ok) rows.push({ item: entry.item, score: total, order: entry.order });
  }
  rows.sort((a, b) => b.score - a.score || a.order - b.order);
  return rows.slice(0, limit).map((r) => r.item);
}

const NAV_PREFIX_RE =
  /^(?:go to|navigate to|jump to|scroll to|take me to|bring me to|open|visit|show me|show|view|see)\s+(?:the\s+)?/i;
const NAV_SUFFIX_RE = /\s+(?:page|section|tab|view|demo)$/i;
const NAV_CATEGORIES = new Set(['page', 'section', 'project', 'contact']);

/**
 * Returns the target portfolio item if the user's input is a direct page/section/project
 * navigation request (e.g., "resume", "about", "skills", "go to projects", "open github"),
 * or null if the input should be handled as normal chat.
 */
export function findNavigationMatch(query) {
  const raw = (query || '').trim();
  if (!raw || raw.length < 2) return null;

  const hasQuestionMark = raw.includes('?');
  const hasNavPrefix = NAV_PREFIX_RE.test(raw);
  if (hasQuestionMark && !hasNavPrefix) return null;

  const withoutPrefix = raw.replace(NAV_PREFIX_RE, '').replace(/[?!.]+$/g, '').trim().toLowerCase();
  if (!withoutPrefix) return null;

  const candidateFull = withoutPrefix;
  const candidateStripped = withoutPrefix.replace(NAV_SUFFIX_RE, '').trim();
  const wordCount = candidateFull.split(/\s+/).filter(Boolean).length;

  // Without an explicit navigation verb ("go to ..."), only auto-navigate on short 1-3 word targets
  if (!hasNavPrefix && wordCount > 3) return null;

  const candidates =
    candidateStripped && candidateStripped !== candidateFull
      ? [candidateFull, candidateStripped]
      : [candidateFull];

  let best = null;
  let bestScore = 0;

  for (const entry of INDEX) {
    if (!hasNavPrefix && !NAV_CATEGORIES.has(entry.item.category)) continue;

    let entryScore = 0;
    for (const cand of candidates) {
      if (entry.title === cand) {
        entryScore = Math.max(entryScore, 120);
      } else if (entry.kws.some((kw) => kw === cand)) {
        entryScore = Math.max(entryScore, 110);
      } else if (entry.titleWords.length === 1 && entry.titleWords[0] === cand) {
        entryScore = Math.max(entryScore, 105);
      } else if (
        !cand.includes(' ') &&
        cand.length >= 4 &&
        entry.kws.some((kw) => !kw.includes(' ') && withinOneEdit(cand, kw))
      ) {
        entryScore = Math.max(entryScore, 85);
      } else if (hasNavPrefix) {
        const tokens = cand.split(/\s+/).filter(Boolean);
        let sum = 0;
        let allHit = tokens.length > 0;
        for (const t of tokens) {
          const s = scoreToken(t, entry);
          if (s < 30) {
            allHit = false;
            break;
          }
          sum += s;
        }
        if (allHit) entryScore = Math.max(entryScore, Math.min(95, sum / tokens.length));
      }
    }

    if (entryScore > bestScore) {
      bestScore = entryScore;
      best = entry.item;
    }
  }

  return bestScore >= 65 ? best : null;
}
