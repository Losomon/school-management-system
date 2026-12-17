import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const read = (dir: 'dist-test' | 'dist-prod', path: string) => {
  const file = path.endsWith('.html') || path.includes('.') ? path : join(path, 'index.html');
  return readFileSync(resolve(__dirname, '..', dir, file.replace(/^\//, '')), 'utf8');
};

/** Puts a built page's <body> into the jsdom document (scripts are not executed). */
export function loadPage(path: string, dir: 'dist-test' | 'dist-prod' = 'dist-test') {
  const html = read(dir, path);
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)![1]!;
  document.body.className = '';
  document.body.innerHTML = body;
}

export const tick = (ms = 30) => new Promise((r) => setTimeout(r, ms));
export const key = (target: EventTarget, k: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
  );
export const submit = (form: HTMLFormElement) =>
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
export const type = (
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string,
) => {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
};
export const scrollTo = (y: number) => {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  window.dispatchEvent(new Event('scroll'));
};
