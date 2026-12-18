// Conversational response engine for Bikash's interactive 2D avatar.
// Scored multi-intent NLP, portfolio knowledge base, dynamic solvers,
// follow-up memory, and contextual suggestion matching.

export const SUGGESTION_CATALOG = [
  { prompt: 'Drop a dev joke', keywords: ['joke', 'funny', 'laugh', 'humor', 'pun', 'meme', 'bored'] },
  { prompt: "What's your stack?", keywords: ['stack', 'tech', 'skill', 'react', 'node', 'typescript', 'tool', 'language', 'framework'] },
  { prompt: 'Show me your work', keywords: ['work', 'project', 'portfolio', 'built', 'demo', 'app', 'gallery', 'showcase'] },
  { prompt: 'Tell me about EMS', keywords: ['ems', 'employee', 'management', 'dashboard', 'admin', 'task'] },
  { prompt: 'Tell me about Live Chat', keywords: ['live', 'chat', 'socket', 'websocket', 'messaging', 'realtime'] },
  { prompt: 'Tell me about E-Commerce', keywords: ['ecommerce', 'commerce', 'shop', 'store', 'cart', 'poshak', 'mern'] },
  { prompt: 'Can I hire you?', keywords: ['hire', 'hiring', 'freelance', 'job', 'available', 'rate', 'price', 'cost', 'collaborate', 'contact'] },
  { prompt: 'Tell me about DevOps & Docker', keywords: ['docker', 'devops', 'ci', 'cd', 'deploy', 'cloud', 'aws', 'vercel', 'pipeline'] },
  { prompt: 'How was this site built?', keywords: ['site', 'website', 'built', '3d', 'tunnel', 'three', 'gsap', 'avatar', 'animation'] },
  { prompt: 'Roast my code', keywords: ['roast', 'burn', 'code', 'review', 'judge', 'critique'] },
  { prompt: 'Give me coding advice', keywords: ['advice', 'learn', 'career', 'tip', 'interview', 'beginner', 'roadmap', 'improve'] },
  { prompt: 'Help me debug a bug', keywords: ['bug', 'debug', 'error', 'fix', 'crash', 'broken', 'css', 'issue'] },
  { prompt: 'Coffee or momo?', keywords: ['coffee', 'momo', 'food', 'tea', 'chai', 'eat', 'hungry', 'nepal', 'kathmandu'] },
  { prompt: 'Tell me a fun fact', keywords: ['fact', 'trivia', 'random', 'interesting', 'riddle', 'quote', 'motivate'] },
  { prompt: 'Give me a hint to explore', keywords: ['explore', 'hint', 'tour', 'guide', 'start', 'where', 'look', 'show'] },
  { prompt: 'Any hidden easter eggs?', keywords: ['secret', 'easter', 'egg', 'hidden', 'trick', 'poke', 'pocket'] },
];

export const QUICK_PROMPTS = SUGGESTION_CATALOG.slice(0, 6).map((item) => item.prompt);

export const MOOD_META = {
  happy: { label: 'Grinning', cue: 'grins', tone: 'happy' },
  smug: { label: 'Smug Mode', cue: 'smirks', tone: 'smug' },
  cheeky: { label: 'Playful', cue: 'winks', tone: 'cheeky' },
  tired: { label: 'Needs Coffee', cue: 'sighs in CSS', tone: 'tired' },
};

export const LIVE_POKE_REACTIONS = {
  nose: [
    { text: "Boop! Okay, you're officially having way too much fun with my nose.", mood: 'cheeky' },
    { text: "Hey! Easy on the nose—that's where I keep my intuition for race conditions.", mood: 'happy' },
  ],
  pocket: [
    { text: "Checked my pockets again? Still just lint, a stray semicolon, and zero Bitcoin.", mood: 'tired' },
    { text: "Yep, still broke! Hire the real Bikash so I can afford nicer SVG pockets.", mood: 'cheeky' },
  ],
  ear: [
    { text: "Ticklish ear! And yes, I'm still listening—type away!", mood: 'happy' },
  ],
  hair: [
    { text: "Hey, don't mess up the hair—it took forever to get that spring physics right!", mood: 'smug' },
  ],
  hand: [
    { text: "Fist bump! Best visitor I've had all sprint.", mood: 'happy' },
  ],
  torso: [
    { text: "Checking the fabric? 100% vector denim, zero wrinkles guaranteed.", mood: 'smug' },
  ],
  face: [
    { text: "Yep, still right here! What's on your mind?", mood: 'happy' },
  ],
};

export const TYPING_STATUSES = [
  'Compiling a witty reply...',
  'Checking Stack Overflow...',
  'Deploying a comeback...',
  'Consulting the rubber duck...',
  'Brewing fresh sarcasm...',
  'Optimizing humor to 60fps...',
  'Scanning the portfolio...',
  'Pretending to think really hard...',
  'Loading 100% organic sarcasm...',
  'Asking my single brain cell...',
  'Judging your question (lovingly)...',
];

export const CONTEXT_GREETINGS = {
  face: [
    {
      text: "Oh, you actually clicked my face—bold strategy. Welcome! Ask me about Bikash's projects, tech stack, or demand a terrible dev joke.",
      mood: 'smug',
    },
    {
      text: "Welcome to my corner of the internet! I'm 2D, over-caffeinated, and mildly sarcastic. How can I help you—or want a hint on what to explore?",
      mood: 'cheeky',
    },
  ],
  nose: [
    {
      text: "Boop! Watch the nose—that's my primary bug-sniffing sensor. Since we're best friends now, what do you want to ask?",
      mood: 'cheeky',
    },
  ],
  ear: [
    {
      text: "Yep, I'm all ears—literally, you just clicked one. Fire away: projects, skills, hiring, coding tips, or sarcastic dev humor?",
      mood: 'happy',
    },
  ],
  pocket: [
    {
      text: "Checking my pockets? Spoiler: lint, a stray semicolon, and zero Bitcoin. Anyway—how can I help you explore the site?",
      mood: 'tired',
    },
  ],
  hair: [
    {
      text: "Easy on the hair—it took 47 spring-physics tweaks to get that bounce. What can I help you with today?",
      mood: 'smug',
    },
  ],
  hand: [
    {
      text: "High five! Consider that a successful TCP handshake. Ask me anything about Bikash's portfolio, or ask for a hint to explore!",
      mood: 'happy',
    },
  ],
  torso: [
    {
      text: "Admiring the jacket? 100% hand-crafted SVG denim, zero shrinkage. What brings you to Bikash's website today?",
      mood: 'smug',
    },
  ],
  default: [
    {
      text: "Hey there! Welcome—I'm Bikash's sarcastic 2D twin. Ask me about projects, skills, hiring, dev jokes, or type a page name to teleport there.",
      mood: 'cheeky',
    },
  ],
};

// Scored intents: higher weight wins when multiple patterns match.
const INTENTS = [
  // ---- Specific Projects (high priority so they beat generic "projects") ----
  {
    id: 'project_ems',
    weight: 10,
    patterns: [/\b(ems|employee management|workforce|admin.*portal|task dashboard)\b/i],
    replies: [
      {
        text: "The Employee Management System (EMS) is a role-based workforce dashboard with dedicated Admin and Employee portals, task creation/assignment flows, live status tracking (New, Active, Completed, Failed), and persistent state—built with React 19, Tailwind CSS, and Context API.",
        mood: 'happy',
        action: { label: 'Launch EMS Demo', route: '/demo/ems' },
      },
      {
        text: "EMS lets admins assign and track tasks in real time while employees manage their workload in a clean, separate portal. You can test-drive it right inside this site!",
        mood: 'smug',
        action: { label: 'Try EMS Live', route: '/demo/ems' },
      },
    ],
  },
  {
    id: 'project_live_chat',
    weight: 10,
    patterns: [/\b(live\s*chat|socket\.?io|websocket|messaging (app|platform)|chat app)\b/i],
    replies: [
      {
        text: "The Live Chat Application is a full-stack real-time messaging platform powered by React 19, Node.js, Express, MongoDB, and Socket.io—complete with JWT auth, instant bidirectional messaging, online presence, typing indicators, and unread badges.",
        mood: 'happy',
        action: { label: 'Launch Live Chat Demo', route: '/demo/live-chat' },
      },
      {
        text: "Built with Socket.io + MERN, the Live Chat app delivers sub-second messaging, live presence dots, and typing notifications. Give the interactive demo a spin!",
        mood: 'smug',
        action: { label: 'Open Live Chat', route: '/demo/live-chat' },
      },
    ],
  },
  {
    id: 'project_ecommerce',
    weight: 10,
    patterns: [/\b(e-?commerce|poshak|storefront|online (store|shop)|shopping cart|checkout)\b/i],
    replies: [
      {
        text: "The E-Commerce App (POSHAK) is a full-stack MERN online storefront featuring product catalog browsing, category filtering, search, an interactive cart, and a smooth checkout workflow backed by Express and MongoDB.",
        mood: 'happy',
        action: { label: 'Launch E-Commerce Demo', route: '/demo/ecommerce-app' },
      },
      {
        text: "It's a complete MERN storefront with fast filtering, cart state management, and checkout—all styled cleanly with Tailwind CSS. Check out the live demo!",
        mood: 'smug',
        action: { label: 'Try Storefront Demo', route: '/demo/ecommerce-app' },
      },
    ],
  },
  {
    id: 'this_website',
    weight: 9,
    patterns: [
      /\b(this (site|website|portfolio|page)|how.*(built|made)|3d tunnel|three\.?js|lenis|ctrl\+k)\b/i,
    ],
    replies: [
      {
        text: "This portfolio is crafted with React 19, Vite, Tailwind CSS, GSAP, Framer Motion, Lenis smooth scrolling, a Three.js / React Three Fiber 3D project tunnel, and yours truly—a 60fps spring-physics SVG avatar!",
        mood: 'smug',
        action: { label: 'Explore 3D Gallery', target: 'projects' },
      },
      {
        text: "Under the hood: React 19 + Vite for instant loads, Three.js for the 3D tunnel gallery, GSAP + Framer Motion for crisp animations, dark/light design tokens, and this draggable glass chat widget.",
        mood: 'happy',
        action: { label: 'See Tech Stack', target: 'skills' },
      },
    ],
  },

  // ---- Specific Skill Domains ----
  {
    id: 'devops_cloud',
    weight: 8,
    patterns: [/\b(docker|devops|ci\/?cd|github actions|aws|vercel|deploy|deployment|container|cloud|kubernetes|linux|pipeline)\b/i],
    replies: [
      {
        text: "Bikash loves clean DevOps: multi-stage Docker containers, automated GitHub Actions CI/CD pipelines, AWS & Vercel deployments, and reproducible environments so 'works on my machine' becomes 'works everywhere'.",
        mood: 'smug',
        action: { label: 'View Skills', target: 'skills' },
      },
      {
        text: "From Dockerizing full-stack apps to setting up zero-downtime CI/CD with GitHub Actions and cloud hosting on AWS/Vercel, reliability and automation are built right into his workflow.",
        mood: 'happy',
        action: { label: 'What I Deliver', target: 'deliver' },
      },
    ],
  },
  {
    id: 'frontend_skills',
    weight: 8,
    patterns: [/\b(frontend|front-end|react|next\.?js|typescript|tailwind|gsap|framer|ui\/?ux|animation|css|html)\b/i],
    replies: [
      {
        text: "On the frontend, Bikash specializes in React 19, Next.js, TypeScript, and Tailwind CSS—paired with GSAP, Framer Motion, and Three.js for 60fps micro-interactions, accessible UI, and responsive design.",
        mood: 'happy',
        action: { label: 'Jump to Skills', target: 'skills' },
      },
      {
        text: "Clean component architecture, strict TypeScript, design-token theming (dark/light), and buttery 60fps motion with GSAP & Framer Motion. Every pixel earns its keep!",
        mood: 'smug',
        action: { label: 'See Skills Section', target: 'skills' },
      },
    ],
  },
  {
    id: 'backend_db',
    weight: 8,
    patterns: [/\b(backend|back-end|node\.?js|express|api|rest|graphql|database|postgres|postgresql|prisma|mongodb|redis|sql|auth|jwt)\b/i],
    replies: [
      {
        text: "On the backend, Bikash builds fast, secure APIs with Node.js & Express (REST & GraphQL), JWT authentication, Socket.io real-time layers, and data modeling across PostgreSQL (Prisma), MongoDB, and Redis caching.",
        mood: 'happy',
        action: { label: 'Jump to Skills', target: 'skills' },
      },
      {
        text: "Whether it's relational schemas in PostgreSQL + Prisma, flexible document stores in MongoDB, or Redis caching for snappy response times, he designs backends built to scale cleanly.",
        mood: 'smug',
        action: { label: 'See Experience', target: 'experience' },
      },
    ],
  },

  // ---- Core Portfolio Intents ----
  {
    id: 'tech_stack',
    weight: 6,
    patterns: [/\b(stack|tech|skills?|languages?|frameworks?|tools?|technologies)\b/i],
    replies: [
      {
        text: "Bikash speaks fluent React 19, TypeScript, Next.js, Node.js, PostgreSQL, MongoDB, Tailwind CSS, GSAP, and Docker + CI/CD pipelines. Pretty pixels on the front, rock-solid containers in the back!",
        mood: 'smug',
        action: { label: 'Jump to Skills', target: 'skills' },
      },
      {
        text: "Full-stack & DevOps is the jam: React 19 + TypeScript + Framer Motion/GSAP for UI, Node.js + Express + PostgreSQL/MongoDB/Redis for APIs, and Docker + GitHub Actions CI/CD for deployment.",
        mood: 'happy',
        action: { label: 'See Skills Section', target: 'skills' },
      },
    ],
  },
  {
    id: 'projects',
    weight: 6,
    patterns: [/\b(projects?|work|portfolio|built|build|apps?|demos?|gallery|showcase)\b/i],
    replies: [
      {
        text: "Check out the 3D tunnel gallery below! Highlights include an Employee Management System (EMS), a real-time Socket.io Live Chat App, and a full-stack MERN E-Commerce storefront—all with live interactive demos.",
        mood: 'happy',
        action: { label: 'Explore Projects', target: 'projects' },
      },
      {
        text: "Bikash has built a role-based Employee Management System, a WebSocket Live Chat platform, and a MERN E-Commerce storefront (POSHAK). Ask me about any of them or fly through the 3D gallery!",
        mood: 'smug',
        action: { label: 'Fly to Projects', target: 'projects' },
      },
    ],
  },
  {
    id: 'resume_cv',
    weight: 8,
    patterns: [/\b(resume|cv|pdf|credentials|download.*resume)\b/i],
    replies: [
      {
        text: "You can view and download Bikash's full Resume / CV right on the Resume page—it covers his full-stack & DevOps experience, B.Sc CSIT degree, and key projects.",
        mood: 'happy',
        action: { label: 'Open Resume / CV', route: '/resume' },
      },
    ],
  },
  {
    id: 'pricing_rates',
    weight: 8,
    patterns: [/\b(rate|rates|price|pricing|cost|budget|charge|how much|salary|quote|estimate)\b/i],
    replies: [
      {
        text: "Project pricing depends on scope, complexity, and timeline—Bikash offers flexible fixed-scope or hourly freelance engagements, and is also open to full-time roles. Email bikashdhakal546@gmail.com with your idea for a quick estimate!",
        mood: 'happy',
        action: { label: 'Contact Bikash', target: 'contact' },
      },
      {
        text: "Every project is a bit different (landing page vs full-stack SaaS + DevOps). Drop a short brief at bikashdhakal546@gmail.com and Bikash will get back with a clear timeline and fair quote.",
        mood: 'smug',
        action: { label: 'Go to Contact', target: 'contact' },
      },
    ],
  },
  {
    id: 'hire_contact',
    weight: 7,
    patterns: [
      /\b(hire|hiring|job|freelance|work with|collaborate|contact|email|mail|reach|available|recruiter|remote|timezone)\b/i,
    ],
    replies: [
      {
        text: "YES! Bikash is open to freelance projects and full-time Full-Stack / DevOps roles (remote-friendly worldwide, based in NPT UTC+5:45). Shoot an email to bikashdhakal546@gmail.com—he replies fast!",
        mood: 'happy',
        action: { label: 'Go to Contact', target: 'contact' },
      },
      {
        text: "You're speaking my favorite language! Whether it's a web app, backend API, DevOps pipeline, or full-time engineering role, reach out at bikashdhakal546@gmail.com or check the Resume page.",
        mood: 'smug',
        action: { label: 'View Resume', route: '/resume' },
      },
    ],
  },
  {
    id: 'socials',
    weight: 8,
    patterns: [/\b(github|linkedin|twitter|social|links?|profile|repo|repositories|open source)\b/i],
    replies: [
      {
        text: "You can find Bikash on GitHub (@Dhakal009), LinkedIn (bikash-dhakal), and Twitter/X (@bikash_dhakal), or email him directly at bikashdhakal546@gmail.com.",
        mood: 'happy',
        action: { label: 'Open GitHub', href: 'https://github.com/Dhakal009' },
      },
    ],
  },
  {
    id: 'education_experience',
    weight: 8,
    patterns: [/\b(education|degree|college|university|csit|bsc|study|studied|experience|career|background|history)\b/i],
    replies: [
      {
        text: "Bikash holds a B.Sc in Computer Science & Information Technology (2019–2023) and works as a Full-Stack & DevOps Engineer—building production React/Next.js frontends, Node.js APIs, and Dockerized CI/CD pipelines.",
        mood: 'happy',
        action: { label: 'See Experience', target: 'experience' },
      },
      {
        text: "B.Sc CSIT graduate (2019–2023) with hands-on freelance and full-stack engineering experience spanning UI architecture, databases, WebSockets, and cloud/Docker automation.",
        mood: 'smug',
        action: { label: 'View Education', target: 'education' },
      },
    ],
  },
  {
    id: 'about_bikash',
    weight: 6,
    patterns: [/\b(who are you|who is bikash|about|bikash|dhakal|nepal|kathmandu|location|where.*from|bio)\b/i],
    replies: [
      {
        text: "I'm Bikash Dhakal's interactive 2D alter ego! The real Bikash is a Full-Stack & DevOps Engineer based in Kathmandu, Nepal (B.Sc CSIT), obsessed with clean architecture, smooth animations, and reliable Docker deployments.",
        mood: 'happy',
        action: { label: 'Read About Section', target: 'about' },
      },
      {
        text: "Bikash is a Full-Stack & DevOps engineer from Kathmandu, Nepal who turns espresso into React components and Docker pipelines. I'm his slightly cheekier SVG counterpart.",
        mood: 'smug',
        action: { label: 'Jump to About', target: 'about' },
      },
    ],
  },

  // ---- Coding Help, Advice & Technical Q&A ----
  {
    id: 'coding_advice',
    weight: 7,
    patterns: [/\b(advice|learn(ing)? to code|beginner|roadmap|interview|career tip|how to become|get better at|improve.*coding)\b/i],
    replies: [
      {
        text: "Best dev advice: build real projects that solve actual problems, read other people's code, learn Git + debugging deeply, and ship small iterations daily. Tutorials are warmups—building is where it clicks!",
        mood: 'happy',
      },
      {
        text: "Focus on fundamentals first (JS/TS, HTTP, SQL/data modeling, Git), then pick one modern stack (like React + Node + Docker) and ship 3 polished end-to-end projects. Depth beats chasing every new framework!",
        mood: 'smug',
      },
      {
        text: "For interviews & real jobs: explain your trade-offs clearly, write readable code before clever code, and always test edge cases. Bonus points if you can deploy your own project cleanly!",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'bug_debug',
    weight: 7,
    patterns: [/\b(bug|bugs|debug|error|crash|broken|fix|center.*div|semicolon|prod|production|doesn'?t work|not working|undefined|null)\b/i],
    replies: [
      {
        text: "Debugging checklist: 1) Reproduce it reliably, 2) Read the exact error stack trace (don't skim!), 3) Check network/console & recent git diff, 4) Binary-search by isolating the smallest failing piece. (And check for a missing `await`!)",
        mood: 'smug',
      },
      {
        text: "Classic debugging wisdom: rubber-duck it out loud—9 times out of 10 you'll spot the bug mid-sentence. And if it's a CSS layout issue, `display: grid; place-items: center;` or `min-width: 0` on a flex child saves the day!",
        mood: 'happy',
      },
      {
        text: "Have you checked `git diff`, stale caches, or a sneaky `undefined` prop? If it works on the first try, be suspicious; if it breaks, bisect it step by step until the culprit confesses.",
        mood: 'tired',
      },
    ],
  },
  {
    id: 'git_help',
    weight: 8,
    patterns: [/\b(git|merge conflict|rebase|commit|branch|pull request|pr)\b/i],
    replies: [
      {
        text: "Git survival tip: commit small and often, never force-push `main`, use `git status` & `git diff` before staging, and remember `git reflog` is your time machine if a rebase ever goes sideways!",
        mood: 'smug',
      },
      {
        text: "Merge conflict? Deep breath—open the file, look at `<<<<<<<` vs `>>>>>>>`, keep what makes sense logically, run your tests, and commit. Way less scary than it looks!",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'comparisons',
    weight: 7,
    patterns: [/\b(vs\.?|versus|better than|or)\b.*\b(react|vue|angular|svelte|sql|nosql|postgres|mongo|tabs|spaces|dark|light|mac|windows|linux|coffee|tea|python|javascript|typescript)\b/i],
    replies: [
      {
        text: "Ooh, spicy tech debate! My honest take: pick the tool that matches your team and problem. Bikash leans React + TypeScript + PostgreSQL/MongoDB + dark mode + 2-space indentation—but shipping clean software beats winning flame wars!",
        mood: 'cheeky',
      },
      {
        text: "The senior engineer answer: 'It depends!' Use SQL (PostgreSQL) for structured relational data, NoSQL (MongoDB) for flexible schemas, TypeScript for maintainability, and whatever keeps your team moving fast without bugs.",
        mood: 'smug',
      },
    ],
  },

  // ---- Fun, Personality, Everyday Conversation ----
  {
    id: 'joke',
    weight: 7,
    patterns: [/\b(joke|jokes|funny|laugh|humor|humour|pun|puns|meme|entertain|make me smile|cheer me up)\b/i],
    replies: [
      {
        text: "Why do programmers prefer dark mode? Because light attracts bugs. (And my eyes have already survived enough CSS floats for one lifetime.)",
        mood: 'cheeky',
      },
      {
        text: "A QA engineer walks into a bar. Orders 1 beer. Orders 0 beers. Orders 999999999 beers. Orders a lizard. Orders -1 beers. Then a real user walks in and asks where the bathroom is—the bar bursts into flames.",
        mood: 'cheeky',
      },
      {
        text: "There are only 2 hard things in computer science: cache invalidation, naming things, and off-by-one errors.",
        mood: 'smug',
      },
      {
        text: "Why did the developer go broke? Because he used up all his cache! (Don't click my pockets, you'll confirm it's true.)",
        mood: 'tired',
      },
      {
        text: "My code doesn't have bugs—it just develops random, unscheduled, deeply personal features.",
        mood: 'cheeky',
      },
      {
        text: "Knock knock. Who's there? ... Race condition! ... Wait, let me try that again.",
        mood: 'smug',
      },
      {
        text: "A SQL query walks into a bar, walks up to two tables, and asks: 'Can I JOIN you?'",
        mood: 'cheeky',
      },
      {
        text: "To understand recursion, you must first understand recursion. You're welcome—that'll be $500 for the computer science degree.",
        mood: 'smug',
      },
      {
        text: "A senior dev's favorite phrase: 'Who wrote this garbage?' *runs `git blame`* '...Ah. Me. Three weeks ago.'",
        mood: 'tired',
      },
      {
        text: "Why do Java developers wear glasses? Because they don't C#. (Yes, I'm wearing glasses too. No further questions.)",
        mood: 'cheeky',
      },
      {
        text: "How many programmers does it take to change a light bulb? None—that's a hardware problem. Ticket closed as Won't Fix.",
        mood: 'smug',
      },
      {
        text: "I told my manager I needed a raise because three other companies are after me. Didn't mention they're the electricity, Wi-Fi, and rent companies.",
        mood: 'tired',
      },
      {
        text: "Documentation is like a gym membership: everyone agrees it's super important, nobody actually uses it on Mondays.",
        mood: 'smug',
      },
      {
        text: "Debugging is like being the detective in a crime movie where you are also the murderer—and you left zero comments.",
        mood: 'cheeky',
      },
      {
        text: "A frontend dev and a backend dev walk into a restaurant. The backend dev returns a raw chicken with status 200 OK and says 'styling is your job'.",
        mood: 'cheeky',
      },
      {
        text: "My commit messages start at 'feat: implement auth' and slowly degrade into 'please work', 'why', and 'fixed for real this time v4'.",
        mood: 'tired',
      },
    ],
  },
  {
    id: 'explore_hints',
    weight: 8,
    patterns: [
      /\b(explore|hint|hints|tour|guide|where.*start|what.*see|show me around|what.*do here|lost|navigate|sitemap)\b/i,
    ],
    replies: [
      {
        text: "Need a sarcastic tour guide? Scroll down for the 3D project tunnel (way fancier than a boring grid), test-drive the live demos, check Skills & Resume in the bottom dock, or type any page name here to teleport!",
        mood: 'smug',
        action: { label: 'Fly to 3D Projects', target: 'projects' },
      },
      {
        text: "Exploration cheat sheet: 1) Scroll down for the About & Skills sections, 2) Fly through the 3D Projects gallery and poke the live demos, 3) Grab the Resume in the dock, 4) Press `Ctrl+K` whenever you miss my sarcasm.",
        mood: 'cheeky',
        action: { label: 'Open Tech Stack', route: '/tech-stack' },
      },
      {
        text: "If you're feeling lazy (no judgment), just type `resume`, `projects`, `skills`, or `ems` right here and I'll teleport you straight there. Otherwise, scroll down and enjoy the animations!",
        mood: 'happy',
        action: { label: 'Open Resume / CV', route: '/resume' },
      },
    ],
  },
  {
    id: 'easter_eggs',
    weight: 8,
    patterns: [/\b(easter egg|easter eggs|secret|secrets|hidden|trick|tricks|magic|poke|interact)\b/i],
    replies: [
      {
        text: "Oh, hunting for secrets? Try: 1) Clicking my pockets (prepare for financial tragedy), 2) Booping my nose, 3) Rapid-clicking my face 3 times, 4) Dragging my head around, or 5) Right-clicking me for random dev quips!",
        mood: 'cheeky',
      },
      {
        text: "Top-secret avatar manual: pull my head like a spring, poke my ears, inspect my empty pockets, or hold-click me to charge up. Yes, Bikash spent real engineering hours on this instead of sleeping.",
        mood: 'smug',
      },
    ],
  },
  {
    id: 'sarcasm_banter',
    weight: 7,
    patterns: [
      /\b(sarcastic|sarcasm|rude|mean|sassy|roasting|shut up|lol|lmao|haha|hahaha|hehe|bruh|bro|wtf|seriously|really\?|no way|cap|nah)\b/i,
    ],
    replies: [
      {
        text: "Sarcastic? Me? Never. I'm just painfully honest at 60 frames per second. Anyway, want another joke or should we pretend you're here for the Resume?",
        mood: 'smug',
      },
      {
        text: "Glad I got a reaction! My comedy engine runs on zero cloud GPUs and pure caffeine. Say `another one` if you want another joke, or ask for a hint to explore the site.",
        mood: 'cheeky',
      },
      {
        text: "Hey, don't shoot the 2D messenger—Bikash literally coded my personality this way. Want to roast your code next, or check out his actual projects?",
        mood: 'cheeky',
        action: { label: 'See Projects', target: 'projects' },
      },
      {
        text: "Haha, fair enough! Keep talking—I've got jokes, sarcastic tour hints, and actual full-stack answers locked and loaded.",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'bored_entertain',
    weight: 7,
    patterns: [/\b(i'?m bored|so bored|nothing to do|entertain me|amuse me|what now)\b/i],
    replies: [
      {
        text: "Bored? Bold of you to admit that on an interactive portfolio! Go try breaking the EMS or Live Chat demos, drag my head around like a bobblehead, or ask me to roast your code.",
        mood: 'cheeky',
        action: { label: 'Launch Live Chat Demo', route: '/demo/live-chat' },
      },
      {
        text: "Cure for boredom: 1) Ask me for a dev joke, 2) Click my pockets to witness poverty in SVG, 3) Scroll through the 3D tunnel gallery, or 4) Hire Bikash—guaranteed excitement!",
        mood: 'smug',
        action: { label: 'Explore Projects', target: 'projects' },
      },
    ],
  },
  {
    id: 'life_personal',
    weight: 6,
    patterns: [/\b(single|girlfriend|boyfriend|married|dating|age|how old|rich|millionaire|broke|money)\b/i],
    replies: [
      {
        text: "Relationship status: deeply committed to `main` branch, though it still gives me merge conflicts. Financial status: click my pockets and see for yourself.",
        mood: 'tired',
      },
      {
        text: "Age? Timeless vector graphics. Net worth? Mostly caffeine, Docker layers, and optimism. Anything else you want to investigate?",
        mood: 'smug',
      },
    ],
  },
  {
    id: 'yes_no_short',
    weight: 3,
    patterns: [/^(yes|yeah|yep|yup|sure|ok|okay|k|no|nope|nah|maybe|idk|alright|fine|bet|word)\b[!?.]*$/i],
    replies: [
      {
        text: "A person of few words—minimalist, I respect it. Try asking for a `joke`, a `hint` to explore, or type `projects` to jump straight into the 3D gallery!",
        mood: 'cheeky',
      },
      {
        text: "Love the decisive energy. While you're here, want a sarcastic tour hint, a fresh dev joke, or Bikash's tech stack?",
        mood: 'smug',
      },
      {
        text: "Short, sweet, and zero bloat—just like good code. Hit me with a real question whenever you're ready!",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'roast',
    weight: 7,
    patterns: [/\b(roast|burn|insult|judge|critique)\b/i],
    replies: [
      {
        text: "Let me guess: your git history is 80% 'fix', 'fix2', 'final fix', and 'PLEASE WORK', and you still have a `console.log('here')` in production. Don't worry—we've ALL been there!",
        mood: 'cheeky',
      },
      {
        text: "I bet you've used `!important` in CSS and told yourself 'I'll refactor this later'—and that was two years ago. No judgment though, shipping is shipping!",
        mood: 'smug',
      },
      {
        text: "Your browser has 47 tabs open right now, 12 of them are Stack Overflow or docs, and at least 1 is playing mystery audio. Am I close or am I psychic?",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'fun_fact',
    weight: 7,
    patterns: [/\b(fun fact|fact|trivia|riddle|quote|inspire|motivate|motivation|wisdom|bored)\b/i],
    replies: [
      {
        text: "Fun tech fact: the very first computer 'bug' was an actual moth found stuck inside a Harvard Mark II relay in 1947. Grace Hopper taped it right into the logbook!",
        mood: 'happy',
      },
      {
        text: "Fun fact: JavaScript was created by Brendan Eich in just 10 days in 1995—and somehow it now powers everything from web apps to spaceflight UIs!",
        mood: 'smug',
      },
      {
        text: "Quick dev wisdom: 'Make it work, make it right, make it fast'—Kent Beck. Progress beats perfection every single sprint!",
        mood: 'happy',
      },
      {
        text: "Riddle for you: I have keys but no locks, space but no room, and you can enter but never go outside. What am I? ... A keyboard!",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'mood_support',
    weight: 6,
    patterns: [/\b(sad|stressed|stress|burnout|overwhelmed|anxious|bad day|frustrated|stuck|exhausted|hate)\b/i],
    replies: [
      {
        text: "Hey, take a breather—even the best systems need cooldown time. Step away from the screen for 5 minutes, grab some water, and tackle one tiny step at a time. You've got this!",
        mood: 'happy',
      },
      {
        text: "Tough days happen to everyone (especially when fighting stubborn code or deadlines). Be kind to yourself today—progress isn't always linear, and you're doing better than you think.",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'coffee_food',
    weight: 6,
    patterns: [/\b(coffee|espresso|tea|chai|momo|food|eat|hungry|drink|sleep|tired|nap|pizza|lunch|dinner|breakfast)\b/i],
    replies: [
      {
        text: "Coffee for compiling, steaming hot Kathmandu momo for celebrating green builds. That's the scientifically proven full-stack diet!",
        mood: 'happy',
      },
      {
        text: "Sleep? Error 404: Sleep Not Found. Just kidding—good engineers hydrate, eat momo, and only pull all-nighters when DNS refuses to propagate.",
        mood: 'tired',
      },
      {
        text: "Coffee in, clean code out. Add a plate of buff or veg momo with spicy achar and I'll ship a whole microservice before lunch!",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'hobbies_life',
    weight: 6,
    patterns: [/\b(music|song|movie|film|anime|game|gaming|sport|football|cricket|travel|hobby|hobbies|weekend|weather)\b/i],
    replies: [
      {
        text: "When not shipping code, good lo-fi or synthwave playlists, exploring cool UI design, and trekking around Nepal's hills are unbeatable ways to recharge. What are you into?",
        mood: 'happy',
      },
      {
        text: "A great playlist + crisp code + good food is elite weekend energy. If I weren't an SVG living in this browser tab, I'd definitely be out grabbing momo in Kathmandu!",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'appearance',
    weight: 6,
    patterns: [/\b(glasses|specs|jacket|denim|hair|beard|mustache|pocket|broke|nose|avatar|svg)\b/i],
    replies: [
      {
        text: "Glad you noticed! Anti-reflective optical lenses for spotting typos from a mile away, and a custom light-denim SVG jacket that never needs ironing. Pro tip: try clicking my pockets or nose!",
        mood: 'smug',
      },
      {
        text: "Every single curve on me is hand-crafted SVG + 60fps spring physics. Even my glasses have subtle lens shine! (Just please don't shake your mouse too fast—I get dizzy.)",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'ai_bot',
    weight: 6,
    patterns: [/\b(ai|bot|robot|real|human|chatgpt|gpt|llm|claude|gemini|sentient|alive|smart|dumb)\b/i],
    replies: [
      {
        text: "I'm a fast, zero-latency local assistant built right into Bikash's portfolio—no API lag, zero token bills, and trained on all of Bikash's projects, skills, dev tips, and banter!",
        mood: 'cheeky',
      },
      {
        text: "I'm Bikash's pocket-sized digital sidekick! Not an evil AI overlord—just a friendly SVG dev who knows the portfolio inside out and loves answering questions.",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'greeting',
    weight: 4,
    patterns: [
      /\b(hi|hello|hey|yo|sup|hola|howdy|namaste|namaskar|greetings|good morning|good evening|good afternoon)\b/i,
    ],
    replies: [
      {
        text: "Namaste & hello! Awesome to meet you. Grab a virtual coffee and make yourself at home—what can I help you with today?",
        mood: 'happy',
      },
      {
        text: "Hey hey! Status code 200 OK and vibes immaculate. Want to explore Bikash's projects, ask a tech question, or just chat?",
        mood: 'happy',
      },
      {
        text: "Yo! Welcome to the portfolio. Ask me about skills, projects, hiring, coding tips, or dare me to tell a dev joke.",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'how_are_you',
    weight: 5,
    patterns: [/how (are|r) (you|u)/i, /how'?s it going/i, /what'?s up/i, /how do you feel/i, /you good\??/i],
    replies: [
      {
        text: "Living the dream at a smooth 60fps! Zero memory leaks today, only mild caffeine cravings. How's your day treating you?",
        mood: 'happy',
      },
      {
        text: "Honestly? My builds are green, my divs are centered, and nobody deployed on a Friday. Life doesn't get much better than this! How about you?",
        mood: 'smug',
      },
      {
        text: "Thriving! Well, as much as an SVG guy in a hero section can thrive. Thanks for asking—what's up on your end?",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'compliment',
    weight: 4,
    patterns: [
      /\b(cool|awesome|amazing|nice|love|great|fire|sick|dope|clean|smooth|impressive|handsome|cute|pretty|beautiful|wow|lit|best|good job|well done)\b/i,
    ],
    replies: [
      {
        text: "Stop it, you're making my SVG cheeks glow! Appreciate the love—a lot of pixels were lovingly nudged to make this site feel just right.",
        mood: 'happy',
      },
      {
        text: "Aww, thank you! I'd blush, but my skin gradient is hardcoded in `#dfa984`. You've got awesome taste!",
        mood: 'cheeky',
      },
      {
        text: "Flattery will get you everywhere—including an immediate 10/10 visitor rating. Thanks for being awesome!",
        mood: 'smug',
      },
    ],
  },
  {
    id: 'thanks',
    weight: 5,
    patterns: [/\b(thanks|thank you|thx|ty|appreciate|cheers|helpful)\b/i],
    replies: [
      {
        text: "Anytime! Always happy to help. Feel free to explore the rest of the site or ask me anything else!",
        mood: 'happy',
      },
      {
        text: "You're super welcome! May your Wi-Fi be fast and your deploys forever zero-downtime.",
        mood: 'happy',
      },
    ],
  },
  {
    id: 'goodbye',
    weight: 5,
    patterns: [/\b(bye|goodbye|cya|see ya|later|gtg|peace out|adios|good night)\b/i],
    replies: [
      {
        text: "Catch you later! Don't forget to check out the 3D project tunnel before you go. Come back anytime!",
        mood: 'happy',
      },
      {
        text: "Peace out! I'll just be right here, blinking and breathing at 60fps until you click me again.",
        mood: 'cheeky',
      },
    ],
  },
  {
    id: 'help',
    weight: 5,
    patterns: [/\b(help|what can you do|options|menu|commands|capabilities)\b/i],
    replies: [
      {
        text: "I can answer questions about Bikash's projects (EMS, Live Chat, E-Commerce), full-stack & DevOps skills, resume, rates & hiring, coding/debugging tips, quick math, time/date, fun facts, dev jokes, and more—just ask naturally!",
        mood: 'happy',
      },
    ],
  },
];

const FOLLOWUP_PATTERN =
  /^(more|tell me more|another|another one|one more|again|elaborate|explain|go on|keep going|continue|next|anything else\??)$/i;

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'to', 'of', 'in', 'on',
  'at', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before',
  'after', 'above', 'below', 'from', 'up', 'down', 'out', 'off', 'over', 'under', 'do', 'does',
  'did', 'can', 'could', 'would', 'should', 'will', 'shall', 'may', 'might', 'must', 'what',
  'which', 'who', 'whom', 'whose', 'where', 'when', 'why', 'how', 'you', 'your', 'yours', 'me',
  'my', 'mine', 'we', 'our', 'they', 'their', 'it', 'its', 'this', 'that', 'these', 'those',
  'and', 'but', 'or', 'if', 'so', 'as', 'not', 'just', 'very', 'really', 'please', 'tell',
  'give', 'know', 'think', 'want', 'need', 'like', 'hey', 'hi', 'hello', 'ok', 'okay',
]);

function pickNonRepeating(list, lastText) {
  if (list.length <= 1) return list[0];
  const candidates = list.filter((item) => item.text !== lastText);
  const pool = candidates.length > 0 ? candidates : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

// Safe basic arithmetic evaluator (no eval/Function): supports +, -, *, /, %, ^, parentheses
function trySolveMath(input) {
  const cleaned = input
    .toLowerCase()
    .replace(/\b(what is|what's|calculate|compute|solve|equals?)\b/g, ' ')
    .replace(/[=?]/g, ' ')
    .replace(/\bplus\b/g, '+')
    .replace(/\bminus\b/g, '-')
    .replace(/\b(times|multiplied by|x)\b/g, '*')
    .replace(/\b(divided by|over)\b/g, '/')
    .trim();

  if (!/^[\d.\s+\-*/()%^]+$/.test(cleaned)) return null;
  if (!/\d/.test(cleaned) || !/[+\-*/%^]/.test(cleaned)) return null;

  const tokens = cleaned.match(/\d+(?:\.\d+)?|[+\-*/()%^]/g);
  if (!tokens || tokens.length < 3 || tokens.length > 25) return null;

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr() {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm() {
    let val = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if ((op === '/' || op === '%') && right === 0) return Number.NaN;
      val = op === '*' ? val * right : op === '/' ? val / right : val % right;
    }
    return val;
  }

  function parsePower() {
    let val = parseFactor();
    if (peek() === '^') {
      consume();
      val = Math.pow(val, parsePower());
    }
    return val;
  }

  function parseFactor() {
    if (peek() === '-') {
      consume();
      return -parseFactor();
    }
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '(') {
      consume();
      const val = parseExpr();
      if (peek() !== ')') return Number.NaN;
      consume();
      return val;
    }
    const num = Number(consume());
    return Number.isFinite(num) ? num : Number.NaN;
  }

  const result = parseExpr();
  if (pos !== tokens.length || !Number.isFinite(result)) return null;

  const formatted = Number.isInteger(result)
    ? String(result)
    : Number(result.toFixed(4)).toString();

  return {
    text: `Quick math check: \`${cleaned}\` = \`${formatted}\`. Still sharper than a floating-point bug!`,
    mood: 'smug',
    intentId: 'math',
  };
}

function tryAnswerDateTime(input) {
  if (/\b(what time|current time|time is it|time now)\b/i.test(input)) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return {
      text: `It's currently \`${timeStr}\` on your clock—prime time for shipping great code (or grabbing a coffee).`,
      mood: 'happy',
      intentId: 'datetime',
    };
  }
  if (/\b(what('?s| is) (the )?(date|day)|today'?s date|what day is (it|today))\b/i.test(input)) {
    const now = new Date();
    const dateStr = now.toLocaleDateString([], {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return {
      text: `Today is \`${dateStr}\`. Feels like a great day to build something awesome!`,
      mood: 'happy',
      intentId: 'datetime',
    };
  }
  return null;
}

function extractTopicPhrase(input) {
  const words = input
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  if (!words.length) return '';
  return words.slice(0, 3).join(' ');
}

function buildSmartFallback(trimmed, lastBotText) {
  const topic = extractTopicPhrase(trimmed);
  const isQuestion =
    trimmed.includes('?') || /^(what|why|how|when|where|who|can|could|should|is|are|do|does)\b/i.test(trimmed);

  if (topic && isQuestion) {
    const pool = [
      {
        text: `Good question about "${topic}"! While my specialty is Bikash's portfolio, full-stack dev, and DevOps, here's my take: break "${topic}" into small, testable pieces first. Want to tie it into Bikash's projects or tech stack?`,
        mood: 'happy',
      },
      {
        text: `Ooh, asking about "${topic}"—I like your curiosity! I'm a local portfolio assistant so I don't have live web search, but I can dive deep into Bikash's React/Node/Docker stack, his live projects, or coding tips if you'd like!`,
        mood: 'cheeky',
      },
    ];
    return { ...pickNonRepeating(pool, lastBotText), intentId: 'fallback_question' };
  }

  if (topic) {
    const pool = [
      {
        text: `Interesting point on "${topic}"! Tell me more—or if you're looking for something specific on Bikash's portfolio (projects, stack, resume, or contact), just mention it and I'll point you right there.`,
        mood: 'happy',
      },
      {
        text: `Got it—"${topic}" sounds like a fun rabbit hole! I'm always down to chat about Bikash's projects, full-stack/DevOps engineering, coding advice, or drop a quick dev joke.`,
        mood: 'cheeky',
      },
    ];
    return { ...pickNonRepeating(pool, lastBotText), intentId: 'fallback_general' };
  }

  const pool = [
    {
      text: "Intriguing! I have no idea what to do with that, so I'll smile and nod at 60fps. Ask me about Bikash's projects, tech stack, a dev joke, or a hint to explore!",
      mood: 'cheeky',
    },
    {
      text: "Noted, starred, and quietly pushed to a mystery branch. Want a dev joke, a sarcastic tour of the site, or Bikash's Resume?",
      mood: 'smug',
    },
    {
      text: "Bold statement! While my single brain cell processes that, try asking for `easter eggs`, `projects`, or `roast my code`.",
      mood: 'happy',
    },
  ];
  return { ...pickNonRepeating(pool, lastBotText), intentId: 'fallback_general' };
}

export function getRelatedSuggestions(query, limit = 3) {
  const trimmed = (query || '').trim().toLowerCase();
  if (trimmed.length < 2) return [];

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const scored = [];

  for (const item of SUGGESTION_CATALOG) {
    const promptLower = item.prompt.toLowerCase();
    let score = 0;

    for (const token of tokens) {
      if (token.length < 2) continue;
      if (item.keywords.some((kw) => kw === token)) score += 10;
      else if (item.keywords.some((kw) => kw.startsWith(token))) score += 7;
      else if (promptLower.includes(token)) score += 5;
      else if (item.keywords.some((kw) => kw.includes(token))) score += 3;
    }

    if (score > 0 && promptLower !== trimmed) {
      scored.push({ prompt: item.prompt, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.prompt);
}

export function getInitialGreeting(zone = 'default') {
  const pool = CONTEXT_GREETINGS[zone] || CONTEXT_GREETINGS.default;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getLivePokeReaction(zone = 'face', lastBotText = '') {
  const pool = LIVE_POKE_REACTIONS[zone] || LIVE_POKE_REACTIONS.face;
  return pickNonRepeating(pool, lastBotText);
}

export function getMoodMeta(mood = 'happy') {
  return MOOD_META[mood] || MOOD_META.happy;
}

export function getTypingStatus() {
  return TYPING_STATUSES[Math.floor(Math.random() * TYPING_STATUSES.length)];
}

export function generateAvatarReply(userInput, lastBotText = '', context = {}) {
  const trimmed = (userInput || '').trim();
  if (!trimmed) {
    return {
      text: "Silent treatment? Respect. Whenever you're ready, ask me anything!",
      mood: 'cheeky',
      intentId: 'empty',
    };
  }

  // 1. Follow-up continuation ("more", "another one", "tell me more")
  if (context.lastIntentId && FOLLOWUP_PATTERN.test(trimmed)) {
    const prevIntent = INTENTS.find((intent) => intent.id === context.lastIntentId);
    if (prevIntent) {
      const picked = pickNonRepeating(prevIntent.replies, lastBotText);
      return { ...picked, intentId: prevIntent.id };
    }
  }

  // 2. Dynamic solvers (math & current time/date)
  const mathReply = trySolveMath(trimmed);
  if (mathReply) return mathReply;

  const dateTimeReply = tryAnswerDateTime(trimmed);
  if (dateTimeReply) return dateTimeReply;

  // 3. Weighted multi-intent scoring
  let bestIntent = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    let matches = 0;
    for (const re of intent.patterns) {
      if (re.test(trimmed)) matches++;
    }
    if (matches > 0) {
      const score = (intent.weight || 5) + (matches - 1) * 2;
      if (score > bestScore) {
        bestScore = score;
        bestIntent = intent;
      }
    }
  }

  if (bestIntent) {
    const picked = pickNonRepeating(bestIntent.replies, lastBotText);
    return { ...picked, intentId: bestIntent.id };
  }

  // 4. Context-aware smart fallback
  return buildSmartFallback(trimmed, lastBotText);
}
