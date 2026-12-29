// All portfolio facts and destinations live here. Empty optional URLs hide the related action.
export const profile = {
  name: 'Shashank Sahu',
  role: 'Senior Business Development Executive',
  city: 'Indore',
  region: 'Madhya Pradesh',
  country: 'India',
  description: 'I lead a business development team, manage client accounts, and help companies grow their engineering teams through IT staffing and staff augmentation.',
  email: 'sahushashank589@gmail.com',
  phone: '+91 7089088702',
  linkedin: 'https://www.linkedin.com/in/shashank-sahu-3421941b9/',
  resume: '/shashank-sahu-resume.pdf',
  bookingUrl: '', // Add your public https:// scheduling link to switch on Book a Meeting.
  whatsapp: '', // Only after confirmation. Use the country code and phone number.
  portrait: { large: '/images/shashank-1536.webp', small: '/images/shashank-840.webp' },
  about: [
    'I like the moment when a conversation moves from “we need more people” to a clear picture of what a team needs to deliver. Sometimes a business is hiring for the long term. Sometimes it needs an engineer to join a project while that search continues.',
    'My job is to understand the difference. I bring clients, vendors and delivery teams together, agree on who will do what, and stay involved after the proposal goes out. That follow-through is how I build relationships.',
  ],
};

export const clients = [
  { name: 'Birlasoft', url: 'https://www.birlasoft.com/', asset: 'birlasoft.webp', width: 152 },
  { name: 'Persistent Systems', url: 'https://www.persistent.com/', asset: 'persistent.png', width: 172 },
  { name: 'Xebia', url: 'https://xebia.com/', asset: 'xebia.svg', width: 121 },
  { name: 'Turing', url: 'https://www.turing.com/', asset: 'turing.png', width: 140 },
  { name: 'Collabera', url: 'https://www.collabera.com/', asset: 'collabera.png', width: 164 },
];

export const capabilities = [
  {
    name: 'Team leadership',
    copy: 'I lead the business development team at Ancilar and own vendor management from the first requirement through ongoing coordination.',
  },
  {
    name: 'Client relationships',
    copy: 'I manage multiple client accounts, find new opportunities and bring technical specialists into conversations when the scope needs a closer look.',
  },
  {
    name: 'Staff augmentation',
    copy: 'I help set up and run the process for adding engineers to existing teams. I coordinate staffing requirements, support hiring and prepare proposals.',
  },
];

export const toolkit = [
  ['Prospecting', 'LinkedIn Sales Navigator, LinkedIn and Upwork'],
  ['Research', 'Market analysis, AI-assisted research and personalised outreach'],
  ['Coordination', 'Slack, CRM systems and spreadsheets for tracking pipelines and follow-ups'],
];

export const experience = [
  {
    role: profile.role,
    company: 'Ancilar Technologies',
    dates: 'Mar 2026 – Present',
    details: [
      'I lead the team and manage the full vendor relationship, from discussing a new staffing need to coordinating responses with clients and internal teams.',
      'Across my accounts, I coordinate discovery calls, proposals and next steps. I also support hiring and help shape how we run staff augmentation.',
    ],
    note: 'Company locations include Indore, India and Dubai, UAE.',
  },
  {
    role: 'Business Development Executive',
    company: 'BestPeers Infosystem',
    dates: 'Aug 2024 – Mar 2026',
    details: [
      'I prospected for IT services, staffing and staff augmentation in the US and worked with clients in India. I researched target accounts, ran LinkedIn and email campaigns, and qualified new leads.',
      'I tracked opportunities in the sales pipeline and worked with technical and delivery teams to turn client requirements into proposals.',
    ],
  },
];

export const event = {
  name: 'Bengaluru Tech Summit',
  year: '2026',
  month: 'November',
  location: 'Bengaluru, India',
  url: 'https://www.bengalurutechsummit.com/',
  text: [
    'Ahead of the summit, Ancilar invited companies to bring me three details about a hiring need — the role, the tech stack and the start date.',
    'I represented Ancilar Technologies in Bengaluru and met prospective clients and industry professionals. What I value about meeting in person is the chance to ask what’s behind a job description. What is the team building? Where could an extra engineer make the biggest difference?',
  ],
  photos: [
    { src: '/images/summit.webp', caption: 'Opening ceremony', alt: 'Dignitaries on stage at the inauguration of Bengaluru Tech Summit 2026' },
    { src: '/images/lamp.webp', caption: 'Ceremonial lamp lighting', alt: 'Dignitaries lighting the lamp at the 2026 summit in Bengaluru' },
  ],
};

export const stories = [
  {
    title: 'Turning a hiring request into a staffing plan',
    tag: 'Ancilar Technologies',
    body: 'When a client needs an engineer, I start with the work that person will take on. I ask which skills are essential, when the work needs to start and how the engineer will fit into the existing team. I use those answers to brief vendors and internal teams, then bring the options back to the client in a proposal.',
  },
  {
    title: 'Keeping a conversation moving across teams',
    tag: 'BestPeers Infosystem',
    body: 'Prospecting in the US started with research into a company and the people responsible for its technology decisions. I tailored my email and LinkedIn outreach to the account. Once a prospect shared a need, I qualified it, recorded our next step and brought in technical and delivery colleagues to shape the proposal.',
  },
];

export const credentials = {
  degree: 'B.Tech in Electronics and Communication',
  school: 'Technocrats Institute of Technology, Bhopal',
  years: '2019–2023',
  award: 'Rising Star Award',
  issuer: 'Ancilar Technologies, 2026',
  certifications: [
    'Developer Virtual Experience Program (Forage, 2023)',
    'ChatGPT: Complete ChatGPT Guide For Beginners',
    'PrepSAT Hiring Jobathon',
  ],
};

const email = (subject: string, body: string) =>
  'mailto:' + profile.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent('Hi Shashank,\r\n\r\n' + body + '\r\n\r\n');
export const links = {
  business: email('Business Enquiry', 'I’d like to discuss a staffing need or a potential collaboration.'),
  career: email('Career Opportunity', 'I’d like to talk with you about an opportunity at our company.'),
  meeting: profile.bookingUrl || email('Meeting Request', 'Could we arrange a meeting? Here’s what I’d like to discuss, along with my availability and time zone.'),
  meetingLabel: profile.bookingUrl ? 'Book a Meeting' : 'Request a Meeting',
  call: 'tel:' + profile.phone.replace(/[^+\d]/g, ''),
  whatsapp: profile.whatsapp && 'https://wa.me/' + profile.whatsapp.replace(/\D/g, ''),
};
