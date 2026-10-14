import { gsap } from '../core/gsap';
import { $, $$, lockScroll, must } from '../core/dom';
import { mqReduced } from '../core/env';
import { dur, ease } from '../core/motion';

/** Native <dialog> handling for Register and Legal: focus return, scroll lock, light-dismiss and a motion-safe entrance. */
export class Dialogs {
  private openers = new Map<HTMLDialogElement, HTMLElement | null>();

  constructor() {
    for (const dlg of $$<HTMLDialogElement>('dialog.dlg')) {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) this.close(dlg); // click on the backdrop
        else if ((e.target as Element).closest('[data-close]')) this.close(dlg);
      });
      dlg.addEventListener('cancel', (e) => {
        e.preventDefault();
        this.close(dlg);
      });
    }
  }

  open(id: string, opener: HTMLElement | null): HTMLDialogElement | null {
    const dlg = document.getElementById(id) as HTMLDialogElement | null;
    if (!dlg || dlg.open) return dlg;
    this.openers.set(dlg, opener);
    lockScroll(true);
    dlg.showModal();
    if (!mqReduced.matches) {
      gsap.fromTo(dlg, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: dur.ui + 0.1, ease: ease.out, clearProps: 'transform,opacity' });
    }
    return dlg;
  }

  close(dlg: HTMLDialogElement) {
    if (!dlg.open) return;
    const done = () => {
      dlg.close();
      gsap.set(dlg, { clearProps: 'all' });
      lockScroll(false);
      const back = this.openers.get(dlg);
      this.openers.delete(dlg);
      if (back && document.contains(back)) back.focus({ preventScroll: true });
      dlg.dispatchEvent(new CustomEvent('apex:closed'));
    };
    if (mqReduced.matches) done();
    else gsap.to(dlg, { opacity: 0, y: 12, duration: dur.micro + 0.05, ease: ease.in, onComplete: done });
  }
}

/** Registration prototype. Validates for real; says plainly that nothing is transmitted. */
export function initRegister(getPaintName: () => string) {
  const form = must<HTMLFormElement>('[data-reg-form]');
  const result = must('[data-reg-result]');
  const fields = {
    name: must<HTMLInputElement>('#reg-name'),
    email: must<HTMLInputElement>('#reg-email'),
    country: must<HTMLSelectElement>('#reg-country'),
    consent: must<HTMLInputElement>('#reg-consent'),
  };
  const err = (k: keyof typeof fields) => must(`[data-err="${k}"]`, form);

  const rules: Record<keyof typeof fields, () => string> = {
    name: () => {
      const v = fields.name.value.trim();
      if (v.length < 2) return 'Please enter your full name.';
      if (v.length > 80) return 'That name is too long.';
      return '';
    },
    email: () => {
      const v = fields.email.value.trim();
      if (!v) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'That email address doesn’t look right.';
      return '';
    },
    country: () => (fields.country.value ? '' : 'Please choose your country or region.'),
    consent: () => (fields.consent.checked ? '' : 'Please confirm you’d like to be contacted.'),
  };

  const show = (k: keyof typeof fields, msg: string) => {
    err(k).textContent = msg;
    const f = fields[k];
    f.closest('.field')?.setAttribute('data-invalid', msg ? 'true' : 'false');
    f.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) f.setAttribute('aria-describedby', err(k).id || (err(k).id = `err-${k}`));
    else f.removeAttribute('aria-describedby');
  };

  for (const k of Object.keys(fields) as (keyof typeof fields)[]) {
    const f = fields[k];
    f.addEventListener('blur', () => { if (f.dataset.touched || (f as HTMLInputElement).value || k === 'consent') { f.dataset.touched = '1'; show(k, rules[k]()); } });
    f.addEventListener('input', () => { if (f.dataset.touched) show(k, rules[k]()); });
    f.addEventListener('change', () => { f.dataset.touched = '1'; show(k, rules[k]()); });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first: HTMLElement | null = null;
    for (const k of Object.keys(fields) as (keyof typeof fields)[]) {
      fields[k].dataset.touched = '1';
      const m = rules[k]();
      show(k, m);
      if (m && !first) first = fields[k];
    }
    if (first) {
      first.focus();
      result.hidden = true;
      return;
    }
    // Honest prototype: there is no server. Report exactly that, and show what *would* be sent.
    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      country: fields.country.value,
      paint: getPaintName(),
    };
    result.hidden = false;
    result.dataset.state = 'proto';
    result.replaceChildren();
    const b = document.createElement('b');
    b.textContent = 'Details checked — not sent';
    const p = document.createElement('p');
    p.className = 'body';
    p.textContent = 'This prototype has no server. Your details passed validation in your browser and were not transmitted or stored. A live version would submit this:';
    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(payload, null, 2);
    result.append(b, p, pre);
    result.scrollIntoView({ block: 'nearest', behavior: mqReduced.matches ? 'auto' : 'smooth' });
  });

  return {
    setPaint(name: string) {
      const h = $<HTMLInputElement>('[data-reg-paint]', form);
      if (h) h.value = name;
    },
    reset() {
      form.reset();
      result.hidden = true;
      result.replaceChildren();
      for (const k of Object.keys(fields) as (keyof typeof fields)[]) { delete fields[k].dataset.touched; show(k, ''); }
    },
  };
}
