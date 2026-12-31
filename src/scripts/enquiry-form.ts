// Behaviour for every enquiry form: contextual questions, plain validation messages and safe sending.
import { requirements, validate, type Kind } from '../enquiry';

const waitFor = 15_000;
export interface Saved { id: string; receivedAt: string }

export function wireForm(form: HTMLFormElement, options: { source?: 'form' | 'assistant'; conversation?: () => string; onSaved?: (saved: Saved) => void } = {}) {
  const kind = form.dataset.kind as Kind;
  const status = form.querySelector<HTMLElement>('.form-status')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const label = button.textContent!.trim();
  // The same number is used for every retry, so one enquiry can never be saved twice.
  let submission = crypto.randomUUID(), started = performance.now(), sending = false, tried = false, fixing = false;
  const controls = () => [...form.elements].filter((el): el is HTMLInputElement => 'name' in el && Boolean((el as HTMLInputElement).name));
  const values = () => Object.fromEntries(controls().map(el => [el.name, el.value]));

  function showGroups() {
    const chosen = (form.elements.namedItem('requirement') as HTMLSelectElement | null)?.value;
    const group = requirements.find(r => r.value === chosen);
    // Hidden answers stay in the form, so nothing is lost if the visitor changes back.
    form.querySelectorAll<HTMLElement>('[data-group]').forEach(el => { el.hidden = el.dataset.group !== (group && 'group' in group ? group.group : ''); });
  }
  function showError(name: string, message = '') {
    const control = form.elements.namedItem(name) as HTMLInputElement | null;
    if (!control) return;
    const slot = document.getElementById(control.id + '-error');
    if (slot && slot.textContent !== message) slot.textContent = message;
    if (message) control.setAttribute('aria-invalid', 'true'); else control.removeAttribute('aria-invalid');
  }
  function check(only?: string) {
    const { errors } = validate(kind, values());
    for (const { name } of controls()) if (!only || only === name) showError(name, errors[name]);
    if (fixing && !form.querySelector('[aria-invalid]')) { fixing = false; say(''); }
    return errors;
  }
  function say(state: '' | 'loading' | 'error', message = '') {
    form.dataset.state = state;
    status.replaceChildren(message);
  }

  form.noValidate = true;
  form.addEventListener('change', event => { if ((event.target as HTMLSelectElement).name === 'requirement') showGroups(); });
  form.addEventListener('focusout', event => {
    const control = event.target as HTMLInputElement;
    if (control.name && (tried || control.value)) check(control.name);
  });
  form.addEventListener('input', event => {
    const control = event.target as HTMLInputElement;
    if (control.getAttribute('aria-invalid')) check(control.name);
  });
  showGroups();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    tried = true;
    const errors = check(), wrong = Object.keys(errors);
    if (wrong.length) {
      fixing = true;
      say('error', wrong.length === 1 ? 'One answer needs a change.' : `${wrong.length} answers need a change.`);
      (form.elements.namedItem(controls().find(el => errors[el.name])!.name) as HTMLElement).focus();
      return;
    }
    sending = true;
    button.setAttribute('aria-disabled', 'true');
    button.firstChild!.textContent = 'Sending… ';
    say('loading', 'Sending your enquiry.');
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(waitFor),
        body: JSON.stringify({
          kind, submission, elapsed: Math.round(performance.now() - started), values: values(), source: options.source ?? 'form',
          website: (form.querySelector('.trap input') as HTMLInputElement | null)?.value ?? '', conversation: options.conversation?.(),
        }),
      });
      const body = await response.json().catch(() => null);
      if (response.ok && body?.id) return saved(body);
      if (response.status === 422 && body?.errors) {
        for (const [name, message] of Object.entries(body.errors)) showError(name, message as string);
        fixing = true;
        say('error', body.error);
      } else if (response.status === 429) say('error', body?.error ?? 'Too many enquiries in a short time. Please wait a minute and try again.');
      else notConfirmed();
    } catch { notConfirmed(); }
    finally {
      sending = false;
      button.removeAttribute('aria-disabled');
      button.firstChild!.textContent = label + ' ';
    }
  });

  function notConfirmed() {
    say('error', 'We couldn’t confirm that your enquiry was saved. Your answers are still here, and sending again won’t create a duplicate. ');
    const link = document.createElement('a');
    link.href = form.dataset.email!;
    link.textContent = 'You can also send an email.';
    status.append(link);
  }
  function saved({ id, receivedAt }: Saved) {
    say('');
    const done = form.parentElement!.querySelector<HTMLElement>('.form-done')!;
    done.querySelector('.reference')!.textContent = id;
    done.querySelector('.received')!.textContent = new Date(receivedAt).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' });
    form.hidden = true;
    done.hidden = false;
    done.focus();
    options.onSaved?.({ id, receivedAt });
    const again = done.querySelector('button');
    if (again) again.onclick = () => {
      form.reset();
      controls().forEach(el => showError(el.name));
      submission = crypto.randomUUID(); started = performance.now(); tried = false;
      showGroups();
      done.hidden = true;
      form.hidden = false;
      controls()[0].focus();
    };
  }
  return {
    // Used by the assistant to fill in what the visitor said.
    fill(next: Record<string, string>) {
      for (const [name, value] of Object.entries(next)) {
        const control = form.elements.namedItem(name) as HTMLInputElement | null;
        if (control) control.value = value;
      }
      showGroups();
    },
  };
}
