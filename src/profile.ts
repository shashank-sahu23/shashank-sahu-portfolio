// All portfolio facts and destinations live here. Empty optional URLs hide the related action.
export const profile = {
  name: 'Shashank Sahu',
  role: 'Senior Business Development Executive',
  city: 'Indore',
  region: 'Madhya Pradesh',
  country: 'India',
  description: 'I lead a business development team and help global clients build AI and software engineering teams through IT staffing and staff augmentation.',
  email: 'sahushashank589@gmail.com',
  phone: '+91 7089088702',
  linkedin: 'https://www.linkedin.com/in/shashank-sahu-3421941b9/',
  resume: '/shashank-sahu-resume.pdf',
  bookingUrl: '', // Add your public https:// scheduling link to switch on Book a Meeting.
  whatsapp: '917089088702', // Clear to use email and phone links only.
  portrait: { large: '/images/shashank-1536.webp', small: '/images/shashank-840.webp' },
  about: {
    intro: 'I like helping teams turn a hiring request into a plan. I start by asking what they need to build and what’s getting in the way.',
    metrics: [
      { value: '80+', label: 'Active C2C & C2H Roles' },
      { value: '2.8+ Yrs', label: 'BD & Staffing Exp.' },
      { value: 'Global', label: 'Multi-Region Delivery' },
    ],
    principles: [
      {
        icon: 'focus',
        title: 'Role Clarity First',
        copy: 'I work with hiring leads to define the scope, tech stack and start date before sourcing begins.',
      },
      {
        icon: 'sync',
        title: 'Vendor & Delivery Sync',
        copy: 'I align recruiters and technical leads on SLAs and feedback from submission to closure.',
      },
      {
        icon: 'global',
        title: 'Post-Proposal Ownership',
        copy: 'I follow up across time zones and use quarterly business reviews to plan staffing for additional teams.',
      },
    ],
  },
};

export const clients = [
  { name: 'Birlasoft', url: 'https://www.birlasoft.com/', asset: 'birlasoft.webp', width: 152 },
  { name: 'Persistent Systems', url: 'https://www.persistent.com/', asset: 'persistent.png', width: 172 },
  { name: 'Xebia', url: 'https://xebia.com/', asset: 'xebia.svg', width: 121 },
  { name: 'Turing', url: 'https://www.turing.com/', asset: 'turing.png', width: 140 },
  { name: 'Collabera', url: 'https://www.collabera.com/', asset: 'collabera.png', width: 164 },
];

// Each preview key selects a decorative UI illustration in FeaturePreview.astro.
export const capabilities = [
  {
    name: 'Team Leadership',
    tagline: 'Aligning people, priorities and follow-through.',
    copy: 'I lead Ancilar’s business development team and own vendor management. I set priorities with the team and make sure each client request has a clear next step.',
    preview: 'leadership',
  },
  {
    name: 'Client Relationships',
    tagline: 'Building relationships through clarity and consistency.',
    copy: 'I manage multiple client accounts. I work with technology leaders and delivery teams to agree on scope and keep everyone informed as the proposal takes shape.',
    preview: 'relationships',
  },
  {
    name: 'Staff Augmentation',
    tagline: 'Connecting business requirements with the right talent.',
    copy: 'I help clients choose between adding an engineer to an existing team and bringing in a dedicated team for AI-driven development. I coordinate staffing and support hiring when needed.',
    preview: 'staffing',
  },
  {
    name: 'Pipeline & Proposal Velocity',
    tagline: 'From hiring need to vetted shortlist.',
    copy: 'I work across time zones with founders and CTOs to define the role, technical requirements and start date. I turn those details into a vendor brief and a proposal the client can review.',
    preview: 'proposal',
  },
  {
    name: 'Ecosystem & Delivery Network',
    tagline: 'Multi-channel sourcing & governance.',
    copy: 'I coordinate vendors, check rate cards against MSAs and record decisions so each follow-up starts where the last conversation ended.',
    preview: 'network',
  },
] as const;

export const enterprise = {
  lead: 'I work with global businesses, startups, IT companies, and enterprises to help them scale their technology capabilities through AI-driven solutions, software engineering, and flexible development engagement models. I collaborate with founders, CTOs, technology leaders, and decision-makers to understand business challenges and deliver the right AI and engineering capabilities.',
  markets: ['USA', 'UK', 'Europe', 'Canada', 'Australia', 'Middle East', 'South Africa', 'APAC'],
  focus: 'My focus is on building long-term global technology partnerships and helping businesses accelerate innovation through AI and engineering.',
  cards: [
    {
      icon: 'people',
      title: 'Executive & Buying-Committee Alignment',
      copy: 'I bring founders, CTOs, VPs of Engineering and talent acquisition leads together with procurement and IT security early to agree on scope, budgets and timelines.',
    },
    {
      icon: 'layers',
      title: 'Engagement & Delivery Models',
      copy: 'I match staff augmentation, dedicated pods and AI-enabled engineering teams to delivery milestones. I also help clients choose between contract, corp-to-corp (C2C) and contract-to-hire (C2H) arrangements.',
    },
    {
      icon: 'governance',
      title: 'Commercial, VMS & Compliance Governance',
      copy: 'I coordinate multiple vendors in the VMS, check rate cards against master service agreements (MSAs) and verify invoices. Agreed SLAs guide my follow-up from candidate submission to interview.',
    },
    {
      icon: 'network',
      title: 'Cross-Border Account Expansion',
      copy: 'I coordinate discovery calls and handoffs across time zones. In quarterly business reviews (QBRs), I look for ways to extend a working partnership from one business unit to adjacent teams.',
    },
  ],
} as const;

// Practical capabilities, kept separate from the products below. An item can be plain text or { label, icon }.
// Icons available: 'database', 'sheet' and 'workflow'. Add only skills Shashank has confirmed.
export const skills: { name: string; copy: string; highlight?: string; items: (string | { label: string; icon: 'database' | 'sheet' | 'workflow' })[] }[] = [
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
  {
    name: 'Enterprise & Global Acquisition',
    highlight: 'AI-Driven Engineering & Acquisition',
    copy: 'I use AI-assisted account research to tailor outreach and work with engineering leads to define each role around delivery milestones. Clients and I agree on SLAs and KPIs up front to guide follow-ups and reviews.',
    items: [
      'Multi-stakeholder discovery & qualification',
      'RFP, MSA, SOW & rate-card alignment',
      'SLA & KPI governance (time-to-submit, fill ratios, retention)',
      'Global time-zone coordination & QBR follow-through',
      'Land-and-expand account strategy',
    ],
  },
];

// Products and operational workflows. `logo` is a file in public/tools/; `icon` uses a neutral symbol where no licensed logo is used.
export const tools: { group: string; items: { name: string; tag: string; note: string; logo?: string; icon?: 'sheet' | 'contact' | 'radar' | 'workflow' }[] }[] = [
  {
    group: 'Prospecting & networking',
    items: [
      { name: 'LinkedIn & Sales Navigator', tag: 'Networking', note: 'Account research, outreach and networking', logo: 'linkedin.svg' },
      { name: 'Upwork', tag: 'Prospecting', note: 'Prospecting for IT services and staffing', logo: 'upwork.svg' },
    ],
  },
  {
    group: 'AI assistants',
    items: [
      { name: 'Claude', tag: 'Writing', note: 'Research, writing and agent building', logo: 'claude.svg' },
      { name: 'Codex', tag: 'Coding', note: 'Coding assistance and workflow support', logo: 'codex.svg' },
      { name: 'ChatGPT', tag: 'Outreach', note: 'Research and personalised outreach', logo: 'chatgpt.svg' },
      { name: 'Perplexity', tag: 'Research', note: 'Market and account research', logo: 'perplexity.svg' },
      { name: 'Gemini', tag: 'Research', note: 'Research support', logo: 'gemini.svg' },
    ],
  },
  {
    group: 'Coordination & data',
    items: [
      { name: 'Microsoft Excel', tag: 'Reporting', note: 'Pipeline trackers and reporting', logo: 'excel.svg' },
      { name: 'Slack', tag: 'Coordination', note: 'Team and vendor coordination', logo: 'slack.svg' },
      { name: 'CRM systems', tag: 'Pipeline', note: 'Pipeline tracking and follow-ups', icon: 'contact' },
    ],
  },
  {
    group: 'Enterprise & GTM Operations',
    items: [
      { name: 'Account & Signal Intelligence', tag: 'Intelligence', note: 'LinkedIn Sales Navigator, hiring-signal tracking and market research workflows', icon: 'radar' },
      { name: 'Delivery & Pipeline Ops', tag: 'Delivery', note: 'ATS, CRM and VMS coordination with structured Excel and SQL KPI trackers', icon: 'workflow' },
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
  id: name,
  src: `/images/summit-2026/${name}-${full}.webp`, width: full, height: Math.round(h * full / w),
  small: `/images/summit-2026/${name}-400.webp`, smallWidth: 400,
  thumb: `/images/summit-2026/${name}-640.webp`, thumbWidth: 640, thumbHeight: Math.round(h * 640 / w),
});

// Summit gallery, in viewing order. The first photo opens the page. Add photos by exporting WebP files to
// public/images/summit-2026/ (a 640 px version plus the full size) and adding an entry here.
export const summitGallery: (Photo & { id: string })[] = [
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

// Preview photo choices. Change the WebP paths in summitGallery above, or swap the
// photo references here. Avatar positions are the centres of the faces in each photo.
const [, booth, installation, floor, stand, exhibit] = summitGallery;
export const summitPreview = {
  cover: installation,
  inset: stand,
  attendees: [
    { photo: booth, x: 72, y: 35, scale: 5 },
    { photo: floor, x: 65, y: 29, scale: 4.1 },
    { photo: stand, x: 33, y: 45, scale: 2.9 },
  ],
  highlights: [
    { title: 'Direct Hiring Conversations', photo: floor, position: '50% 19%' },
    { title: 'AI & Engineering Inspiration', photo: exhibit, position: '50% 5%' },
    { title: 'Global Partner Network', photo: booth, position: '54% 30%' },
  ],
};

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
