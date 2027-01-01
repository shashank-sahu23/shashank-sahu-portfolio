import { clientBrief } from './profile';

// Client planning guidance. Terms depend on the engagement.
export const services = [
  {
    title: 'Talent hiring & staffing',
    copy: 'For one open role or bulk hiring, my team of headhunters finds and screens candidates. I coordinate interviews and feedback with recruiters and your hiring team to help close roles.',
    action: 'Share a hiring need',
    draft: clientBrief,
  },
  {
    title: 'Enterprise software services',
    copy: 'I work with delivery leads on product development and custom software for web and mobile. We scope the work and help you choose a dedicated developer or a full engineering team.',
    action: 'Discuss a project',
    draft: 'I’d like to discuss a software project. Here’s what we want to build:',
  },
];

export const models = [
  {
    id: 'Contract', name: 'Contract', fit: 'Bring in a specialist for a fixed period.',
    check: 'Start date, hours, rate and end date.',
    draft: 'I’m looking for a contract specialist.',
  },
  {
    id: 'C2C', name: 'Corp-to-corp (C2C)', fit: 'You direct the work while a supplier employs the engineer and handles billing.',
    check: 'Supplier rates, access, IP rights and notice period.',
    draft: 'I’d like to discuss C2C staffing.',
  },
  {
    id: 'C2H', name: 'Contract-to-hire (C2H)', fit: 'Work together on contract before deciding on a permanent offer.',
    check: 'Review date, eligibility and conversion fees.',
    draft: 'I’d like to discuss a C2H role.',
  },
  {
    id: 'Full-time', name: 'Full-time', fit: 'Hire directly for a long-term position on your payroll.',
    check: 'Salary range, interview stages and joining date.',
    draft: 'I’m hiring for a full-time position.',
  },
  {
    id: 'Dedicated team', name: 'Dedicated team', fit: 'Keep the same engineering team across product releases.',
    check: 'Role mix, delivery ownership and how the team can scale.',
    draft: 'I’m interested in a dedicated team.',
  },
];

export const workflow = [
  ['Share your brief', 'Tell me what the team will work on, the skills you need, your budget and when you want to start.'],
  ['Review your options', 'Compare shortlisted candidates or review a project proposal with milestones and dependencies.'],
  ['Get started', 'Once you agree on terms, I coordinate onboarding, access and check-ins with your team.'],
];
