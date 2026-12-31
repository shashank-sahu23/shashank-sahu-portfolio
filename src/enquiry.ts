// One definition of each enquiry form. The page renders it, the browser validates with it and the
// server validates again with the same rules before anything is saved.
export type Kind = 'client' | 'career' | 'question';
export type Group = 'staffing' | 'build';
export interface Field {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'url' | 'date' | 'textarea' | 'select';
  max: number;
  required?: boolean;
  hint?: string;
  options?: readonly { value: string; label: string; group?: Group }[];
  group?: Group; // Shown only when the chosen requirement belongs to this group.
  extra?: boolean; // Optional details, placed after the short first part of the form.
  autocomplete?: string;
  short?: boolean; // Half width on larger screens.
}

const list = (...labels: string[]) => labels.map(label => ({ value: label, label }));
const currencies = list('USD', 'GBP', 'EUR', 'INR', 'AED', 'CAD', 'AUD', 'SGD', 'ZAR', 'Other');

export const requirements = [
  { value: 'product', label: 'Custom or enterprise software', group: 'build' },
  { value: 'website', label: 'Website or web app', group: 'build' },
  { value: 'mobile', label: 'Mobile app', group: 'build' },
  { value: 'contract', label: 'Contract developers', group: 'staffing' },
  { value: 'c2c', label: 'C2C staffing', group: 'staffing' },
  { value: 'c2h', label: 'Contract-to-hire (C2H)', group: 'staffing' },
  { value: 'pod', label: 'Dedicated team or pod', group: 'staffing' },
  { value: 'ai', label: 'AI engineering team', group: 'staffing' },
  { value: 'permanent', label: 'Permanent IT hire', group: 'staffing' },
  { value: 'other', label: 'Something else' },
] as const;

export const fields: Record<Kind, readonly Field[]> = {
  client: [
    { name: 'name', label: 'Your name', type: 'text', max: 100, required: true, autocomplete: 'name', short: true },
    { name: 'email', label: 'Work email', type: 'email', max: 160, required: true, autocomplete: 'email', short: true },
    { name: 'requirement', label: 'What do you need?', type: 'select', max: 20, required: true, options: requirements },
    { name: 'description', label: 'Tell me about it', type: 'textarea', max: 3000, required: true, hint: 'A few lines are enough. What are you building, and what is missing?' },
    { name: 'skills', label: 'Skills needed', type: 'text', max: 300, group: 'staffing', hint: 'For example Java, Kafka, AWS', short: true },
    { name: 'headcount', label: 'How many people?', type: 'text', max: 40, group: 'staffing', short: true },
    { name: 'workLocation', label: 'Where will they work?', type: 'text', max: 120, group: 'staffing', hint: 'Remote, or a city and time zone', short: true },
    { name: 'duration', label: 'For how long?', type: 'text', max: 80, group: 'staffing', short: true },
    { name: 'platform', label: 'Platforms', type: 'text', max: 160, group: 'build', hint: 'For example web, iOS, Android', short: true },
    { name: 'stage', label: 'Where are you now?', type: 'select', max: 40, group: 'build', options: list('An idea', 'Requirements written', 'Designs ready', 'Existing product'), short: true },
    { name: 'timeline', label: 'When should it be ready?', type: 'text', max: 100, group: 'build', short: true },
    { name: 'company', label: 'Company', type: 'text', max: 140, extra: true, autocomplete: 'organization', short: true },
    { name: 'phone', label: 'Phone or WhatsApp', type: 'tel', max: 30, extra: true, autocomplete: 'tel', hint: 'Include the country code', short: true },
    { name: 'contactMethod', label: 'Best way to reach you', type: 'select', max: 20, extra: true, options: list('Email', 'Phone call', 'WhatsApp'), short: true },
    { name: 'startDate', label: 'Target start date', type: 'date', max: 10, extra: true, short: true },
    { name: 'budget', label: 'Budget range', type: 'text', max: 80, extra: true, hint: 'For example 30–40 an hour', short: true },
    { name: 'budgetCurrency', label: 'Currency', type: 'select', max: 10, extra: true, options: currencies, short: true },
    { name: 'link', label: 'Link to a brief or job description', type: 'url', max: 500, extra: true },
  ],
  career: [
    { name: 'name', label: 'Your name', type: 'text', max: 100, required: true, autocomplete: 'name', short: true },
    { name: 'email', label: 'Your email', type: 'email', max: 160, required: true, autocomplete: 'email', short: true },
    { name: 'role', label: 'Role title', type: 'text', max: 140, required: true },
    { name: 'description', label: 'About the opportunity', type: 'textarea', max: 3000, hint: 'Describe the role here, or paste a link to the job description below.' },
    { name: 'link', label: 'Link to the job description', type: 'url', max: 500 },
    { name: 'company', label: 'Company', type: 'text', max: 140, extra: true, autocomplete: 'organization', short: true },
    { name: 'employmentType', label: 'Employment type', type: 'select', max: 30, extra: true, options: list('Full time', 'Contract', 'Contract-to-hire', 'Part time'), short: true },
    { name: 'location', label: 'Location', type: 'text', max: 120, extra: true, short: true },
    { name: 'arrangement', label: 'Working arrangement', type: 'select', max: 20, extra: true, options: list('Remote', 'Hybrid', 'On-site'), short: true },
    { name: 'compensation', label: 'Compensation range', type: 'text', max: 80, extra: true, short: true },
    { name: 'compensationCurrency', label: 'Currency', type: 'select', max: 10, extra: true, options: currencies, short: true },
    { name: 'timing', label: 'When would you like to talk?', type: 'text', max: 120, extra: true },
  ],
  question: [
    { name: 'question', label: 'Your question', type: 'textarea', max: 1500, required: true },
    { name: 'name', label: 'Your name', type: 'text', max: 100, autocomplete: 'name', short: true },
    { name: 'email', label: 'Email for a reply', type: 'email', max: 160, autocomplete: 'email', short: true },
  ],
};

export type Values = Record<string, string>;
export type Errors = Record<string, string>;

const email = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[^\s@<>()"',;:.]{2,}$/;
const groupOf = (value: string) => (requirements as readonly { value: string; group?: Group }[]).find(r => r.value === value)?.group;

const needed: Values = { name: 'Add your name.', email: 'Add an email address, so you can get a reply.', description: 'Add a few lines about what you need.', role: 'Add the role title.', question: 'Add your question.' };

// Keeps known fields only, tidies them and reports what is wrong in words a visitor can act on.
export function validate(kind: Kind, input: unknown): { values: Values; errors: Errors } {
  const source = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const values: Values = {}, errors: Errors = {};
  const group = kind === 'client' ? groupOf(String(source.requirement ?? '')) : undefined;
  for (const field of fields[kind]) {
    const raw = source[field.name];
    let value = (typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '')
      .replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '');
    if (field.type !== 'textarea') value = value.replace(/\s+/g, ' ');
    value = value.trim();
    if (field.group && field.group !== group) continue; // An answer to a question that no longer applies.
    if (!value) {
      if (field.required) errors[field.name] = field.name === 'requirement' ? 'Choose the closest option. “Something else” is fine.' : needed[field.name] ?? 'This answer is needed.';
      continue;
    }
    if (value.length > field.max) errors[field.name] = `Keep this under ${field.max} characters.`;
    else if (field.type === 'email' && !email.test(value)) errors[field.name] = 'Check the email address. It should look like name@company.com.';
    else if (field.type === 'tel' && !/^\+?[\d\s().-]{6,30}$/.test(value)) errors[field.name] = 'Check the phone number. Use digits, spaces and a country code.';
    else if (field.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)))) errors[field.name] = 'Choose a date from the calendar.';
    else if (field.type === 'select' && !field.options!.some(o => o.value === value)) errors[field.name] = 'Choose one of the options.';
    else if (field.type === 'url') {
      try {
        const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : 'https://' + value);
        if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) throw 0;
        value = url.href;
      } catch { errors[field.name] = 'Check the link. It should start with https://.'; }
    }
    values[field.name] = value;
  }
  if (kind === 'career' && !values.description && !values.link && !errors.link) {
    errors.description = 'Describe the role, or add a link to the job description.';
  }
  return { values, errors };
}

export const labelFor = (kind: Kind, name: string) => fields[kind].find(f => f.name === name)?.label ?? name;
export function display(kind: Kind, name: string, value: string) {
  return fields[kind].find(f => f.name === name)?.options?.find(o => o.value === value)?.label ?? value;
}
