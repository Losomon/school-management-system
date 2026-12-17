import { initMotion, runPreloader } from './motion';
import { initAll } from './ui';

let cleanups: (() => void)[] = [];
let first = true;
const teardown = () => {
  cleanups.forEach((c) => c());
  cleanups = [];
};

async function boot() {
  teardown();
  // after a page transition, move keyboard/screen-reader focus to the new page (not on the very first load)
  if (!first) document.getElementById('main')?.focus({ preventScroll: true });
  first = false;
  cleanups.push(initAll(document, window));
  await runPreloader(document, window);
  cleanups.push(initMotion(document, window));
}

// Astro fires this on first load AND after every client-side page transition
document.addEventListener('astro:page-load', () => void boot());
document.addEventListener('astro:before-swap', teardown);
// <html> attributes are replaced on swap: restore the motion flags
document.addEventListener('astro:after-swap', () => {
  const d = document.documentElement;
  d.classList.add('js');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('js-anim');
});
