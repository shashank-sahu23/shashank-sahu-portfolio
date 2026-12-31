// Owner notifications. Every alert is saved first, then sent through each channel that is set up.
// "accepted" means only that the provider took the request. WhatsApp reports "sent", "delivered" and
// "read" later through its webhook (see server/whatsapp.ts).
import { clip, escapeHtml, oneLine, update, type Deps } from './core.ts';

export type Category = 'Client enquiry' | 'Career opportunity' | 'General question' | 'Human follow-up';
export type Status = 'queued' | 'sending' | 'not_configured' | 'accepted' | 'held' | 'sent' | 'delivered' | 'read' | 'failed';
export interface Delivery { status: Status; attempts: number; nextAt: number; providerId?: string; error?: string; updatedAt: number }
export interface Alert {
  id: string; // Same event, same id: a retry or a double submission cannot create a second alert.
  category: Category;
  who: string;
  contact: string;
  summary: string;
  reference: string; // Enquiry or conversation id.
  details: string; // Path of the owner page with the full record.
  urgent: boolean;
  createdAt: number;
  channels: Record<Channel, Delivery>;
}
export type Channel = 'whatsapp' | 'email';
const channels: Channel[] = ['whatsapp', 'email'];
const minute = 60_000, day = 1440 * minute;
const waits = [1, 5, 15, 60, 360].map(m => m * minute); // After five retries the alert is marked failed.

export const configured = (env: Deps['env']): Record<Channel, boolean> => ({
  whatsapp: Boolean(env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_API_VERSION && env.WHATSAPP_RECIPIENT && env.WHATSAPP_TEMPLATE_NAME),
  email: Boolean(env.RESEND_API_KEY && env.NOTIFY_EMAIL_FROM && env.NOTIFY_EMAIL_TO),
});

// Saves the alert and starts sending it. Safe to call twice with the same id.
export async function raise(deps: Deps, event: Omit<Alert, 'channels' | 'createdAt'>) {
  const now = deps.now(), ready = configured(deps.env);
  const delivery = (channel: Channel): Delivery => ({ status: ready[channel] ? 'queued' : 'not_configured', attempts: 0, nextAt: now, updatedAt: now });
  const alert: Alert = { ...event, createdAt: now, channels: { whatsapp: delivery('whatsapp'), email: delivery('email') } };
  if (await deps.store.setNew('alerts/' + alert.id, alert)) await deliver(deps, alert.id);
}

export async function deliver(deps: Deps, id: string) {
  await Promise.all(channels.map(channel => attempt(deps, id, channel)));
}

async function attempt(deps: Deps, id: string, channel: Channel) {
  const key = 'alerts/' + id, now = deps.now();
  // Claim the attempt, so the first send and a scheduled retry never overlap. A stuck claim expires after two minutes.
  let claimed: Alert | null = null;
  await update<Alert>(deps.store, key, alert => {
    claimed = null;
    const delivery = alert?.channels[channel];
    const due = delivery && (delivery.status === 'queued' || delivery.status === 'sending') && delivery.nextAt <= now;
    if (!alert || !due) return null;
    alert.channels[channel] = { ...delivery, status: 'sending', attempts: delivery.attempts + 1, nextAt: now + 2 * minute, updatedAt: now };
    claimed = alert;
    return alert;
  });
  if (!claimed) return;
  const alert: Alert = claimed;
  const attempts = alert.channels[channel].attempts;
  const result = await (channel === 'whatsapp' ? sendWhatsApp : sendEmail)(deps, alert)
    .catch((error: Error): Sent => ({ ok: false, retry: true, error: error.name === 'TimeoutError' ? 'The provider did not answer in time' : 'Network error' }));
  if (channel === 'whatsapp' && result.ok) await deps.store.set('whatsapp/' + result.providerId, { alert: id });
  await update<Alert>(deps.store, key, current => {
    if (!current) return null;
    const at = deps.now(), base = { attempts, updatedAt: at, nextAt: at };
    // A delivery report can arrive before this write. Keep the later status.
    const early = ['sent', 'delivered', 'read', 'failed'].includes(current.channels[channel].status);
    if (early) current.channels[channel].providerId = result.ok ? result.providerId : undefined;
    else current.channels[channel] = result.ok ? { ...base, status: result.held ? 'held' : 'accepted', providerId: result.providerId }
      : result.retry && attempts <= waits.length ? { ...base, status: 'queued', nextAt: at + waits[attempts - 1], error: result.error }
      : { ...base, status: 'failed', error: result.error };
    return current;
  });
}

type Sent = { ok: true; providerId: string; held?: boolean } | { ok: false; retry: boolean; error: string };
const temporary = (status: number) => status === 408 || status === 429 || status >= 500;

async function sendWhatsApp({ env, fetch, origin }: Deps, alert: Alert): Promise<Sent> {
  // Template variables may not contain line breaks, tabs or long runs of spaces.
  const parameters = [alert.category + (alert.urgent ? ' (reply needed)' : ''), alert.who, alert.summary, alert.contact, alert.reference, origin + alert.details]
    .map(text => ({ type: 'text', text: clip(oneLine(text) || 'Not given', 500) }));
  const response = await fetch(`https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.WHATSAPP_ACCESS_TOKEN, 'content-type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp', to: env.WHATSAPP_RECIPIENT!.replace(/\D/g, ''), type: 'template',
      template: { name: env.WHATSAPP_TEMPLATE_NAME, language: { code: env.WHATSAPP_TEMPLATE_LANGUAGE || 'en' }, components: [{ type: 'body', parameters }] },
      biz_opaque_callback_data: alert.id,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  const body: any = await response.json().catch(() => null);
  const message = body?.messages?.[0];
  if (response.ok && message?.id) return { ok: true, providerId: message.id, held: message.message_status === 'held_for_quality_assessment' };
  const code = body?.error?.code;
  return { ok: false, retry: temporary(response.status) || [4, 80007, 130429, 131016, 131048, 131056].includes(code), error: `WhatsApp ${response.status}${code ? ', code ' + code : ''}` };
}

async function sendEmail({ env, fetch, origin }: Deps, alert: Alert): Promise<Sent> {
  const rows = [['From', alert.who], ['Contact', alert.contact || 'Not given'], ['Reference', alert.reference]];
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json', 'idempotency-key': 'alert-' + alert.id },
    body: JSON.stringify({
      from: env.NOTIFY_EMAIL_FROM, to: [env.NOTIFY_EMAIL_TO],
      subject: clip(`${alert.category}: ${oneLine(alert.who)}`, 150),
      text: [alert.summary, '', ...rows.map(r => r.join(': ')), '', 'Full details: ' + origin + alert.details].join('\n'),
      html: `<div style="font:16px/1.55 sans-serif;color:#22262c"><p style="white-space:pre-line">${escapeHtml(alert.summary)}</p>`
        + rows.map(([k, v]) => `<p style="margin:4px 0"><b>${k}:</b> ${escapeHtml(v)}</p>`).join('')
        + `<p><a href="${escapeHtml(origin + alert.details)}">Open the full details</a></p></div>`,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  const body: any = await response.json().catch(() => null);
  if (response.ok && body?.id) return { ok: true, providerId: body.id };
  return { ok: false, retry: temporary(response.status), error: 'Email ' + response.status };
}

// Runs on a schedule: sends what is due, and picks up alerts saved in the last week before a channel was set up.
export async function retryDue(deps: Deps) {
  const ready = configured(deps.env), now = deps.now();
  let handled = 0;
  for (const key of await deps.store.list('alerts/')) {
    const alert = await deps.store.get<Alert>(key);
    if (!alert) continue;
    const late = channels.filter(c => ready[c] && alert.channels[c].status === 'not_configured' && now - alert.createdAt < 7 * day);
    if (late.length) await update<Alert>(deps.store, key, current => {
      if (!current) return null;
      for (const c of late) if (current.channels[c].status === 'not_configured') current.channels[c] = { status: 'queued', attempts: 0, nextAt: now, updatedAt: now };
      return current;
    });
    if (late.length || channels.some(c => ['queued', 'sending'].includes(alert.channels[c].status) && alert.channels[c].nextAt <= now)) {
      await deliver(deps, alert.id);
      handled++;
    }
  }
  return handled;
}

export async function requeue(deps: Deps, id: string) {
  const now = deps.now(), ready = configured(deps.env);
  await update<Alert>(deps.store, 'alerts/' + id, alert => {
    if (!alert) return null;
    for (const c of channels) {
      if (['failed', 'not_configured'].includes(alert.channels[c].status) && ready[c]) alert.channels[c] = { status: 'queued', attempts: 0, nextAt: now, updatedAt: now };
    }
    return alert;
  });
  await deliver(deps, id);
}
