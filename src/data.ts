// All text about you lives in this file. Edit here; the design updates itself.

export const profile = {
  name: 'Abdirahman Abdillahi',
  role: 'Cybersecurity & AI Automation Engineer',
  intro:
    'Computer Science graduate specializing in cybersecurity. I test systems for weaknesses, check cloud accounts for misconfigurations, and build AI agents and automations.',
  about: [
    'I’m eJPTv2 certified, with hands-on experience in penetration testing, endpoint security and cloud environments on AWS and Google Cloud.',
    'I also develop secure Django and React applications, and I work with agentic AI: automation, intelligent agents and the tools around them. My strongest interests are AI security, cloud security and secure software engineering.',
  ],
  location: 'Hargeisa',
  email: 'a.rahmanabdillahi@gmail.com',
  phone: '+252 63 422 3396',
  phoneLink: '+252634223396',
  linkedin: 'https://linkedin.com/in/abdirahman-abdillahi-ba76192b1/',
  github: 'https://github.com/dahoom0',
};

export const facts = [
  { value: 'eJPTv2', label: 'Junior Penetration Tester certification' },
  { value: '3.57 / 4.0', label: 'CGPA, Computer Science (Cybersecurity)' },
  { value: '6 months', label: 'Cybersecurity internship at Carrier' },
];

export type Demo = 'scanner' | 'pipeline' | 'robot' | 'school';
export type Project = {
  id: string; title: string; period: string; summary: string;
  points: string[]; tools: string[]; demo: Demo; demoNote: string;
  // Add these when you have them. The buttons appear by themselves.
  repo?: string; live?: string;
};

export const projects: Project[] = [
  {
    id: 'scanner',
    title: 'Multi-Cloud Infrastructure Security Scanner',
    period: 'Jan 2026 – Feb 2026',
    summary: 'A cross-platform Python tool that finds dangerous misconfigurations in AWS, Azure and Google Cloud.',
    points: [
      'Automated checks for high-risk problems: publicly accessible S3 buckets, security group ports open to everyone (0.0.0.0/0) and exposed public IPs.',
      'Secure authentication workflows using Boto3 for AWS, Compute_V1 for Google Cloud and the Azure Identity SDK.',
    ],
    tools: ['Python', 'Boto3', 'Compute_V1', 'Azure Identity'],
    demo: 'scanner',
    demoNote: 'Interactive illustration with sample settings. It doesn’t connect to any cloud account.',
  },
  {
    id: 'crypto',
    title: 'AI-Driven Crypto Intelligence & Cloud Automation',
    period: 'Oct 2025 – Nov 2025',
    summary: 'A cloud-native pipeline that collects market data in real time and publishes to several channels by itself.',
    points: [
      'n8n orchestrates the real-time market data from start to finish.',
      'Gemini AI works inside the pipeline, which then distributes to multiple channels autonomously.',
    ],
    tools: ['n8n', 'Gemini AI'],
    demo: 'pipeline',
    demoNote: 'Interactive illustration of the flow. It doesn’t use live market data.',
  },
  {
    id: 'bmc',
    title: 'BMC School Full Management System',
    period: 'Mar 2025 – Dec 2025',
    summary: 'A production-scale school management system built with React and Django REST Framework.',
    points: [
      'Improved speed and performance by 30% through code optimization and lazy loading.',
      'Refined the interface from user feedback, with a 20% boost in user engagement.',
    ],
    tools: ['React', 'Django REST Framework'],
    demo: 'school',
    demoNote: 'Interactive illustration of the lazy loading technique. It isn’t a screenshot of the system.',
  },
  {
    id: 'iot',
    title: 'IoT Obstacle Avoidance',
    period: 'Dec 2025 – Jan 2026',
    summary: 'An autonomous navigation system that reads sensors in real time and steers around what is in the way.',
    points: [
      'Real-time sensor integration for optimized autonomous navigation.',
      '30% fewer collisions and 20% faster navigation across complex environments.',
    ],
    tools: ['IoT', 'Real-time sensors'],
    demo: 'robot',
    demoNote: 'Browser simulation of the idea, not footage of the device.',
  },
];

// The three chapters of the scroll story, and the three buttons on the first screen
export const chapters = [
  {
    id: 'ai', name: 'AI', title: 'Systems that reason, then act', side: 'left', action: 'Send a signal', project: ['crypto', 'See the AI pipeline'],
    short: 'Agents, automation and retrieval',
    text: 'I work with agentic AI: AI-powered automation, intelligent agent development, and the tools that let a model look things up and take action.',
    tools: ['Python', 'LangGraph', 'LangChain', 'smolagents', 'RAG', 'MCP', 'n8n', 'Ollama'],
  },
  {
    id: 'security', name: 'Cybersecurity', title: 'Find the weakness first', side: 'right', action: 'Run a scan', project: ['experience', 'See my security experience'],
    short: 'Penetration testing and endpoint security',
    text: 'eJPTv2 certified, with hands-on penetration testing and vulnerability assessment, and an internship in endpoint security operations at Carrier.',
    tools: ['Burp Suite', 'Metasploit', 'Nmap', 'Wireshark', 'Nessus', 'OWASP Top 10'],
  },
  {
    id: 'cloud', name: 'Cloud & DevOps', title: 'Infrastructure with the doors locked', side: 'left', action: 'Power up the nodes', project: ['scanner', 'See the cloud scanner'],
    short: 'AWS, Google Cloud and Docker',
    text: 'I work in AWS and Google Cloud, and I built a scanner that checks AWS, Azure and Google Cloud for the settings that leave them exposed.',
    tools: ['AWS EC2', 'AWS S3', 'AWS Lambda', 'Google Cloud', 'Docker'],
  },
] as const;

export type Field = 'security' | 'ai' | 'cloud' | 'web';
export const fields: Record<Field, { label: string; color: string; x: number; y: number }> = {
  security: { label: 'Penetration testing', color: '#5b8dff', x: 22, y: 25 },
  ai: { label: 'Agentic AI', color: '#a68cff', x: 78, y: 25 },
  cloud: { label: 'Cloud & DevOps', color: '#35e0ff', x: 22, y: 75 },
  web: { label: 'Web & databases', color: '#dce8ff', x: 78, y: 75 },
};

// x and y are positions on the desktop map, in percent
export const skills: { name: string; field: Field; x: number; y: number }[] = [
  { name: 'Burp Suite', field: 'security', x: 8, y: 8 },
  { name: 'Metasploit', field: 'security', x: 24, y: 5 },
  { name: 'Nmap', field: 'security', x: 38, y: 13 },
  { name: 'Wireshark', field: 'security', x: 6, y: 27 },
  { name: 'Nessus', field: 'security', x: 9, y: 44 },
  { name: 'OWASP Top 10', field: 'security', x: 26, y: 44 },
  { name: 'LangGraph', field: 'ai', x: 62, y: 12 },
  { name: 'LangChain', field: 'ai', x: 77, y: 5 },
  { name: 'smolagents', field: 'ai', x: 92, y: 8 },
  { name: 'RAG', field: 'ai', x: 95, y: 25 },
  { name: 'MCP', field: 'ai', x: 95, y: 42 },
  { name: 'Ollama', field: 'ai', x: 84, y: 45 },
  { name: 'n8n', field: 'ai', x: 73, y: 44 },
  { name: 'Gemini', field: 'ai', x: 61, y: 33 },
  { name: 'AWS', field: 'cloud', x: 6, y: 64 },
  { name: 'Google Cloud', field: 'cloud', x: 8, y: 88 },
  { name: 'Azure', field: 'cloud', x: 24, y: 95 },
  { name: 'Docker', field: 'cloud', x: 38, y: 87 },
  { name: 'React', field: 'web', x: 94, y: 62 },
  { name: 'Django', field: 'web', x: 62, y: 67 },
  { name: 'JavaScript', field: 'web', x: 95, y: 80 },
  { name: 'PostgreSQL', field: 'web', x: 88, y: 95 },
  { name: 'MySQL', field: 'web', x: 73, y: 95 },
  { name: 'HTML & CSS', field: 'web', x: 59, y: 88 },
];

// Which skills each project used. Python is the centre of the map.
export const projectSkills: { id: string; label: string; uses: string[] }[] = [
  { id: 'scanner', label: 'Cloud security scanner', uses: ['Python', 'AWS', 'Google Cloud', 'Azure'] },
  { id: 'crypto', label: 'Crypto automation', uses: ['n8n', 'Gemini'] },
  { id: 'bmc', label: 'School system', uses: ['Python', 'React', 'JavaScript', 'Django'] },
];

export const timeline = [
  {
    period: 'Apr 2026 – Sep 2026', title: 'Cybersecurity Intern', place: 'Carrier Global Corporation',
    points: [
      'Gained hands-on experience in endpoint security operations.',
      'Built practical knowledge of security monitoring, vulnerability assessment and security practices.',
      'Strengthened technical troubleshooting and problem-solving.',
    ],
  },
  { period: 'Dec 2025', title: 'Google Cloud certification', place: '', points: [] },
  { period: 'Aug 2025', title: 'eJPT, Junior Penetration Tester', place: 'eLearnSecurity', points: [] },
  {
    period: 'Jul 2025 – Apr 2026', title: 'Team lead, Capture The Flag Hackathon 2025 v3.0', place: 'Curtin University Malaysia',
    points: ['Led the team through the cybersecurity challenges, with a focus on web application security, network exploitation and vulnerability scanning.'],
  },
  {
    period: 'From Oct 2023', title: 'Bachelor of Computer Science, Cybersecurity Specialization', place: 'Albukhary International University',
    points: ['Graduated with a CGPA of 3.57 out of 4.0.'],
  },
];
