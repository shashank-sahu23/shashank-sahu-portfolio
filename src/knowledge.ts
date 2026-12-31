// What the assistant may say about Shashank. The facts come from the same file as the website, plus the
// résumé, so the two cannot drift apart. The whole record is short, so it is given to the model directly.
import {
  career, clients, credentials, event, experience, growth, highlights, markets, models, process, profile,
  promise, recognition, services, skills, stories, summitTakeaways, tools,
} from './profile.ts';
import { match } from './match.ts';

export const updated = '2026-12-31';
export const sources = [
  'Website content (src/profile.ts)',
  'Résumé supplied by Shashank (public/shashank-sahu-resume.pdf)',
];
// LinkedIn is only linked to. Nothing is read from it, and nothing syncs with it.

export const sections = {
  clients: 'Client services', 'client-enquiry': 'Business enquiry form', 'deep-dive': 'Engagement highlights',
  career: 'Career overview', about: 'About Shashank', experience: 'Work experience', recognition: 'Rising Star Award',
  education: 'Education', 'career-enquiry': 'Career opportunity form', stories: 'Bengaluru Tech Summit 2026',
  skills: 'Skills and tools', contact: 'Contact details',
} as const;
export type Section = keyof typeof sections;

const bullets = (items: readonly string[]) => items.map(item => '- ' + item).join('\n');

export function facts() {
  return [
    `# Identity
${profile.name}, ${profile.role} at ${experience[0].company}, based in ${profile.city}, ${profile.region}, ${profile.country}. ${profile.relocation}.
Total experience: ${profile.years} (his own figure). Documented roles run from August 2024 to today.
Ancilar Technologies has offices in Indore, India and Dubai, UAE. Shashank works from Indore. He is not based in Dubai.`,
    '# Experience\n' + experience.map(job => `${job.role}, ${job.company}, ${job.dates}\n${bullets(job.details)}`).join('\n'),
    `Also on the résumé: advising customers on digital growth, including Google Ads, YouTube and display advertising; market, competitor and customer research.`,
    '# Strengths\n' + bullets(career.strengths.map(s => `${s.name}: ${s.copy}`)),
    '# Skills\n' + bullets(skills.flatMap(group => group.items.map(item => typeof item === 'string' ? item : item.label))),
    '# Tools\n' + bullets(tools.flatMap(group => group.items.map(tool => `${tool.name}: ${tool.note}`))),
    `# Education\n${credentials.degree}, ${credentials.school}, ${credentials.years}. CGPA 8.49 (résumé).\nCertifications: ${credentials.certifications.join('; ')}.`,
    `# Recognition\n${recognition.title}, ${recognition.year}, from ${recognition.issuer}, for professional performance.`,
    `# Client services\nShashank handles business development and accounts. Engineering is done by Ancilar’s delivery team or by the engineers who are placed.
${services.build.name}: ${services.build.items.map(i => `${i.name} (${i.copy})`).join(' ')}
${services.staff.name}: ${services.staff.items.map(i => `${i.name} (${i.copy})`).join(' ')}`,
    '# Engagement models\n' + bullets(models.map(m => `${m.name} (${m.short}): ${m.how} Suits: ${m.fit}.`)),
    '# How an engagement runs\n' + bullets(process.map(p => `${p.step}: ${p.copy}`)) + '\n' + promise,
    '# How an account grows\n' + bullets(growth.map(g => `${g.step}: ${g.copy}`)),
    '# Engagement highlights\n' + bullets(highlights.map(h => `${h.title} (${h.where}). Need: ${h.need} His part: ${h.part} Led to: ${h.result}`)),
    `# Client experience\nHe has worked with these clients across his professional roles: ${clients.map(c => c.name).join(', ')}. This does not mean a direct contract, an endorsement or a published result.`,
    `# Markets\n${markets.map(m => m.name).join(', ')}.`,
    `# ${event.name} ${event.year}\n${event.dates}, ${event.venue}. ${event.text.join(' ')}\n${bullets(summitTakeaways.map(t => `${t.title}: ${t.copy}`))}\nHe attended. He was not a speaker.`,
    '# Work stories\n' + bullets(stories.map(s => `${s.title} (${s.tag}): ${s.body}`)),
    '# In his words\n' + career.about.join(' '),
    `# Contact\nEmail ${profile.email}. Phone and WhatsApp ${profile.phone}. LinkedIn ${profile.linkedin}. Résumé on this site: ${profile.resume}. ${profile.bookingUrl ? 'Booking: ' + profile.bookingUrl : 'There is no online booking calendar. Meetings are requested by email or with the forms.'}`,
  ].join('\n\n');
}

// Prepared answers. They are used, and labelled as saved answers, when the live assistant is not available.
export const saved: { ask: string; words: string[]; answer: string; section: Section }[] = [
  { ask: 'What services do you offer?', words: ['service', 'services', 'offer', 'help', 'do you do', 'build', 'product', 'website', 'app', 'mobile app'], section: 'clients',
    answer: `Shashank helps in two ways. Ancilar’s delivery team can build custom software, websites, web apps and mobile apps. Or he can bring people into your team: contract developers, dedicated teams, AI engineers and permanent IT hires.` },
  { ask: 'What is the difference between C2C and C2H?', words: ['c2c', 'c2h', 'corp', 'contract to hire', 'contract-to-hire', 'difference', 'model', 'models'], section: 'clients',
    answer: 'With C2C (corp-to-corp), you contract with the supplier, who stays the engineer’s employer. With C2H (contract-to-hire), the engineer starts on contract and can move to your payroll later. C2C suits a fixed milestone. C2H suits a long-term seat you want to test first.' },
  { ask: 'Can I hire a dedicated team?', words: ['dedicated', 'pod', 'pods', 'team', 'squad'], section: 'clients',
    answer: 'Yes, you can ask for one. A dedicated team or pod works only on your backlog, which suits a release that needs several skills at once. Tell Shashank the skills, the number of people and the start date in the enquiry form.' },
  { ask: 'Do you provide AI engineers?', words: ['ai', 'ai engineers', 'ai team', 'ml', 'machine learning', 'data scientist', 'llm'], section: 'clients',
    answer: 'Shashank sources and coordinates AI engineering people and teams. He doesn’t do the AI engineering himself. It helps to say which problem you’re solving and which skills you already have.' },
  { ask: 'How does an engagement work?', words: ['process', 'work', 'steps', 'start', 'onboarding', 'how do', 'engagement'], section: 'clients',
    answer: 'There are five steps: understand the requirement, agree the model and terms, source and screen, coordinate interviews and feedback, then support onboarding and review progress.' },
  { ask: 'What is your work experience?', words: ['experience', 'career', 'background', 'worked', 'job', 'jobs', 'years', 'bestpeers', 'ancilar', 'role', 'current'], section: 'experience',
    answer: `Shashank has ${profile.years} of experience. He has been Senior Business Development Executive at Ancilar Technologies since March 2026. Before that he was Business Development Executive at BestPeers Infosystem from August 2024 to March 2026.` },
  { ask: 'What are your strengths?', words: ['strength', 'strengths', 'skills', 'skill', 'good at', 'capabilities', 'why hire', 'lead', 'leadership'], section: 'career',
    answer: 'His main strengths are new business, conversations with senior stakeholders, commercial terms, account and vendor management, and setting priorities for a business development team. He reports with CRM systems, Advanced Excel and SQL.' },
  { ask: 'Which tools do you use?', words: ['tool', 'tools', 'crm', 'excel', 'sql', 'sales navigator', 'claude', 'chatgpt', 'software'], section: 'skills',
    answer: 'LinkedIn, Sales Navigator and Upwork for prospecting. Claude, Codex, ChatGPT, Perplexity and Gemini for research and writing. Excel, SQL trackers, Slack, CRM systems, ATS and VMS for operations.' },
  { ask: 'What did you study?', words: ['education', 'degree', 'college', 'study', 'studied', 'university', 'btech', 'b.tech', 'qualification', 'qualifications', 'certifications'], section: 'education',
    answer: `Shashank has a ${credentials.degree} Engineering from ${credentials.school}, ${credentials.years}.`.replace('Engineering Engineering', 'Engineering') },
  { ask: 'What is the Rising Star Award?', words: ['award', 'rising', 'star', 'recognition', 'achievement', 'achievements'], section: 'recognition',
    answer: 'Ancilar Technologies gave Shashank its Rising Star Award in 2026 for his professional performance.' },
  { ask: 'What did you do at Bengaluru Tech Summit?', words: ['summit', 'bengaluru', 'bangalore', 'event', 'conference', 'bts'], section: 'stories',
    answer: 'Shashank represented Ancilar Technologies at Bengaluru Tech Summit, 17–19 November 2026. He met prospective clients and industry professionals. He attended the event and was not a speaker.' },
  { ask: 'Which clients have you worked with?', words: ['clients', 'client', 'companies', 'birlasoft', 'persistent', 'xebia', 'turing', 'collabera', 'customers'], section: 'clients',
    answer: `Across his professional roles he has worked with ${clients.map(c => c.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` },
  { ask: 'How can I contact you?', words: ['contact', 'email', 'phone', 'whatsapp', 'call', 'reach', 'meeting', 'book', 'schedule', 'linkedin', 'interview'], section: 'contact',
    answer: `Email ${profile.email} or message ${profile.phone} on WhatsApp. You can also use the enquiry forms on this page. There is no online calendar yet, so suggest a time and Shashank will reply.` },
  { ask: 'Can I see your résumé?', words: ['resume', 'résumé', 'cv', 'download'], section: 'career',
    answer: 'Yes. The Download résumé button is in the Career chapter.' },
  { ask: 'Where are you based?', words: ['based', 'location', 'where', 'relocate', 'relocation', 'city', 'remote'], section: 'career',
    answer: `Shashank is based in ${profile.city}, ${profile.region}, India. ${profile.relocation}. Ancilar also has an office in Dubai, but he works from Indore.` },
];

export const savedAnswer = (question: string) => match(question, saved);
