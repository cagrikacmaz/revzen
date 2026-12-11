import { composeMessage, FIELDS, validate, type ErrorKind, type Field, type MessageLabels, type RequestValues } from '../lib/request';

interface Config {
  lang: string;
  endpoint: string | null;
  whatsapp: string | null;
  message: MessageLabels;
  errors: Record<ErrorKind, string>;
  text: { sending: string; failed: string; opened: string; retry: string };
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function setup(form: HTMLFormElement) {
  const config = JSON.parse(form.dataset.config!) as Config;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const done = form.parentElement!.querySelector<HTMLElement>('[data-done]')!;
  // The page shows its own messages next to each field.
  form.noValidate = true;

  const controls = (name: string) => Array.from(form.querySelectorAll<Control>(`[name="${name}"]`));

  function values(): RequestValues {
    const data = new FormData(form);
    const out = { consent: data.has('consent') } as RequestValues;
    for (const f of FIELDS) out[f] = String(data.get(f) ?? '');
    return out;
  }

  function showError(name: Field | 'consent', kind: ErrorKind | undefined) {
    const inputs = controls(name);
    const box = inputs[0].closest<HTMLElement>('.field')!;
    const id = `f-${name}-error`;
    let note = document.getElementById(id);
    if (!kind) {
      note?.remove();
      for (const el of inputs) {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
      }
      return;
    }
    if (!note) {
      note = document.createElement('p');
      note.id = id;
      note.className = 'field__error';
      box.append(note);
    }
    note.textContent = config.errors[kind];
    for (const el of inputs) {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', id);
    }
  }

  /** Returns the first control with a problem. */
  function check(): Control | undefined {
    const errors = validate(values());
    for (const name of [...FIELDS, 'consent' as const]) showError(name, errors[name]);
    return Array.from(form.querySelectorAll<Control>('[aria-invalid="true"]'))[0];
  }

  // Once a field has an error, it clears as soon as it is put right.
  const recheck = (e: Event) => {
    const name = (e.target as Control).name as Field | 'consent';
    if (!document.getElementById(`f-${name}-error`)) return;
    showError(name, validate(values())[name]);
  };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  function openWhatsapp() {
    const href = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(composeMessage(values(), config.message))}`;
    window.open(href, '_blank', 'noopener');
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = config.text.retry;
    status.replaceChildren(`${config.text.opened} `, link);
  }

  async function post(endpoint: string) {
    const target = new URL(endpoint);
    const body = new FormData(form);
    target.searchParams.forEach((value, key) => body.append(key, value));
    target.search = '';
    body.append('lang', config.lang);
    submit.disabled = true;
    status.textContent = config.text.sending;
    try {
      const res = await fetch(target, { method: 'POST', headers: { Accept: 'application/json' }, body });
      if (!res.ok) throw new Error(String(res.status));
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch {
      status.textContent = config.text.failed;
    } finally {
      submit.disabled = false;
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = '';
    const invalid = check();
    if (invalid) {
      invalid.focus();
      return;
    }
    if (config.endpoint) void post(config.endpoint);
    else if (config.whatsapp) openWhatsapp();
  });

  // Links elsewhere on the page can open the form with the type of space already chosen.
  for (const a of document.querySelectorAll<HTMLElement>('[data-preset-space]')) {
    a.addEventListener('click', () => {
      const select = form.querySelector<HTMLSelectElement>('[name="space"]')!;
      select.value = a.dataset.presetSpace!;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
}

export function initRequestForm() {
  const form = document.querySelector<HTMLFormElement>('[data-request-form]');
  if (form) setup(form);
}
