import { afterNextRender, Injector } from '@angular/core';

/**
 * Elements that can take focus. PrimeNG's Select focuses its label
 * (tabindex="0"); hidden / file inputs are skipped so the uploader's
 * Browse button gets focus instead.
 */
const FOCUSABLE = [
  'input:not([type="hidden"]):not([type="file"]):not([disabled]):not(.p-hidden-accessible input)',
  'textarea:not([disabled])',
  'button:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * After the next render (so error messages from the failed submit are in the
 * DOM), scrolls the first validation error inside `container` into view and
 * focuses its field.
 *
 * Errors are found by the `.error-text` message each field renders below
 * itself, so this also covers checks outside the reactive form (e.g. required
 * evidence). The field is the error's nearest `.form-field` (or its parent).
 */
export function focusFirstInvalid(container: HTMLElement, injector: Injector): void {
  afterNextRender(() => {
    const error = container.querySelector<HTMLElement>('.error-text');
    if (!error) return;

    const field = error.closest<HTMLElement>('.form-field') ?? error.parentElement ?? error;
    field.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const target = field.querySelector<HTMLElement>(FOCUSABLE);
    // preventScroll: the smooth scroll above already brings it into view.
    target?.focus({ preventScroll: true });
  }, { injector });
}
