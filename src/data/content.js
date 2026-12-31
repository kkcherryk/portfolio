// All site text lives here. Source of truth: design/CONTENT.md
export const profile = {
  name: 'K Karthik',
  role: 'AI Engineer · Agentic AI',
  tagline: 'I build smart solutions with AI, data and creativity.',
  location: 'Bengaluru, India',
  timezone: 'Asia/Kolkata',
  tzLabel: 'IST',
  status: 'Available for freelance',
  availability: 'Available for freelance projects · Jan 2027',
  email: 'kommalakaluvakarthik@gmail.com',
  links: [
    { label: 'GitHub', href: 'https://github.com/kkcherryk' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/k-karthik-a364b5324/' },
  ],
};

export const about = {
  lead: [
    { t: "I'm Karthik,", s: 'serif' },
    { t: 'an AI engineer in Bengaluru.', s: 'mono' },
    { t: 'I build', s: 'serif' },
    { t: 'LLM agents, multi-agent systems', s: 'mono' },
    { t: 'and ML apps.', s: 'serif' },
  ],
  body:
    'I handle the whole path myself: the data, the model, and the interface people use. ' +
    "I've done ML research at CSIR 4PI and shipped 6 live apps.",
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
    gallery: [
      '/images/projects/multi-agent.jpg',
      '/images/projects/multi-agent-agents.jpg',
      '/images/projects/multi-agent-portals.jpg',
    ],
    live: 'https://multiagent-food-redistribution.web.app',
    github: 'https://github.com/kkcherryk/multi-agent-redistribution-system',
    summary:
      'Gets surplus restaurant food to NGOs before it expires. Software agents negotiate who collects it, and every meal is tracked from the kitchen to the people who eat it.',
    how: [
      ['Verify', 'Restaurants and NGOs apply with evidence, and a host approves them. Each side has its own portal and sign-in.'],
      ['Post food', 'A restaurant posts what is left, with a photo and a safe-until time. NGOs within 5 km are alerted.'],
      ['Agents negotiate', 'Restaurant, NGO and Logistics agents run a Contract Net round that weighs trust and travel time. A person still presses Accept.'],
      ['Rescue at-risk food', 'A model predicts which posts may be missed, and a Backup agent asks more NGOs, up to 10 km away.'],
      ['Prove delivery', 'Live map tracking, a food check at pickup, and a code or QR from the receiver that changes every minute.'],
      ['Help the host', 'A LangGraph coordinator suggests what to do next, and a RAG chatbot answers from the live records with sources.'],
    ],
    results: [
      'About 94% of food saved in simulation, against about 76% for random or nearest-NGO matching',
      'A reinforcement-learning dispatcher, trained in the simulator, can rank who is asked first',
      'Installable phone app with alerts, in English and 22 Indian languages',
      'Trust scores with plain-language reasons for every restaurant and NGO',
    ],
    stack: ['Python', 'FastAPI', 'LangGraph', 'RAG', 'Groq', 'Contract Net', 'Reinforcement learning', 'SQLAlchemy', 'PostgreSQL', 'Firebase'],
    leads: [], // team leads: user will send names + emails
  },
  {
    slug: 'zippto-night-owl',
    title: 'Zippto Night Owl',
    short: 'Zippto Night Owl',
    year: '2026',
    role: 'Solo · Data & Full-stack',
    image: '/images/projects/night-owl.jpg',
    gallery: [
      '/images/projects/night-owl.jpg',
      '/images/projects/night-owl-dashboard.jpg',
      '/images/projects/night-owl-experiment.jpg',
    ],
    live: 'https://zippto-night-owl-kk.streamlit.app/',
    github: 'https://github.com/kkcherryk/zippto-night-owl',
    summary:
      'Do late-night delivery orders pay for themselves? I took a case dataset from raw files to a clear answer: no, each one loses ₹24. Built for India AI Open, Round 2.',
    how: [
      ['Clean', 'Finds and fixes six data problems, such as wrong time zones and duplicate orders, with before and after counts.'],
      ['Cost each order', 'Works out what an order really earns after discounts, refunds, rider, packaging and the night store.'],
      ['Test free delivery', 'Reads a randomised test on 42,000 customers, with checks for balance, novelty and chance.'],
      ['Forecast', 'Predicts the next four weeks and compares the model with simpler ones on past data.'],
      ['Try a scenario', 'Change the fee, cities or closing time and see the profit move.'],
      ['Ask the data', 'Ask in plain English; an LLM writes the SQL, with guardrails.'],
    ],
    results: [
      'Night delivery lost ₹7.15 lakh in 8 weeks; a store needs about 39 orders a night to break even',
      'Free delivery added 14.9% more night orders, but the lift faded from 37% to zero by week 8',
      'Advice to the CFO: end free delivery, close nights in two cities, keep testing in two',
    ],
    stack: ['Python', 'SQL', 'DuckDB', 'Pandas', 'Statsmodels', 'Streamlit', 'Plotly', 'Claude API', 'A/B testing'],
  },
  {
    slug: 'hanayo-night-blossom',
    title: 'Hanayo Night Blossom',
    short: 'Hanayo Night Blossom',
    year: '2026',
    role: 'Solo · Design & Frontend',
    image: '/images/projects/hanayo.jpg',
    gallery: [
      '/images/projects/hanayo.jpg',
      '/images/projects/hanayo-range.jpg',
      '/images/projects/hanayo-making.jpg',
    ],
    live: 'https://hanayo-perfume.web.app/',
    github: null,
    summary:
      'An online shop for a concept perfume brand, built like a walk through a Japanese garden after dark. A cherry tree blooms, petals drift past, and the story unfolds as you scroll.',
    how: [
      ['Enter the garden', 'A cherry tree comes into bloom as the page opens. Move across it and the blossom turns to gold.'],
      ['Choose a perfume', 'Four perfumes in two sizes, plus a miniature set, each with its own bottle, mood and price.'],
      ['Read the scent', 'A pyramid lights up from top to heart to base as you scroll, showing what you smell and when.'],
      ['See it made', 'Press, blend, rest and fill: four short steps beside the finished bottle.'],
      ['Fill the cart', 'Change sizes and amounts in a side panel. The cart is still there when you come back.'],
    ],
    results: [
      'Live 3D petals across the whole page',
      'Respects the reduced-motion setting for people who prefer less movement',
      'A concept brand: the cart works, but no payment is taken',
    ],
    stack: ['React 19', 'Three.js', 'WebGL', 'GSAP', 'Lenis', 'Tailwind CSS', 'Firebase'],
  },
  {
    slug: 'medintel-ai',
    title: 'MedIntel AI',
    short: 'MedIntel AI',
    year: '2026',
    role: 'Solo · Full-stack & ML',
    image: '/images/projects/medintel.jpg',
    gallery: [
      '/images/projects/medintel.jpg',
      '/images/projects/medintel-dashboard.jpg',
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
  { label: 'AI / ML', note: 'Models I train, test and ship.', items: ['PyTorch', 'Scikit-learn', 'ARIMA', 'Prophet', 'Reinforcement learning', 'Vision Transformers'] },
  { label: 'Agentic AI', note: 'Systems where models plan, call tools and hand off work.', items: ['LLM function calling', 'Multi-agent systems', 'LangGraph', 'RAG', 'Prompt engineering'] },
  { label: 'Data', note: 'Cleaning, storing and showing data.', items: ['Pandas', 'NumPy', 'Power BI', 'MySQL', 'PostgreSQL', 'MongoDB', 'DuckDB'] },
  { label: 'Build', note: 'Turning models into apps people can use.', items: ['FastAPI', 'React', 'Streamlit', 'Firebase', 'Jupyter'] },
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
