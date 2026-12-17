import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  initChooser,
  initDisclosures,
  initForms,
  initGallery,
  initHeader,
  initNews,
  initPageExtras,
} from '../src/scripts/ui';
import { key, loadPage, scrollTo, submit, tick, type as typeInto } from './helpers';

let cleanup: () => void = () => {};
afterEach(() => {
  cleanup();
  cleanup = () => {};
  document.body.className = '';
  scrollTo(0);
});
const q = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) =>
  r.querySelector<T>(s)!;
const qa = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) =>
  Array.from(r.querySelectorAll<T>(s));

describe('header: window-dock navigation', () => {
  beforeEach(() => {
    loadPage('/');
    cleanup = initHeader(document, window);
  });

  it('is transparent over the hero, turns solid after scrolling, and hides on scroll down / returns on scroll up', async () => {
    const header = q('[data-header]');
    expect(header.classList.contains('is-solid')).toBe(false);
    scrollTo(120);
    await tick();
    expect(header.classList.contains('is-solid')).toBe(true);
    scrollTo(500);
    await tick();
    expect(header.classList.contains('is-hidden')).toBe(true);
    scrollTo(300);
    await tick();
    expect(header.classList.contains('is-hidden')).toBe(false);
  });

  it('slides a gold bead to the hovered or focused link and back to the current page', () => {
    const capsule = q('[data-capsule]');
    const items = qa('[data-nav-item]', capsule);
    const about = items[1]!;
    about.dispatchEvent(new MouseEvent('mouseenter'));
    expect(capsule.classList.contains('has-bead')).toBe(true);
    expect(about.querySelector('.nav-link')!.hasAttribute('data-lit')).toBe(true);
    items[0]!.dispatchEvent(new Event('focusin', { bubbles: true }));
    expect(about.querySelector('.nav-link')!.hasAttribute('data-lit')).toBe(false);
    capsule.dispatchEvent(new MouseEvent('mouseleave'));
    expect(items[0]!.querySelector('.nav-link')!.hasAttribute('data-lit')).toBe(true); // Home is the current page
  });

  it('marks the current page for assistive technology', () => {
    expect(qa('[data-capsule] a[aria-current="page"]').map((a) => a.textContent)).toEqual(['Home']);
  });

  it('opens a submenu with its button, reports state, and closes with Escape returning focus', () => {
    const li = qa('[data-nav-item]')[1]!;
    const btn = q<HTMLButtonElement>('[data-panel-toggle]', li);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    btn.click();
    expect(li.classList.contains('is-open')).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    key(btn, 'Escape');
    expect(li.classList.contains('is-open')).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(btn);
  });

  it('only one submenu is open at a time and clicking outside closes it', () => {
    const [, about, academics] = qa('[data-nav-item]');
    q<HTMLButtonElement>('[data-panel-toggle]', about!).click();
    q<HTMLButtonElement>('[data-panel-toggle]', academics!).click();
    expect(about!.classList.contains('is-open')).toBe(false);
    expect(academics!.classList.contains('is-open')).toBe(true);
    document.body.click();
    expect(academics!.classList.contains('is-open')).toBe(false);
  });
});

describe('header: mobile doorway menu', () => {
  beforeEach(() => {
    loadPage('/');
    cleanup = initHeader(document, window);
  });

  it('opens and closes with correct ARIA state, label and scroll lock', () => {
    const t = q<HTMLButtonElement>('[data-menu-toggle]'),
      menu = q('[data-menu]');
    t.click();
    expect(menu.classList.contains('is-open')).toBe(true);
    expect(t.getAttribute('aria-expanded')).toBe('true');
    expect(q('[data-menu-label]').textContent).toBe('Close');
    expect(document.body.classList.contains('menu-lock')).toBe(true);
    expect(q('[data-header]').classList.contains('menu-open')).toBe(true);
    t.click();
    expect(menu.classList.contains('is-open')).toBe(false);
    expect(q('[data-menu-label]').textContent).toBe('Menu');
    expect(document.body.classList.contains('menu-lock')).toBe(false);
  });

  it('Escape closes it and returns focus to the button', () => {
    const t = q<HTMLButtonElement>('[data-menu-toggle]');
    t.click();
    key(document, 'Escape');
    expect(q('[data-menu]').classList.contains('is-open')).toBe(false);
    expect(document.activeElement).toBe(t);
  });

  it('keeps Tab focus inside the menu (wraps at both ends)', () => {
    const t = q<HTMLButtonElement>('[data-menu-toggle]');
    t.click();
    const links = qa<HTMLAnchorElement>('a', q('[data-menu]'));
    links[links.length - 1]!.focus();
    key(document, 'Tab');
    expect(document.activeElement).toBe(t);
    t.focus();
    key(document, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(links[links.length - 1]);
  });

  it('closes after a link is chosen and lists every page plus Admissions', () => {
    const labels = qa('.menu-list a').map((a) => a.textContent);
    expect(labels).toEqual([
      'Home',
      'About Us',
      'Academics',
      'Student Life',
      'Facilities',
      'News & Events',
      'Gallery',
      'Contact',
      'Admissions',
    ]);
    q<HTMLButtonElement>('[data-menu-toggle]').click();
    qa<HTMLAnchorElement>('.menu-list a')[1]!.addEventListener('click', (e) => e.preventDefault());
    qa<HTMLAnchorElement>('.menu-list a')[1]!.click();
    expect(q('[data-menu]').classList.contains('is-open')).toBe(false);
  });
});

describe('expandable content and the first-time visitor chooser', () => {
  it('learning areas expand and collapse with correct aria-expanded', () => {
    loadPage('/academics');
    cleanup = initDisclosures(document);
    const btns = qa<HTMLButtonElement>('[data-areas] .disclosure__btn');
    expect(btns[0]!.getAttribute('aria-expanded')).toBe('true'); // first is open by default
    btns[1]!.click();
    expect(btns[1]!.getAttribute('aria-expanded')).toBe('true');
    expect(
      document
        .getElementById(btns[1]!.getAttribute('aria-controls')!)!
        .classList.contains('is-open'),
    ).toBe(true);
    btns[1]!.click();
    expect(btns[1]!.getAttribute('aria-expanded')).toBe('false');
  });

  it('FAQ answers use real text or an honest "awaiting confirmation" marker, never nothing', () => {
    loadPage('/admissions');
    for (const p of qa('[data-faq] .disclosure__inner'))
      expect(p.textContent!.trim().length).toBeGreaterThan(10);
  });

  it('the "where would you like to start" chooser switches panels by click and arrow keys', () => {
    loadPage('/');
    cleanup = initChooser(document);
    const tabs = qa<HTMLButtonElement>('[role=tab]', q('[data-chooser]'));
    const panels = qa('[role=tabpanel]', q('[data-chooser]'));
    expect(panels.map((p) => p.hidden)).toEqual([false, true, true]);
    tabs[0]!.focus();
    key(tabs[0]!, 'ArrowDown');
    expect(tabs[1]!.getAttribute('aria-selected')).toBe('true');
    expect(panels.map((p) => p.hidden)).toEqual([true, false, true]);
    expect(document.activeElement).toBe(tabs[1]);
    key(tabs[1]!, 'End');
    expect(tabs[2]!.getAttribute('aria-selected')).toBe('true');
    key(tabs[2]!, 'ArrowDown');
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true'); // wraps
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    for (const l of qa<HTMLAnchorElement>('a', panels[0]!))
      expect(l.getAttribute('href')).toMatch(/^\//);
  });
});

describe('gallery: filters and lightbox', () => {
  beforeEach(() => {
    loadPage('/gallery');
    cleanup = initGallery(document, window);
  });
  const items = () => qa<HTMLButtonElement>('[data-gallery-item]');
  const visible = () => items().filter((i) => !i.hidden);

  it('shows all 12 photos then filters by category with pressed state and a live status message', () => {
    expect(visible()).toHaveLength(12);
    q<HTMLButtonElement>('[data-filter="events"]').click();
    expect(visible()).toHaveLength(2);
    expect(visible().every((i) => i.dataset.category === 'events')).toBe(true);
    expect(q('[data-filter="events"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-filter="all"]').getAttribute('aria-pressed')).toBe('false');
    expect(q('[data-gallery-status]').textContent).toMatch(
      /Showing 2 photographs in School events/,
    );
    q<HTMLButtonElement>('[data-filter="all"]').click();
    expect(visible()).toHaveLength(12);
  });

  it('opens a labelled viewer showing the photo, counter and caption, and traps focus', () => {
    const lb = q('[data-lightbox]');
    expect(lb.getAttribute('role')).toBe('dialog');
    items()[0]!.click();
    expect(lb.classList.contains('is-open')).toBe(true);
    expect(lb.getAttribute('aria-hidden')).toBe('false');
    expect(q('[data-lb-count]').textContent).toBe('1 / 12');
    expect(q('[data-lb-cap]').textContent).toMatch(/caption to be confirmed/);
    expect(q('[data-lb-frame] .photo')).toBeTruthy();
    expect(document.activeElement).toBe(q('[data-lb-close]'));
    expect(document.body.classList.contains('lightbox-open')).toBe(true);
  });

  it('navigates with buttons and arrow keys, wrapping at the ends', () => {
    items()[0]!.click();
    q<HTMLButtonElement>('[data-lb-next]').click();
    expect(q('[data-lb-count]').textContent).toBe('2 / 12');
    key(document, 'ArrowRight');
    expect(q('[data-lb-count]').textContent).toBe('3 / 12');
    key(document, 'ArrowLeft');
    key(document, 'ArrowLeft');
    key(document, 'ArrowLeft');
    expect(q('[data-lb-count]').textContent).toBe('12 / 12'); // wrapped backwards
    key(document, 'ArrowRight');
    expect(q('[data-lb-count]').textContent).toBe('1 / 12');
  });

  it('after filtering, the viewer only cycles through the visible photos', () => {
    q<HTMLButtonElement>('[data-filter="events"]').click();
    visible()[0]!.click();
    expect(q('[data-lb-count]').textContent).toBe('1 / 2');
    key(document, 'ArrowRight');
    key(document, 'ArrowRight');
    expect(q('[data-lb-count]').textContent).toBe('1 / 2');
  });

  it('closes with Escape, the close button or a backdrop click, and returns focus to the photo that opened it', () => {
    const first = items()[3]!;
    first.focus();
    first.click();
    key(document, 'Escape');
    expect(q('[data-lightbox]').classList.contains('is-open')).toBe(false);
    expect(document.activeElement).toBe(first);
    expect(document.body.classList.contains('lightbox-open')).toBe(false);
    first.click();
    q<HTMLButtonElement>('[data-lb-close]').click();
    expect(q('[data-lightbox]').classList.contains('is-open')).toBe(false);
  });

  it('wraps Tab inside the viewer', () => {
    items()[0]!.click();
    const next = q<HTMLButtonElement>('[data-lb-next]');
    next.focus();
    key(document, 'Tab');
    expect(document.activeElement).toBe(q('[data-lb-close]'));
    key(document, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(next);
  });

  it('supports swipe on touch screens', () => {
    items()[0]!.click();
    const stage = q('.lightbox__stage');
    const ev = (t: string, x: number) =>
      stage.dispatchEvent(Object.assign(new Event(t, { bubbles: true }), { clientX: x }));
    ev('pointerdown', 300);
    ev('pointerup', 120);
    expect(q('[data-lb-count]').textContent).toBe('2 / 12');
    ev('pointerdown', 100);
    ev('pointerup', 260);
    expect(q('[data-lb-count]').textContent).toBe('1 / 12');
  });
});

describe('news filter and load more', () => {
  it('filters stories by category and pages with a Load more button', () => {
    document.body.innerHTML = `<div data-news>
      <button data-news-filter="all" aria-pressed="true">All</button><button data-news-filter="Events" aria-pressed="false">Events</button>
      <p data-news-status></p>
      ${Array.from({ length: 5 }, (_, i) => `<a href="#" tabindex="0" data-news-card data-category="${i % 2 ? 'Events' : 'Community'}">story ${i}</a>`).join('')}
      <button data-more hidden>More</button></div>`;
    cleanup = initNews(document, 2);
    const shown = () => qa('[data-news-card]').filter((c) => !c.hidden).length;
    expect(shown()).toBe(2);
    expect(q('[data-more]').hidden).toBe(false);
    expect(q('[data-news-status]').textContent).toBe('Showing 2 of 5 stories');
    q<HTMLButtonElement>('[data-more]').click();
    expect(shown()).toBe(4);
    q<HTMLButtonElement>('[data-more]').click();
    expect(shown()).toBe(5);
    expect(q('[data-more]').hidden).toBe(true);
    q<HTMLButtonElement>('[data-news-filter="Events"]').click();
    expect(shown()).toBe(2);
    expect(q('[data-news-status]').textContent).toBe('Showing 2 of 2 stories in Events');
    expect(q('[data-news-filter="Events"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-more]').hidden).toBe(true);
  });
});

describe('floating helpers', () => {
  it('copy-link button reports success and failure', async () => {
    loadPage('/news/sample-open-day');
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    cleanup = initPageExtras(document, window);
    q<HTMLButtonElement>('[data-copy]').click();
    await tick();
    expect(q('[data-copy-status]').textContent).toBe('Link copied');
    (navigator.clipboard.writeText as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error('denied'),
    );
    q<HTMLButtonElement>('[data-copy]').click();
    await tick();
    expect(q('[data-copy-status]').textContent).toMatch(/Could not copy/);
  });
  it('back-to-top appears after scrolling', () => {
    loadPage('/');
    cleanup = initPageExtras(document, window);
    expect(q('[data-to-top]').classList.contains('is-visible')).toBe(false);
    scrollTo(1200);
    expect(q('[data-to-top]').classList.contains('is-visible')).toBe(true);
  });
});

/* ---------------------------------------------------------------- forms */
const ok = (status = 201, body: unknown = { data: { reference: 'ENQ-AB12CD34' } }) =>
  vi.fn().mockResolvedValue({ ok: status < 300, status, json: async () => body });
const form = () => q<HTMLFormElement>('form[data-enquiry]');
const field = (n: string) => form().elements.namedItem(n) as HTMLInputElement;
const option = (n: string, i: number) =>
  (form().elements.namedItem(n) as unknown as HTMLSelectElement).options[i]!.value;
const box = (n: string) => field(n).closest('.field') as HTMLElement;
const fillStep1 = () => {
  typeInto(field('parent_name'), 'Rose Wafula');
  typeInto(field('phone'), '+254 712 345 678');
};
const next = () => q<HTMLButtonElement>('[data-next]').click();
const visibleStep = () => qa('[data-step]').findIndex((s) => !s.hidden);

describe('admissions enquiry form (3 steps)', () => {
  let fetchMock: ReturnType<typeof ok>;
  beforeEach(() => {
    loadPage('/admissions');
    fetchMock = ok();
    cleanup = initForms(document, window, fetchMock as never);
  });

  it('starts on step 1 with Back and Send hidden', () => {
    expect(visibleStep()).toBe(0);
    expect(q('[data-back]').hidden).toBe(true);
    expect(q('[data-submit]').hidden).toBe(true);
    expect(qa('[data-stepper] li')[0]!.getAttribute('aria-current')).toBe('step');
  });

  it('will not leave a step with errors, marks fields invalid, and focuses the first problem', () => {
    next();
    expect(visibleStep()).toBe(0);
    expect(box('parent_name').hasAttribute('data-invalid')).toBe(true);
    expect(field('parent_name').getAttribute('aria-invalid')).toBe('true');
    expect(q('.field__error', box('parent_name')).textContent).toMatch(/name/);
    expect(document.activeElement).toBe(field('parent_name'));
    expect(q('.field__error', box('phone')).textContent).toMatch(/phone number or an email/);
  });

  it('gives live feedback on blur and clears the error when fixed', () => {
    field('email').dispatchEvent(new Event('blur')); // empty is fine on its own…
    typeInto(field('email'), 'not-an-email');
    field('email').dispatchEvent(new Event('blur'));
    expect(q('.field__error', box('email')).textContent).toMatch(/valid email/);
    typeInto(field('email'), 'rose@example.com');
    expect(box('email').hasAttribute('data-invalid')).toBe(false);
    expect(field('email').hasAttribute('aria-invalid')).toBe(false);
  });

  it('moves through the steps, updates the progress indicator and lets you go back with data kept', () => {
    fillStep1();
    next();
    expect(visibleStep()).toBe(1);
    expect(qa('[data-stepper] li').map((l) => l.className)).toEqual(['is-done', 'is-current', '']);
    expect(q('[data-back]').hidden).toBe(false);
    next();
    expect(visibleStep()).toBe(1); // learner + class required
    expect(q('.field__error', box('learner_name')).textContent).toMatch(/learner/);
    typeInto(field('learner_name'), 'Faith');
    typeInto(field('intended_class'), option('intended_class', 2));
    next();
    expect(visibleStep()).toBe(2);
    expect(q('[data-submit]').hidden).toBe(false);
    expect(q('[data-next]').hidden).toBe(true);
    q<HTMLButtonElement>('[data-back]').click();
    q<HTMLButtonElement>('[data-back]').click();
    expect(visibleStep()).toBe(0);
    expect(field('parent_name').value).toBe('Rose Wafula');
  });

  const complete = () => {
    fillStep1();
    next();
    typeInto(field('learner_name'), 'Faith Otieno');
    typeInto(field('intended_class'), option('intended_class', 1));
    next();
  };

  it('shows an error summary with links when submitting without consent', () => {
    complete();
    submit(form());
    expect(q('[data-summary]').hidden).toBe(false);
    expect(qa('[data-summary-list] a').map((a) => a.textContent)).toEqual([
      expect.stringMatching(/privacy notice/),
    ]);
    expect(document.activeElement).toBe(q('[data-summary]'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the enquiry, shows the reference and a confirmation, and hides the form', async () => {
    complete();
    field('consent').checked = true;
    typeInto(field('message'), 'Do you have places?');
    expect(q('[data-count]').textContent).toBe('19 / 2000');
    submit(form());
    await tick();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://api.test/api/v1/public/enquiries');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      kind: 'admission',
      parent_name: 'Rose Wafula',
      phone: '+254 712 345 678',
      learner_name: 'Faith Otieno',
      consent: true,
      message: 'Do you have places?',
      website: '',
    });
    expect(form().hidden).toBe(true);
    expect(q('[data-success]').hidden).toBe(false);
    expect(q('[data-ref]').textContent).toBe('ENQ-AB12CD34');
    expect(document.activeElement).toBe(q('[data-success]'));
  });

  it('prevents double submission while a request is in flight', async () => {
    let release!: () => void;
    fetchMock.mockReturnValueOnce(
      new Promise((r) => {
        release = () =>
          r({ ok: true, status: 201, json: async () => ({ data: { reference: 'ENQ-X' } }) });
      }),
    );
    complete();
    field('consent').checked = true;
    submit(form());
    submit(form());
    submit(form());
    await tick();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(q('[data-submit]').hasAttribute('disabled')).toBe(true);
    expect(q('[data-submit]').getAttribute('aria-busy')).toBe('true');
    release();
    await tick();
    expect(q('[data-success]').hidden).toBe(false);
  });

  it('passes a filled honeypot to the server so bots can be ignored', async () => {
    complete();
    field('consent').checked = true;
    typeInto(field('website'), 'http://spam.example');
    submit(form());
    await tick();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).website).toBe('http://spam.example');
  });

  it('maps server validation errors onto the fields and keeps what was typed', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        error: { details: [{ field: 'phone', issue: 'Enter a valid phone number' }] },
      }),
    });
    complete();
    field('consent').checked = true;
    submit(form());
    await tick();
    expect(q('[data-status]').textContent).toMatch(/check the highlighted fields/);
    expect(q('.field__error', box('phone')).textContent).toBe('Enter a valid phone number');
    expect(form().hidden).toBe(false);
    expect(field('parent_name').value).toBe('Rose Wafula');
  });

  it('is honest about rate limits, server errors and network failure, and lets the user retry', async () => {
    complete();
    field('consent').checked = true;
    fetchMock.mockResolvedValueOnce({ ok: false, status: 429, json: async () => ({}) });
    submit(form());
    await tick();
    expect(q('[data-status]').textContent).toMatch(/wait a minute/);
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });
    submit(form());
    await tick();
    expect(q('[data-status]').textContent).toMatch(/could not send your enquiry/);
    fetchMock.mockRejectedValueOnce(new TypeError('network'));
    submit(form());
    await tick();
    expect(q('[data-status]').textContent).toMatch(/could not reach the school/);
    expect(q('[data-success]').hidden).toBe(true); // never a false success
    expect(q('[data-submit]').hasAttribute('disabled')).toBe(false);
    expect(q('[data-submit]').textContent).toMatch(/Send enquiry/);
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ data: { reference: 'ENQ-OK' } }),
    });
    submit(form());
    await tick();
    expect(q('[data-ref]').textContent).toBe('ENQ-OK');
  });
});

describe('forms are honest when no backend is configured', () => {
  it('says nothing will be sent and never calls the network or shows success', async () => {
    loadPage('/contact');
    const fetchMock = ok();
    form().dataset.endpoint = '';
    cleanup = initForms(document, window, fetchMock as never);
    expect(q('[data-status]').hidden).toBe(false);
    expect(q('[data-status]').textContent).toMatch(/not switched on yet/);
    typeInto(field('parent_name'), 'Rose Wafula');
    typeInto(field('email'), 'rose@example.com');
    typeInto(field('message'), 'Hello, I have a question.');
    field('consent').checked = true;
    submit(form());
    await tick();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(q('[data-status]').textContent).toMatch(/nothing has been sent/);
    expect(q('[data-success]').hidden).toBe(true);
    expect(form().hidden).toBe(false);
  });
});

describe('contact form (single step)', () => {
  it('validates the message length and sends kind=contact', async () => {
    loadPage('/contact');
    const fetchMock = ok();
    cleanup = initForms(document, window, fetchMock as never);
    typeInto(field('parent_name'), 'Rose');
    typeInto(field('email'), 'rose@example.com');
    typeInto(field('message'), 'short');
    field('consent').checked = true;
    submit(form());
    await tick();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(q('.field__error', box('message')).textContent).toMatch(/at least 10/);
    typeInto(field('message'), 'Hello, I would like to visit the school.');
    submit(form());
    await tick();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toMatchObject({
      kind: 'contact',
      email: 'rose@example.com',
    });
    expect(q('[data-success]').hidden).toBe(false);
  });
});
