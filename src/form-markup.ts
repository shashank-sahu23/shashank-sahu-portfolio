// Markup for one enquiry field. The page forms and the assistant’s review cards both use it.
import type { Field, Kind } from './enquiry';

const esc = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function fieldMarkup(kind: Kind, field: Field, scope: string) {
  const id = `${scope}-${field.name}`, hint = field.hint ? `${id}-hint` : '';
  const shared = `id="${id}" name="${field.name}" maxlength="${field.max}" aria-describedby="${[hint, id + '-error'].filter(Boolean).join(' ')}"`
    + (field.required ? ' required' : '') + ` autocomplete="${field.autocomplete ?? 'off'}"`;
  const control = field.type === 'textarea' ? `<textarea ${shared} rows="4"></textarea>`
    : field.type === 'select' ? `<select ${shared.replace(/ maxlength="\d+"/, '')}><option value="">${field.required ? 'Choose one' : 'Not specified'}</option>${field.options!.map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>`
    : `<input ${shared} type="${field.type === 'url' ? 'text' : field.type}"${field.type === 'url' ? ' inputmode="url" placeholder="https://"' : ''}>`;
  return `<div class="field${field.short ? ' short' : ''}"${field.group ? ` data-group="${field.group}" hidden` : ''}>`
    + `<label for="${id}">${esc(field.label)}${field.required ? ' <span class="need">needed</span>' : ''}</label>`
    + (hint ? `<p class="hint" id="${hint}">${esc(field.hint!)}</p>` : '')
    + control + `<p class="error" id="${id}-error"></p></div>`;
}
