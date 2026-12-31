// All portfolio facts and destinations live here. Empty optional URLs hide the related action.
export const profile = {
  name: 'Shashank Sahu',
  role: 'Senior Business Development Executive',
  city: 'Indore',
  region: 'Madhya Pradesh',
  country: 'India',
  description: 'My work spans enterprise sales, client relationships, IT staffing and staff augmentation.',
  email: 'sahushashank589@gmail.com',
  phone: '+91 7089088702',
  linkedin: 'https://www.linkedin.com/in/shashank-sahu-3421941b9/',
  resume: '/shashank-sahu-resume.pdf',
  bookingUrl: '', // Add your public https:// scheduling link to switch on Book a Meeting.
  whatsapp: '917089088702', // Clear to use email and phone links only.
  portrait: { large: '/images/shashank-1536.webp', small: '/images/shashank-840.webp' },
  about: {
    intro: 'I enjoy helping clients work out whether they need a long-term hire or an extra engineer for the next release.',
    metrics: [
      { value: '80+', label: 'Open C2C & C2H Roles' },
      { value: '2+ Years', label: 'Business Development' },
      { value: 'Global', label: 'Client Accounts' },
    ],
    principles: [
      {
        icon: 'focus',
        title: 'Start with the work',
        copy: 'I ask what the new hire will work on first and which skills they’ll need on day one.',
      },
      {
        icon: 'sync',
        title: 'Share feedback',
        copy: 'I share technical feedback with recruiters so they can refine the shortlist.',
      },
      {
        icon: 'global',
        title: 'Stay involved',
        copy: 'After a proposal goes out, I track open questions and tell the client when to expect an answer.',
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

// Global Enterprise & IT Acquisition: the globe, the four pillars and the deep dive.
// Each market shows the local time of one city. Flags are in public/flags/.
export const acquisition = {
  lead: 'I win, staff and govern enterprise technology accounts. From the first call with a founder or CTO to the quarterly business review, I line up commercial terms, engineering talent and delivery so that one well-filled role can grow into a long-term account.',
  home: { place: 'Indore', zone: 'Asia/Kolkata', lat: 22.72, lng: 75.86 },
  markets: [
    { name: 'USA', flag: 'us', place: 'New York', zone: 'America/New_York', lat: 40.71, lng: -74.01 },
    { name: 'UK', flag: 'gb', place: 'London', zone: 'Europe/London', lat: 51.51, lng: -0.13 },
    { name: 'Europe', flag: 'eu', place: 'Frankfurt', zone: 'Europe/Berlin', lat: 50.11, lng: 8.68 },
    { name: 'Canada', flag: 'ca', place: 'Toronto', zone: 'America/Toronto', lat: 43.65, lng: -79.38 },
    { name: 'Australia', flag: 'au', place: 'Sydney', zone: 'Australia/Sydney', lat: -33.87, lng: 151.21 },
    { name: 'Middle East', flag: 'ae', place: 'Dubai', zone: 'Asia/Dubai', lat: 25.2, lng: 55.27 },
    { name: 'South Africa', flag: 'za', place: 'Johannesburg', zone: 'Africa/Johannesburg', lat: -26.2, lng: 28.05 },
    { name: 'APAC', flag: 'sg', place: 'Singapore', zone: 'Asia/Singapore', lat: 1.35, lng: 103.82 },
  ],
  pillars: [
    {
      kind: 'leadership',
      name: 'Team Leadership & Alignment',
      tagline: 'One queue, one owner for every response.',
      copy: 'I lead the business development team: we qualify each opportunity, decide what to pursue, name who responds and commit to a follow-up date.',
    },
    {
      kind: 'relationships',
      name: 'Strategic Client Relationships',
      tagline: 'Every decision-maker involved before the proposal.',
      copy: 'I bring engineering, talent acquisition, procurement and IT security together early to settle budget, timing and approvals. When priorities shift, I check the impact with delivery leads and set out the options.',
    },
    {
      kind: 'staffing',
      name: 'C2C, C2H & Dedicated Pods Staffing',
      tagline: 'The engagement model matched to the milestone.',
      copy: 'I match corp-to-corp, contract-to-hire and dedicated teams to the work ahead, brief vendors on the must-have skills and track every submission through the vendor management system.',
    },
    {
      kind: 'governance',
      name: 'Cross-Border Enterprise Account Governance',
      tagline: 'Agreed terms, measured service levels.',
      copy: 'I hold invoices to the master service agreement, coordinate handoffs across time zones and use quarterly business reviews to expand into other business units.',
    },
  ],
  // Content for the working controls inside the cards.
  queue: [
    { role: 'Java engineer', model: 'C2C', state: 'Owner named' },
    { role: 'ML engineer', model: 'C2H', state: 'Qualifying' },
    { role: 'QA automation', model: 'Pod', state: 'Follow-up set' },
  ],
  stakeholders: [
    { team: 'Engineering', asks: 'What will this hire build first?', agree: 'First assignment and must-have skills' },
    { team: 'Talent acquisition', asks: 'Who gives interview feedback, and by when?', agree: 'Feedback owner and interview slots' },
    { team: 'Procurement', asks: 'Which rate card and agreement apply?', agree: 'MSA, SOW and rate card' },
    { team: 'IT security', asks: 'What access is needed on day one?', agree: 'Systems, devices and approvals' },
  ],
  models: [
    { key: 'c2c', short: 'C2C', name: 'Corp-to-corp', how: 'You contract with the supplier, who stays the engineer’s employer.', fit: 'A fixed milestone or a skills gap' },
    { key: 'c2h', short: 'C2H', name: 'Contract-to-hire', how: 'The engineer starts on contract and can move to your payroll.', fit: 'A long-term seat you want to test first' },
    { key: 'pod', short: 'Dedicated pod', name: 'Dedicated pod', how: 'A standing team works only on your backlog.', fit: 'A release that needs several skills at once' },
  ],
  reviews: [
    { when: 'Submission', against: 'Every submission is tracked against agreed service levels.', items: ['Time to submit', 'Fill ratio', 'Retention'] },
    { when: 'Invoice', against: 'Every invoice is checked against the signed terms.', items: ['Rate card', 'Statement of work', 'Master service agreement'] },
    { when: 'Quarter', against: 'Every quarter, a business review looks ahead.', items: ['Service levels', 'Open roles', 'Other business units'] },
  ],
  focus: 'Before work begins, clients should know who’s responsible, what the engagement costs and how we’ll review progress.',
  highlights: [
    {
      title: 'Staffing contract engineering roles',
      where: 'Ancilar Technologies, 2026',
      need: '80+ open C2C and C2H roles to cover across client accounts.',
      part: 'I turn each role into a vendor brief covering the first assignment, essential skills and start date, then track submissions and interview feedback.',
      result: 'Clients compare options that fit the project.',
    },
    {
      title: 'Opening accounts in the US',
      where: 'BestPeers Infosystem, 2024–2026',
      need: 'New IT services and staffing business in the US and India.',
      part: 'I researched each account, ran LinkedIn and email campaigns to technology decision-makers and managed opportunities through the full sales cycle.',
      result: 'Proposals scoped with technical and delivery teams.',
    },
    {
      title: 'Closing enterprise terms',
      where: 'Ancilar Technologies, 2026',
      need: 'Commercial and legal terms agreed before anyone starts work.',
      part: 'I lead the commercial discussions and coordinate proposals, SOWs, MSAs and NDAs with pre-sales and delivery.',
      result: 'Agreements taken through to closure and onboarding.',
    },
  ],
  growth: [
    { step: 'Qualify', copy: 'Confirm the goal, the budget, the timing and who signs off.' },
    { step: 'Land', copy: 'Agree the model and the rate card, then fill the first role.' },
    { step: 'Govern', copy: 'Track service levels and check invoices against the agreement.' },
    { step: 'Expand', copy: 'Use the quarterly review to find needs in other business units.' },
  ],
} as const;

// Client feedback for the deep dive. Add only real quotes, with the client's permission to publish them, for example:
// { quote: 'What they wrote', name: 'Full name', title: 'Role, Company' }
// The block appears once there is at least one entry.
export const feedback: { quote: string; name: string; title: string }[] = [];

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
      'I lead the business development team, oversee vendor relationships and manage multiple client accounts.',
      'I forecast the sales pipeline, negotiate commercial terms and help set up staff augmentation processes. I also support hiring when needed.',
    ],
    note: 'Company offices in Indore, India and Dubai, UAE.',
  },
  {
    role: 'Business Development Executive',
    company: 'BestPeers Infosystem',
    url: 'https://bestpeers.com/',
    logo: '/logos/bestpeers-mark.webp', // Official site icon, see public/licenses/brand-marks.txt
    dates: 'Aug 2024 – Mar 2026',
    details: [
      'I pursued new IT services and staffing opportunities in the US and worked with clients in India.',
      'I ran LinkedIn and email campaigns, qualified leads, tracked opportunities in the CRM and prepared proposals with technical and delivery teams.',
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
    'I represented Ancilar Technologies at the summit and met prospective clients and industry professionals.',
    'What I valued most was hearing what teams were building and asking where an extra engineer could make a difference.',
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
    title: 'Briefing vendors on an engineering role',
    tag: 'Ancilar Technologies',
    body: 'When a client needs an engineer, I turn the first assignment, essential skills and start date into a brief for vendors. I use their responses to show the client which options fit the project.',
  },
  {
    title: 'Starting conversations with US prospects',
    tag: 'BestPeers Infosystem',
    body: 'I researched each US account and tailored my outreach to its technology decision-makers. When a prospect shared a need, I recorded the next step and worked with technical colleagues on a proposal.',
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
