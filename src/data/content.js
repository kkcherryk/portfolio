// All site text lives here. Source of truth: design/CONTENT.md
export const profile = {
  name: 'K Karthik',
  role: 'AI Engineer · Agentic AI',
  tagline: 'I build smart solutions with AI, data and creativity.',
  location: 'Bengaluru, India',
  timezone: 'Asia/Kolkata',
  tzLabel: 'IST',
  status: 'Open to work',
  email: 'kommalakaluvakarthik@gmail.com',
  links: [
    { label: 'GitHub', href: 'https://github.com/kkcherryk' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/k-karthik-a364b5324/' },
  ],
};

export const about = {
  lead: [
    { t: "I'm Karthik,", s: 'serif' },
    { t: 'a final-year AI & Data Science student', s: 'mono' },
    { t: 'who builds', s: 'serif' },
    { t: 'LLM-powered agents, multi-agent systems', s: 'mono' },
    { t: 'and machine-learning apps', s: 'serif' },
    { t: 'that people can actually use.', s: 'serif' },
  ],
  body:
    'I like the whole path: shaping the data, training the model, and designing the screen people touch. ' +
    'Right now I am looking for an AI Engineer / Agentic AI role where I can build production-grade intelligent systems.',
  facts: [
    ['Based in', 'Bengaluru, India'],
    ['Focus', 'Agentic AI · ML · Full-stack'],
    ['Speaks', 'Telugu · English · Hindi · Kannada'],
    ['Off-screen', 'Travel · Cooking · Fitness · Badminton'],
  ],
};

export const projects = [
  {
    slug: 'multi-agent-food-redistribution',
    title: 'Multi-Agent Food Redistribution System',
    short: 'Multi-Agent Food Redistribution',
    year: '2026',
    role: 'ML Developer · UI/UX & Frontend',
    team: true,
    image: '/images/projects/multi-agent.jpg',
    gallery: ['/images/projects/multi-agent.jpg'],
    live: 'https://multiagent-food-redistribution.web.app',
    github: 'https://github.com/kkcherryk/multi-agent-redistribution-system',
    summary:
      'Connects restaurants with surplus food to NGOs that collect and share it, while AI agents negotiate who gets what, so less food is wasted.',
    how: [
      ['Three portals', 'Restaurant, NGO and Host each have their own app and sign-in, around one core data service that owns all records.'],
      ['Verify', 'Restaurants and NGOs apply with evidence; the host reviews, verifies, holds or declines them.'],
      ['List food', 'A verified restaurant posts food: type, quantity, veg/non-veg, expiry and pickup notes.'],
      ['Agents negotiate', 'Restaurant, NGO and Logistics agents run a trust-aware Contract Net negotiation using urgency, freshness and reputation.'],
      ['Learn to route', 'A DQN reinforcement-learning policy picks deliveries and is compared with random, heuristic, trust-only and negotiation-only baselines.'],
    ],
    results: [
      'Measured on waste, delivery, freshness and fairness',
      'Every sign-up, login and failed login is logged',
      'Safe uploads: real file-type checks, 5 MB limit',
    ],
    stack: ['Python', 'FastAPI', 'PyTorch', 'DQN', 'Contract Net', 'NetworkX', 'A* Routing', 'Pandas', 'Scikit-learn'],
    leads: [], // team leads: user will send names + emails
  },
  {
    slug: 'on-ground-ai',
    title: 'On-Ground.ai',
    short: 'On-Ground.ai',
    year: '2026',
    role: 'Solo · Design & Frontend',
    image: '/images/projects/on-ground.jpg',
    gallery: [
      '/images/projects/on-ground.jpg',
      '/images/projects/on-ground-queue.jpg',
      '/images/projects/on-ground-crm.jpg',
    ],
    live: null,
    github: 'https://github.com/kkcherryk/On-Ground.ai',
    summary:
      'One workspace for call-centre staff: calls, chats, emails and customer cases in a single screen, with a supervisor view on top.',
    how: [
      ['Work queue', 'Every waiting call, chat and email in one list, filtered by channel, priority and status, sorted by wait time.'],
      ['Live workspace', 'Accept an interaction, use call controls, draft replies, read copilot guidance and record the outcome.'],
      ['Customer CRM', 'Profile, verification, past calls, emails and chats, and staff-only notes, all linked.'],
      ['Cases & follow-ups', 'Create, transfer and escalate tickets; schedule reminders that move with their case.'],
      ['Supervisor view', 'See who is free, approve requests and reassign work across the team.'],
    ],
    results: ['Six workspaces, fully linked records', 'Responsive from desktop to tablet', 'Runs fully in the browser, no backend'],
    stack: ['React 19', 'TypeScript', 'Vite', 'Responsive UI', 'Local persistence'],
  },
  {
    slug: 'campuspe-aiml',
    title: 'CampusPe AIML',
    short: 'CampusPe AIML',
    year: '2026',
    role: 'Solo · ML & Full-stack',
    image: '/images/projects/campuspe.jpg',
    gallery: ['/images/projects/campuspe.jpg'],
    live: 'https://profiloe.web.app',
    github: 'https://github.com/kkcherryk/Campuspe_AIML',
    summary:
      'How well does this resume fit this job, and what is the proof? Give it a resume and a job description; it returns a score, a label and the evidence line by line.',
    how: [
      ['Read both', 'Pulls the requirements out of the job description and the claims out of the resume.'],
      ['Match', 'Finds where the resume shows each requirement, even when it is said in different words.'],
      ['Score', 'A trained ML model (no LLM) gives a 0-100 score and a label: Suitable, Partially Suitable or Unsuitable.'],
      ['Explain', 'Shows how sure it is, what pushed the score up or down, and the exact line that proves each point.'],
      ['Report', 'Exports a short PDF with what is missing and what to do next.'],
    ],
    results: [
      '0.474 macro-F1 on unseen job descriptions (keyword matching: 0.379)',
      'Right job ranked first for 7 of 7 test resumes',
      'Split by job description to avoid a misleading random split',
    ],
    stack: ['Python', 'Scikit-learn', 'NLP', 'Jupyter', 'PDF reports'],
  },
  {
    slug: 'medintel-ai',
    title: 'MedIntel AI',
    short: 'MedIntel AI',
    year: '2026',
    role: 'Solo · Full-stack & ML',
    image: '/images/projects/medintel-dashboard.jpg',
    gallery: [
      '/images/projects/medintel-dashboard.jpg',
      '/images/projects/medintel.jpg',
      '/images/projects/medintel-modules.jpg',
    ],
    live: 'https://medintel-ai-app.web.app/welcome',
    github: 'https://github.com/karthik23ad/medintel-ai',
    summary:
      'A hospital intelligence platform: beds, blood, medicines, revenue and compliance in one dashboard, with AI forecasts that tell a hospital what happens next week, not just what happened last week.',
    how: [
      ['Connect data', 'Upload CSVs for patients, inventory and revenue, or start with the built-in demo hospital.'],
      ['Forecast', 'Prophet and ARIMA predict 7-day demand for blood and each medicine (~81% back-tested accuracy on blood).'],
      ['Spot anomalies', 'Anomaly models flag unusual revenue and consumption days automatically.'],
      ['Score the hospital', 'One Hospital Health Score calls out the weakest area, with plain-English AI recommendations.'],
      ['Ask the copilot', 'Questions in plain English are answered from the hospital’s own data, within the user’s role.'],
      ['Alert', 'Low stock, expiries and spikes go out on WhatsApp, SMS or email.'],
    ],
    results: [
      '9 hospital modules, from bed management to NABH compliance',
      '5 staff roles with role-based access (Admin, CFO, Pharmacy, Blood Bank, Doctor)',
      'Each hospital’s data kept separate; bcrypt passwords and signed tokens',
      'Starter, Professional and Enterprise plans built in',
    ],
    stack: ['React', 'Vite', 'Tailwind', 'FastAPI', 'Prophet', 'ARIMA', 'Scikit-learn', 'SQLAlchemy', 'JWT', 'Firebase'],
  },
];

export const skills = [
  { label: 'Languages', note: 'What I write every day.', items: ['Python', 'SQL'] },
  { label: 'AI / ML', note: 'Models I train, test and ship.', items: ['PyTorch', 'Scikit-learn', 'ARIMA', 'Prophet', 'DQN', 'Vision Transformers'] },
  { label: 'Agentic AI', note: 'Systems where models plan, call tools and hand off work.', items: ['LLM function calling', 'Multi-agent systems', 'Prompt engineering'] },
  { label: 'Data', note: 'Cleaning, storing and showing data.', items: ['Pandas', 'NumPy', 'Power BI', 'MySQL', 'PostgreSQL', 'MongoDB'] },
  { label: 'Build', note: 'Turning models into apps people can use.', items: ['FastAPI', 'React', 'Git', 'GitHub', 'VS Code', 'Jupyter'] },
];

export const experience = [
  {
    org: 'CSIR Fourth Paradigm Institute (4PI)',
    role: 'Machine Learning Developer · Research',
    time: '3 months',
    points: [
      'Implemented Vision Transformer (ViT) models with TIMM and read their attention maps to explain predictions.',
      'Processed 1,000+ DICOM MRI slices with pydicom for metadata and visualisation.',
      'Analysed the RSNA 2024 Lumbar Spine MRI dataset across 25 clinical labels and its class imbalance.',
    ],
    stack: ['Python', 'PyTorch', 'TIMM', 'ViT', 'pydicom', 'OpenCV'],
  },
];
