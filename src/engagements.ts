// Planning guidance only. Commercial terms depend on the actual agreement.
export const services = [
  ['IT contract staffing & staff augmentation', 'When a release needs an extra specialist, I clarify the skills, start date and working hours. I coordinate candidates with recruiters so your lead can choose who joins the team.'],
  ['C2C & contract-to-hire', 'For a defined contract, I help agree terms with a supplier. If you may want to hire directly later, I help clarify the review period and conversion terms before interviews.'],
  ['Dedicated developers & engineering teams', 'For a longer roadmap, we map the work to one developer or a group of complementary roles. I bring delivery leads into the discussion to agree responsibilities and milestones.'],
  ['IT recruitment & vendor coordination', 'If you need a shortlist, I brief recruiting partners on the role, coordinate submissions and track interview feedback. For non-IT positions, please ask me to confirm whether I can help.'],
  ['Custom software, web & mobile apps', 'For a new product or an existing application, tell me what users need to do. I turn that into a brief for the engineering team to assess scope, dependencies and delivery options.'],
  ['Enterprise accounts & cross-border partnerships', 'When several teams or markets are involved, I bring business, procurement and delivery contacts together to agree terms. I track open decisions and coordinate reviews across time zones.'],
];

export const models = [
  {
    id: 'C2C', title: 'Corp-to-corp', fit: 'Cover a skills gap for a defined period.',
    process: 'Your company contracts with a supplier. You select the engineer and direct the work. The supplier manages the contract and billing.',
    benefit: 'Add specialist capacity without a direct hire.',
    check: 'Agree rates, access, IP rights and notice periods.',
  },
  {
    id: 'C2H', title: 'Contract-to-hire', fit: 'Try working together before a possible hire.',
    process: 'An engineer starts on contract through a supplier. Your team reviews fit and discusses a direct offer with the engineer and supplier.',
    benefit: 'Assess the fit through real project work.',
    check: 'Agree review dates, eligibility and fees. Conversion is optional.',
  },
  {
    id: 'Dedicated team', title: 'Dedicated team', fit: 'Keep a consistent team on a product roadmap.',
    process: 'We define the mix of roles and review the team together. Your product lead sets priorities. A delivery lead coordinates day-to-day work.',
    benefit: 'Keep product knowledge across releases.',
    check: 'Plan for a steady workload and agree how to resize the team.',
  },
];

export const workflow = [
  ['Requirement discovery', 'Define the work, skills, time zone and target start.'],
  ['Engagement model selection', 'Compare contract terms and choose who manages delivery.'],
  ['Talent sourcing', 'Share one brief with the right recruiting partners.'],
  ['Screening', 'Check skills, availability and rate alignment.'],
  ['Client interviews', 'Schedule discussions and collect feedback.'],
  ['Onboarding', 'Confirm terms, access and a first-week plan.'],
  ['Ongoing coordination', 'Review progress, resolve issues and plan renewals.'],
];
