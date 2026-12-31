// WhatsApp delivery reports. Meta calls this address; the signature proves that it is Meta.
import { createHmac } from 'node:crypto';
import { fail, readText, same, update, type Deps } from './core.ts';
import type { Alert, Status } from './notify.ts';

const order: Status[] = ['sending', 'accepted', 'held', 'sent', 'delivered', 'read'];

export async function whatsappWebhook(request: Request, deps: Deps) {
  const { env, store } = deps;
  if (!env.WHATSAPP_VERIFY_TOKEN || !env.WHATSAPP_APP_SECRET) return fail(503, 'WhatsApp is not set up.');
  if (request.method === 'GET') {
    const query = new URL(request.url).searchParams;
    const valid = query.get('hub.mode') === 'subscribe' && same(query.get('hub.verify_token') ?? '', env.WHATSAPP_VERIFY_TOKEN);
    return valid ? new Response(query.get('hub.challenge') ?? '') : fail(403, 'Not allowed.');
  }
  const raw = await readText(request, 256_000);
  if (raw === null) return fail(413, 'Too large.');
  const expected = 'sha256=' + createHmac('sha256', env.WHATSAPP_APP_SECRET).update(raw).digest('hex');
  if (!same(request.headers.get('x-hub-signature-256') ?? '', expected)) return fail(401, 'Bad signature.');
  let body: any;
  try { body = JSON.parse(raw); } catch { return fail(400, 'Bad request.'); }
  for (const entry of body.entry ?? []) for (const change of entry.changes ?? []) for (const report of change.value?.statuses ?? []) {
    const id = (await store.get<{ alert: string }>('whatsapp/' + report.id))?.alert ?? report.biz_opaque_callback_data;
    if (typeof id !== 'string' || !/^[\w-]{6,80}$/.test(id)) continue;
    await update<Alert>(store, 'alerts/' + id, alert => {
      if (!alert || !['sent', 'delivered', 'read', 'failed'].includes(report.status)) return null;
      const delivery = alert.channels.whatsapp;
      if (delivery.providerId && delivery.providerId !== report.id) return null; // A report about an earlier attempt.
      if (report.status !== 'failed' && order.indexOf(report.status) <= order.indexOf(delivery.status)) return null; // Reports can arrive out of order.
      alert.channels.whatsapp = { ...delivery, status: report.status, providerId: report.id, updatedAt: deps.now(), error: report.status === 'failed' ? 'WhatsApp could not deliver it, code ' + report.errors?.[0]?.code : undefined };
      return alert;
    });
  }
  return new Response('OK');
}
