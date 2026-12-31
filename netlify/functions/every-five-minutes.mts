// Retries alerts, sends grouped questions, ends overdue voice calls and removes old conversations.
// Netlify runs scheduled functions only on the published site, not on previews.
import type { Config, Context } from '@netlify/functions';
import { deps } from '../../server/netlify.ts';
import { sweep } from '../../server/conversations.ts';
import { retryDue } from '../../server/notify.ts';
import { endOverdue } from '../../server/voice.ts';

export default async (request: Request, context: Context) => {
  const tools = { ...deps(request, context), origin: process.env.URL ?? new URL(request.url).origin };
  for (const [name, job] of Object.entries({ sweep, retryDue, endOverdue })) {
    try { await job(tools); } catch (error) { console.error(name, error instanceof Error ? error.message : 'failed'); }
  }
};
export const config: Config = { schedule: '*/5 * * * *' };
