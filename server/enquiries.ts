// Accepts the client form, the career form and questions for Shashank.
// An enquiry counts as received once it is saved. Alerts are sent afterwards and cannot lose it.
import { createHash } from 'node:crypto';
import { display, labelFor, validate, type Kind, type Values } from '../src/enquiry.ts';
import { clip, fail, json, oneLine, readJson, sameOrigin, underLimit, visitor, type Deps } from './core.ts';
import { raise, type Category } from './notify.ts';

export interface Enquiry {
  id: string;
  kind: Kind;
  source: 'form' | 'assistant';
  values: Values;
  submission: string;
  conversation?: string;
  receivedAt: string;
}
const prefixes = { client: 'CL', career: 'CR', question: 'QS' } as const;
const categories: Record<Kind, Category> = { client: 'Client enquiry', career: 'Career opportunity', question: 'Human follow-up' };

function reference(kind: Kind, submission: string) {
  const digest = createHash('sha256').update(kind + submission).digest();
  return prefixes[kind] + '-' + [...digest.subarray(0, 8)].map(byte => '0123456789ABCDEFGHJKMNPQRSTVWXYZ'[byte & 31]).join('');
}

export async function enquiry(request: Request, deps: Deps) {
  if (request.method !== 'POST') return fail(405, 'Use POST.');
  if (!sameOrigin(request)) return fail(403, 'This form only works on the portfolio itself.');
  const body = await readJson(request);
  if (!body) return fail(400, 'The enquiry could not be read. Please try again.');
  const kind = body.kind as Kind;
  if (!Object.hasOwn(prefixes, kind)) return fail(400, 'Unknown form.');
  const submission = String(body.submission ?? '');
  if (!/^[\w-]{16,64}$/.test(submission)) return fail(400, 'The enquiry could not be read. Please reload the page and try again.');

  const id = reference(kind, submission);
  // People never see the "website" box and need more than two seconds to write. Bots get a normal-looking answer.
  if (body.website || !(Number(body.elapsed) >= 2000)) return json({ id, receivedAt: new Date(deps.now()).toISOString() }, 201);

  const { values, errors } = validate(kind, body.values);
  if (Object.keys(errors).length) return fail(422, 'Please check the highlighted answers.', { errors });

  // The same submission always has the same id, so a double click or a retry finds the saved enquiry.
  const key = 'enquiries/' + id;
  const existing = await deps.store.get<Enquiry>(key);
  if (existing) return json({ id, receivedAt: existing.receivedAt, duplicate: true });
  if (!await underLimit(deps, 'enquiries-' + visitor(deps), 12)) return fail(429, 'You’ve sent several enquiries today. Please email Shashank directly.');

  const record: Enquiry = {
    id, kind, values, submission, source: body.source === 'assistant' ? 'assistant' : 'form',
    ...(/^[\w-]{16,40}$/.test(body.conversation) ? { conversation: body.conversation } : {}),
    receivedAt: new Date(deps.now()).toISOString(),
  };
  if (!await deps.store.setNew(key, record)) {
    const saved = await deps.store.get<Enquiry>(key);
    return json({ id, receivedAt: saved?.receivedAt ?? record.receivedAt, duplicate: true });
  }
  deps.later(alertFor(deps, record));
  return json({ id, receivedAt: record.receivedAt }, 201);
}

export function alertFor(deps: Deps, { id, kind, values }: Enquiry) {
  const lead = kind === 'client' ? display(kind, 'requirement', values.requirement)
    : kind === 'career' ? values.role : 'Question';
  const extras = ['skills', 'headcount', 'timeline', 'startDate', 'budget', 'arrangement', 'location', 'timing']
    .filter(name => values[name]).map(name => `${labelFor(kind, name)}: ${values[name]}`);
  return raise(deps, {
    id, category: categories[kind], reference: id, details: '/owner?id=' + id,
    who: [values.name || 'Anonymous visitor', values.company].filter(Boolean).join(', '),
    contact: [values.email, values.phone, values.contactMethod && 'prefers ' + values.contactMethod].filter(Boolean).join(', '),
    summary: clip(oneLine([lead, values.question || values.description || values.link, ...extras].filter(Boolean).join('. ')), 480),
    urgent: true,
  });
}
