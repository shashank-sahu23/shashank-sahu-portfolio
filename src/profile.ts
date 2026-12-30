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
  whatsapp: '917089088702', // Clear to use email and phone links only.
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

// Expertise cards use coordinated 400 and 720 px WebP illustrations.
export const capabilities = [
  {
    name: 'Team leadership',
    tagline: 'Aligning people, priorities and follow-through.',
    copy: 'I lead Ancilar’s business development team and own vendor management. I set priorities with the team and make sure each client request has a clear next step.',
    image: 'expertise-team-leadership',
  },
  {
    name: 'Client relationships',
    tagline: 'Building relationships through clarity and consistency.',
    copy: 'I manage multiple accounts. I ask what clients need to deliver, bring in technical colleagues to clarify the scope and keep clients updated as the proposal takes shape.',
    image: 'expertise-client-relationships',
  },
  {
    name: 'Staff augmentation',
    tagline: 'Connecting business requirements with the right talent.',
    copy: 'I help clients define the work an engineer will take on. I use that brief to coordinate with staffing partners and support hiring when needed.',
    image: 'expertise-staff-augmentation',
  },
];

// Practical capabilities, kept separate from the products below. An item can be plain text or { label, icon }.
// Icons available: 'database', 'sheet' and 'workflow'. Add only skills Shashank has confirmed.
export const skills: { name: string; copy: string; items: (string | { label: string; icon: 'database' | 'sheet' | 'workflow' })[] }[] = [
  {
    name: 'Business Development & Client Relationships',
    copy: 'Finding the right accounts and keeping each conversation moving towards a clear proposal.',
    items: ['B2B prospecting', 'Lead qualification', 'Client relationship management', 'Account management', 'Proposal preparation', 'Pipeline coordination'],
  },
  {
    name: 'Leadership & Staffing Operations',
    copy: 'Coordinating vendors, requirements and hiring so delivery teams get the people they need.',
    items: ['Team leadership', 'Vendor management', 'IT staffing', 'Staff augmentation', 'Requirement coordination', 'Stakeholder communication', 'Hiring coordination'],
  },
  {
    name: 'Data & Reporting',
    copy: 'Keeping pipelines, requirements and follow-ups organised and easy to report on.',
    items: [{ label: 'SQL', icon: 'database' }, { label: 'Advanced Excel', icon: 'sheet' }, 'CRM pipeline tracking', 'Pipeline and KPI reporting', 'Structured trackers'],
  },
  {
    name: 'AI & Automation',
    copy: 'Using AI to research accounts, personalise outreach and support day-to-day workflows.',
    items: [{ label: 'AI agent building', icon: 'workflow' }, 'AI-assisted research', 'Personalised outreach', 'Workflow support'],
  },
];

// Products Shashank uses. `logo` is a file in public/tools/; `icon` uses a neutral symbol where no licensed logo is used.
export const tools: { group: string; items: { name: string; note: string; logo?: string; icon?: 'sheet' | 'contact' }[] }[] = [
  {
    group: 'Prospecting & networking',
    items: [
      { name: 'LinkedIn & Sales Navigator', note: 'Account research, outreach and networking', logo: 'linkedin.svg' },
      { name: 'Upwork', note: 'Prospecting for IT services and staffing', logo: 'upwork.svg' },
    ],
  },
  {
    group: 'AI assistants',
    items: [
      { name: 'Claude', note: 'Research, writing and agent building', logo: 'claude.svg' },
      { name: 'Codex', note: 'Coding assistance and workflow support', logo: 'codex.svg' },
      { name: 'ChatGPT', note: 'Research and personalised outreach', logo: 'chatgpt.svg' },
      { name: 'Perplexity', note: 'Market and account research', logo: 'perplexity.svg' },
      { name: 'Gemini', note: 'Research support', logo: 'gemini.svg' },
    ],
  },
  {
    group: 'Coordination & data',
    items: [
      { name: 'Microsoft Excel', note: 'Pipeline trackers and reporting', logo: 'excel.svg' },
      { name: 'Slack', note: 'Team and vendor coordination', logo: 'slack.svg' },
      { name: 'CRM systems', note: 'Pipeline tracking and follow-ups', icon: 'contact' },
    ],
  },
];

export const experience = [
  {
    role: profile.role,
    company: 'Ancilar Technologies',
    url: 'https://www.ancilar.com/',
    logo: '/logos/ancilar-mark.svg', // Header SVG, see public/licenses/brand-marks.txt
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
    url: 'https://bestpeers.com/',
    logo: '/logos/bestpeers-mark.webp', // Official site icon, see public/licenses/brand-marks.txt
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
    { src: '/images/summit.webp', height: 863, caption: 'Opening ceremony', alt: 'Dignitaries on stage at the inauguration of Bengaluru Tech Summit 2026' },
    { src: '/images/lamp.webp', height: 815, caption: 'Ceremonial lamp lighting', alt: 'Dignitaries lighting the lamp at the 2026 summit in Bengaluru' },
  ],
  page: '/bengaluru-tech-summit-2026/',
  dates: '17–19 November 2026', // As printed on the summit signage in Shashank’s photo
  venue: 'BIEC, Bengaluru',
};

// A photo for the reusable viewer. `src` is the full image, opened on demand; `thumb` is shown on the page.
export type Photo = {
  src: string; width: number; height: number;
  thumb: string; thumbWidth: number; thumbHeight: number;
  alt: string; title: string; points: string[]; credit: string;
  small?: string; smallWidth?: number;
  focus?: string; // CSS object-position for cropped thumbnails
};
const personal = 'From Shashank’s personal photos';
const summit = (name: string, full: number, w: number, h: number) => ({
  src: `/images/summit-2026/${name}-${full}.webp`, width: full, height: Math.round(h * full / w),
  small: `/images/summit-2026/${name}-400.webp`, smallWidth: 400,
  thumb: `/images/summit-2026/${name}-640.webp`, thumbWidth: 640, thumbHeight: Math.round(h * 640 / w),
});

// Summit gallery, in viewing order. The first photo opens the page. Add photos by exporting WebP files to
// public/images/summit-2026/ (a 640 px version plus the full size) and adding an entry here.
export const summitGallery: Photo[] = [
  {
    ...summit('bts-billboard', 960, 960, 1262),
    alt: 'Shashank standing in front of the Bengaluru Tech Summit 2026 billboard, which reads “BIEC | Nov 17–19, 2026”, wearing a delegate badge',
    title: 'At the summit venue',
    points: ['Bengaluru Tech Summit 2026 at BIEC, 17–19 November.', 'I attended representing Ancilar Technologies.'],
    credit: personal, focus: '50% 40%',
  },
  {
    ...summit('bts-exhibitor-booth', 1280, 1280, 960),
    alt: 'Selfie of Shashank with a fellow attendee in a maroon blazer at an exhibition stand',
    title: 'Meeting a fellow attendee',
    points: ['A quick selfie at one of the stands between conversations on the exhibition floor.'],
    credit: personal, focus: '50% 45%',
  },
  {
    ...summit('bts-ai-beyond', 960, 960, 1280),
    alt: 'Shashank standing beside a large illuminated eye installation branded “Bengaluru Tech Summit 2026” and “AI & Beyond”',
    title: 'AI & Beyond',
    points: ['Circuit boards framed an illuminated eye outside the exhibition halls.'],
    credit: personal, focus: '40% 58%',
  },
  {
    ...summit('bts-exhibition-floor', 960, 960, 1280),
    alt: 'Shashank and a fellow delegate, both wearing summit badges, on the exhibition floor near the Jain Launchpad and IT Idol Technologies stands',
    title: 'On the exhibition floor',
    points: ['With another delegate near the Jain Launchpad stands. I came to the summit to meet prospective clients and industry professionals in person.'],
    credit: personal, focus: '50% 30%',
  },
  {
    ...summit('bts-enterprise-ai-stand', 961, 961, 1280),
    alt: 'Selfie of Shashank with a fellow attendee in front of a stand screen presenting enterprise AI platforms under the line “Intelligence that moves business forward”',
    title: 'Enterprise AI stand',
    points: ['A moment with another attendee beside a display of enterprise AI platforms.'],
    credit: personal, focus: '50% 35%',
  },
  {
    ...summit('bts-immersive-exhibit', 720, 720, 1280),
    thumbHeight: 800, // The preview concentrates on the exhibit, the viewer shows the full frame.
    alt: 'A seated robotic sculpture lit with blue lights at a gaming and immersive-technology stand',
    title: 'Immersive tech exhibit',
    points: ['Visitors gathered around a seated robotic figure lit in blue at a gaming exhibit.'],
    credit: personal, focus: '50% 40%',
  },
];

export const summitTakeaways = [
  { title: 'Making a connection', copy: 'When I meet someone in person, I have a starting point for my next email. I can pick up a thread from our conversation instead of sending a generic introduction.' },
  { title: 'Asking a better question', copy: 'When someone mentions a hiring need, I like to ask what the new person would work on first. The answer tells me more than a job title alone.' },
  { title: 'Spotting an opportunity', copy: 'Seeing what teams are building helps me think about where staffing support could be useful and what I still need to learn before suggesting it.' },
  { title: 'Following through', copy: 'I want the person I met to recognise their priorities in my follow-up. I summarise what I heard and suggest one next step we can agree on.' },
];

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
  certifications: [
    'Developer Virtual Experience Program (Forage, 2023)',
    'ChatGPT: Complete ChatGPT Guide For Beginners',
    'PrepSAT Hiring Jobathon',
  ],
};

// The award as listed on the résumé, checked against the trophy photograph. The trophy reads “The Rising Star”
// with Shashank’s name and the Ancilar mark; it shows no year, so 2026 comes from the résumé.
// To add more award photos, export WebP files to public/images/award/ and add entries to `photos`.
export const recognition: { title: string; engraving: string; issuer: string; year: string; description: string; photos: Photo[] } = {
  title: 'Rising Star Award',
  engraving: 'The Rising Star',
  issuer: 'Ancilar Technologies',
  year: '2026',
  description: 'Ancilar Technologies recognised my professional performance in 2026. What makes this award meaningful to me is the trust my team, vendors and clients place in me to follow through.',
  photos: [
    {
      src: '/images/award/rising-star-trophy-790.webp', width: 790, height: 1190,
      small: '/images/award/rising-star-trophy-350.webp', smallWidth: 350,
      thumb: '/images/award/rising-star-trophy-640.webp', thumbWidth: 640, thumbHeight: 964,
      alt: 'A hand holding the Rising Star trophy: a teal acrylic plaque engraved “The Rising Star” and “Shashank Sahu” with the Ancilar mark, below a clear panel printed with the Ancilar wordmark',
      title: 'Rising Star Award',
      points: ['Trophy engraved “The Rising Star” with my name and the Ancilar mark.', 'Presented by Ancilar Technologies, 2026.'],
      credit: 'From Shashank’s personal photos',
    },
  ],
};

const businessMessage = 'Hi Shashank, I came across your portfolio and would like to discuss a potential business collaboration / IT staffing requirement. Could we schedule a quick call to take this forward?';
const careerMessage = "Hi Shashank, I reviewed your portfolio and experience in Business Development & IT Staffing. I'd like to connect regarding a career opportunity that aligns well with your profile. When would be a good time to speak?";

const encode = (value: string) => encodeURIComponent(value).replaceAll("'", '%27');
const email = (subject: string, body: string) =>
  'mailto:' + profile.email + '?subject=' + encode(subject) + '&body=' + encode(body);
const whatsapp = (message: string) =>
  profile.whatsapp && 'https://wa.me/' + profile.whatsapp.replace(/\D/g, '') + '?text=' + encode(message);

export const links = {
  business: email('Business Enquiry', businessMessage),
  career: email('Career Opportunity', careerMessage),
  businessChat: whatsapp(businessMessage),
  careerChat: whatsapp(careerMessage),
  email: email('Portfolio Enquiry', 'Hi Shashank, I came across your portfolio and would like to connect.'),
  whatsapp: whatsapp('Hi Shashank, I found your number on your portfolio and would like to connect.'),
  meeting: profile.bookingUrl || email('Meeting Request', 'Hi Shashank,\r\n\r\nCould we arrange a meeting? Here’s what I’d like to discuss, along with my availability and time zone.\r\n\r\n'),
  meetingLabel: profile.bookingUrl ? 'Book a Meeting' : 'Request a Meeting',
  call: 'tel:' + profile.phone.replace(/[^+\d]/g, ''),
};
