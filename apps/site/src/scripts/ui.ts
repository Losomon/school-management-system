/**
 * Interaction layer (no animation library). Every function takes the document it should work on and returns a
 * cleanup function, so it can be re-run after each page transition and unit-tested in jsdom.
 */
import {
  ADMISSION_STEPS,
  toPayload,
  validate,
  validateField,
  type EnquiryValues,
} from '../lib/validation';

type Cleanup = () => void;
const $ = <T extends Element = HTMLElement>(root: ParentNode, sel: string) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(root: ParentNode, sel: string) =>
  Array.from(root.querySelectorAll<T>(sel));
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])';

function on(
  el: EventTarget | null | undefined,
  type: string,
  fn: (e: Event) => void,
  opts?: AddEventListenerOptions,
): Cleanup {
  if (!el) return () => {};
  el.addEventListener(type, fn, opts);
  return () => el.removeEventListener(type, fn, opts);
}
const all =
  (fns: Cleanup[]): Cleanup =>
  () =>
    fns.forEach((f) => f());

/* ------------------------------------------------------------------ header + menu */
export function initHeader(doc: Document, win: Window): Cleanup {
  const header = $(doc, '[data-header]');
  if (!header) return () => {};
  const cleanups: Cleanup[] = [];
  const transparent = header.dataset.transparent === 'true';
  const progress = $(header, '[data-progress]');
  let lastY = win.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = win.scrollY;
    header.classList.toggle('is-solid', !transparent || y > 40);
    const menuOpen = header.classList.contains('menu-open');
    if (!menuOpen && y > 260 && y > lastY + 6 && !header.contains(doc.activeElement))
      header.classList.add('is-hidden');
    else if (y < lastY - 6 || y <= 260) header.classList.remove('is-hidden');
    lastY = y;
    const max = doc.documentElement.scrollHeight - win.innerHeight;
    progress?.style.setProperty('--p', String(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0));
  };
  cleanups.push(
    on(
      win,
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          win.requestAnimationFrame(update);
        }
      },
      { passive: true },
    ),
  );
  update();

  /* sliding gold bead under the hovered / focused / current link */
  const capsule = $(doc, '[data-capsule]');
  if (capsule) {
    const bead = $(capsule, '[data-bead]');
    const items = $$(capsule, '[data-nav-item]');
    const current = items.find((li) => li.querySelector('a[aria-current="page"]')) ?? null;
    const place = (li: HTMLElement | null) => {
      items.forEach((i) =>
        $$(i, '.nav-link').forEach((a) => a.toggleAttribute('data-lit', i === li)),
      );
      if (!li || !bead) return capsule.classList.remove('has-bead');
      const c = capsule.getBoundingClientRect(),
        r = li.getBoundingClientRect();
      bead.style.setProperty('--x', `${r.left - c.left}px`);
      bead.style.setProperty('--w', `${r.width}px`);
      capsule.classList.add('has-bead');
    };
    items.forEach((li) => {
      cleanups.push(
        on(li, 'mouseenter', () => place(li)),
        on(li, 'focusin', () => place(li)),
      );
    });
    cleanups.push(
      on(capsule, 'mouseleave', () => place(current)),
      on(capsule, 'focusout', (e) => {
        if (!capsule.contains((e as FocusEvent).relatedTarget as Node)) place(current);
      }),
    );
    cleanups.push(on(win, 'resize', () => place(current)));
    place(current);

    /* dropdown "window" panels: click/keyboard toggles, hover opens, Escape closes */
    let timer: number | undefined;
    const close = (li: HTMLElement, refocus = false) => {
      li.classList.remove('is-open');
      const b = $(li, '[data-panel-toggle]');
      b?.setAttribute('aria-expanded', 'false');
      if (refocus) b?.focus();
    };
    const open = (li: HTMLElement) => {
      items.filter((i) => i !== li).forEach((i) => close(i));
      li.classList.add('is-open');
      $(li, '[data-panel-toggle]')?.setAttribute('aria-expanded', 'true');
    };
    items
      .filter((li) => $(li, '[data-panel]'))
      .forEach((li) => {
        const toggle = $(li, '[data-panel-toggle]')!;
        cleanups.push(
          on(toggle, 'click', () => (li.classList.contains('is-open') ? close(li) : open(li))),
          on(li, 'mouseenter', () => {
            win.clearTimeout(timer);
            timer = win.setTimeout(() => open(li), 90);
          }),
          on(li, 'mouseleave', () => {
            win.clearTimeout(timer);
            timer = win.setTimeout(() => close(li), 200);
          }),
          on(li, 'focusout', (e) => {
            if (!li.contains((e as FocusEvent).relatedTarget as Node)) close(li);
          }),
          on(li, 'keydown', (e) => {
            if ((e as KeyboardEvent).key === 'Escape' && li.classList.contains('is-open')) {
              e.stopPropagation();
              close(li, true);
            }
          }),
        );
      });
    cleanups.push(
      on(doc, 'click', (e) => {
        items.forEach((li) => {
          if (!li.contains(e.target as Node)) close(li);
        });
      }),
    );
  }

  cleanups.push(initMenu(doc, win, header));
  return all(cleanups);
}

function initMenu(doc: Document, win: Window, header: HTMLElement): Cleanup {
  const toggle = $<HTMLButtonElement>(doc, '[data-menu-toggle]');
  const menu = $(doc, '[data-menu]');
  if (!toggle || !menu) return () => {};
  const label = $(toggle, '[data-menu-label]');
  const set = (openIt: boolean) => {
    menu.classList.toggle('is-open', openIt);
    header.classList.toggle('menu-open', openIt);
    doc.body.classList.toggle('menu-lock', openIt);
    toggle.setAttribute('aria-expanded', String(openIt));
    if (label) label.textContent = openIt ? 'Close' : 'Menu';
    if (openIt) win.setTimeout(() => $<HTMLElement>(menu, 'a')?.focus(), 60);
    else toggle.focus({ preventScroll: true });
  };
  const isOpen = () => menu.classList.contains('is-open');
  const keydown = (e: Event) => {
    const k = e as KeyboardEvent;
    if (!isOpen()) return;
    if (k.key === 'Escape') return set(false);
    if (k.key !== 'Tab') return;
    const f = [toggle, ...$$(menu, FOCUSABLE)];
    const first = f[0]!,
      last = f[f.length - 1]!;
    if (k.shiftKey && doc.activeElement === first) {
      k.preventDefault();
      last.focus();
    } else if (!k.shiftKey && doc.activeElement === last) {
      k.preventDefault();
      first.focus();
    }
  };
  return all([
    on(toggle, 'click', () => set(!isOpen())),
    on(doc, 'keydown', keydown),
    on(menu, 'click', (e) => {
      if ((e.target as HTMLElement).closest('a')) {
        menu.classList.remove('is-open');
        header.classList.remove('menu-open');
        doc.body.classList.remove('menu-lock');
        toggle.setAttribute('aria-expanded', 'false');
        if (label) label.textContent = 'Menu';
      }
    }),
    on(win, 'resize', () => {
      if (isOpen() && win.innerWidth >= 1024) set(false);
    }),
    () => {
      doc.body.classList.remove('menu-lock');
    },
  ]);
}

/* ------------------------------------------------------------------ small widgets */
export function initDisclosures(doc: Document): Cleanup {
  return all(
    $$(doc, '[data-disclosure]').map((d) => {
      const btn = $<HTMLButtonElement>(d, '.disclosure__btn')!;
      const panel = $(d, '.disclosure__panel')!;
      return on(btn, 'click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        panel.classList.toggle('is-open', open);
      });
    }),
  );
}

export function initChooser(doc: Document): Cleanup {
  return all(
    $$(doc, '[data-chooser]').map((root) => {
      const tabs = $$<HTMLButtonElement>(root, '[role="tab"]');
      const panels = $$(root, '[role="tabpanel"]');
      const select = (i: number, focus = false) => {
        tabs.forEach((t, n) => {
          t.setAttribute('aria-selected', String(n === i));
          t.tabIndex = n === i ? 0 : -1;
        });
        panels.forEach((p, n) => {
          p.hidden = n !== i;
        });
        if (focus) tabs[i]!.focus();
      };
      return all(
        tabs.map((t, i) =>
          all([
            on(t, 'click', () => select(i)),
            on(t, 'keydown', (e) => {
              const k = (e as KeyboardEvent).key;
              const to = {
                ArrowDown: (i + 1) % tabs.length,
                ArrowRight: (i + 1) % tabs.length,
                ArrowUp: (i - 1 + tabs.length) % tabs.length,
                ArrowLeft: (i - 1 + tabs.length) % tabs.length,
                Home: 0,
                End: tabs.length - 1,
              }[k as 'ArrowDown'];
              if (to !== undefined) {
                e.preventDefault();
                select(to, true);
              }
            }),
          ]),
        ),
      );
    }),
  );
}

export function initPageExtras(doc: Document, win: Window): Cleanup {
  const toTop = $(doc, '[data-to-top]');
  const cta = $(doc, '[data-mobile-cta]');
  const bar = $(doc, '[data-reading]');
  const footer = $(doc, '[data-footer]');
  const form = $(doc, '[data-enquiry-wrap]');
  const update = () => {
    const y = win.scrollY;
    toTop?.classList.toggle('is-visible', y > 700);
    // hide the floating enquiry button near the footer or when the form itself is on screen
    const nearFooter = footer ? footer.getBoundingClientRect().top < win.innerHeight : false;
    const formVisible = form
      ? form.getBoundingClientRect().top < win.innerHeight &&
        form.getBoundingClientRect().bottom > 0
      : false;
    cta?.classList.toggle('is-visible', y > 900 && !nearFooter && !formVisible);
    if (bar) {
      const article = $(doc, '[data-article]');
      if (article) {
        const r = article.getBoundingClientRect();
        bar.style.setProperty(
          '--p',
          String(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - win.innerHeight * 0.6)))),
        );
      }
    }
  };
  const copy = $$<HTMLButtonElement>(doc, '[data-copy]').map((b) =>
    on(b, 'click', async () => {
      const status = $(doc, '[data-copy-status]');
      try {
        await win.navigator.clipboard.writeText(b.dataset.copy ?? win.location.href);
        if (status) status.textContent = 'Link copied';
        b.textContent = 'Copied ✓';
        win.setTimeout(() => {
          b.textContent = 'Copy link';
        }, 2000);
      } catch {
        if (status)
          status.textContent = 'Could not copy. Please copy the address from your browser.';
      }
    }),
  );
  update();
  return all([
    on(win, 'scroll', update, { passive: true }),
    on(toTop, 'click', () => win.scrollTo({ top: 0, behavior: 'smooth' })),
    ...copy,
  ]);
}

/* motto words (non-animated fallback: when motion is reduced, show everything lit) */
export function litMotto(doc: Document) {
  $$(doc, '[data-word]').forEach((w) => w.classList.add('is-lit'));
}

/* ------------------------------------------------------------------ gallery + lightbox */
export function initGallery(doc: Document, _win: Window): Cleanup {
  const root = $(doc, '[data-gallery]');
  const lb = $(doc, '[data-lightbox]');
  if (!root || !lb) return () => {};
  const items = $$<HTMLButtonElement>(root, '[data-gallery-item]');
  const chips = $$<HTMLButtonElement>(root, '[data-filter]');
  const status = $(root, '[data-gallery-status]');
  const frame = $(lb, '[data-lb-frame]')!,
    cap = $(lb, '[data-lb-cap]')!,
    count = $(lb, '[data-lb-count]')!;
  const label = (id: string) =>
    chips.find((c) => c.dataset.filter === id)?.firstChild?.textContent ?? id;
  let current = 0,
    opener: HTMLElement | null = null;
  const visible = () => items.filter((i) => !i.hidden);

  const filter = (id: string) => {
    doc.dispatchEvent(new CustomEvent('gva:before-filter'));
    items.forEach((i) => {
      i.hidden = id !== 'all' && i.dataset.category !== id;
    });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === id)));
    if (status)
      status.textContent = `Showing ${visible().length} photograph${visible().length === 1 ? '' : 's'}${id === 'all' ? '' : ` in ${label(id)}`}`;
    doc.dispatchEvent(new CustomEvent('gva:after-filter', { detail: { items: visible() } }));
  };
  const show = (i: number) => {
    const v = visible();
    current = (i + v.length) % v.length;
    const item = v[current]!;
    const photo = item.querySelector('.photo')?.cloneNode(true) as HTMLElement | null;
    frame.replaceChildren(...(photo ? [photo] : []));
    photo?.classList.add('is-switching');
    cap.textContent = item.dataset.caption ?? '';
    count.textContent = `${current + 1} / ${v.length}`;
  };
  const openAt = (item: HTMLElement) => {
    opener = item;
    show(visible().indexOf(item as HTMLButtonElement));
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('lightbox-open');
    $<HTMLElement>(lb, '[data-lb-close]')?.focus();
  };
  const close = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('lightbox-open');
    opener?.focus();
  };
  const isOpen = () => lb.classList.contains('is-open');

  const keydown = (e: Event) => {
    const k = e as KeyboardEvent;
    if (!isOpen()) return;
    if (k.key === 'Escape') close();
    else if (k.key === 'ArrowRight') show(current + 1);
    else if (k.key === 'ArrowLeft') show(current - 1);
    else if (k.key === 'Tab') {
      const f = $$(lb, FOCUSABLE);
      const first = f[0]!,
        last = f[f.length - 1]!;
      if (k.shiftKey && doc.activeElement === first) {
        k.preventDefault();
        last.focus();
      } else if (!k.shiftKey && doc.activeElement === last) {
        k.preventDefault();
        first.focus();
      }
    }
  };
  let startX = 0;
  const stage = $(lb, '.lightbox__stage');
  return all([
    ...chips.map((c) => on(c, 'click', () => filter(c.dataset.filter ?? 'all'))),
    ...items.map((i) => on(i, 'click', () => openAt(i))),
    on($(lb, '[data-lb-close]'), 'click', close),
    on($(lb, '[data-lb-prev]'), 'click', () => show(current - 1)),
    on($(lb, '[data-lb-next]'), 'click', () => show(current + 1)),
    on(doc, 'keydown', keydown),
    on(stage, 'pointerdown', (e) => {
      startX = (e as PointerEvent).clientX;
    }),
    on(stage, 'pointerup', (e) => {
      const dx = (e as PointerEvent).clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    }),
    on(lb, 'click', (e) => {
      if ((e.target as HTMLElement).classList.contains('lightbox__stage')) close();
    }),
    () => {
      doc.body.classList.remove('lightbox-open');
    },
  ]);
}

/* draggable film strip */
export function initFilmstrip(doc: Document): Cleanup {
  return all(
    $$(doc, '[data-filmstrip]').map((el) => {
      let down = false,
        sx = 0,
        sl = 0,
        moved = false;
      return all([
        on(el, 'pointerdown', (e) => {
          if ((e as PointerEvent).pointerType === 'touch') return;
          down = true;
          moved = false;
          sx = (e as PointerEvent).clientX;
          sl = el.scrollLeft;
          el.classList.add('is-dragging');
        }),
        on(el, 'pointermove', (e) => {
          if (!down) return;
          const dx = (e as PointerEvent).clientX - sx;
          if (Math.abs(dx) > 4) moved = true;
          el.scrollLeft = sl - dx;
        }),
        on(doc, 'pointerup', () => {
          down = false;
          el.classList.remove('is-dragging');
          void moved;
        }),
        on(el, 'keydown', (e) => {
          const k = (e as KeyboardEvent).key;
          if (k === 'ArrowRight') el.scrollBy({ left: 320, behavior: 'smooth' });
          if (k === 'ArrowLeft') el.scrollBy({ left: -320, behavior: 'smooth' });
        }),
      ]);
    }),
  );
}

/* ------------------------------------------------------------------ news filter + load more */
export function initNews(doc: Document, pageSize = 6): Cleanup {
  const root = $(doc, '[data-news]');
  if (!root) return () => {};
  const cards = $$(root, '[data-news-card]:not([data-featured])');
  const chips = $$<HTMLButtonElement>(root, '[data-news-filter]');
  const more = $<HTMLButtonElement>(root, '[data-more]');
  const status = $(root, '[data-news-status]');
  let cat = 'all',
    shown = pageSize;
  const render = () => {
    const matching = cards.filter((c) => cat === 'all' || c.dataset.category === cat);
    cards.forEach((c) => {
      c.hidden = true;
    });
    matching.slice(0, shown).forEach((c) => {
      c.hidden = false;
    });
    if (more) more.hidden = matching.length <= shown;
    if (status)
      status.textContent = `Showing ${Math.min(shown, matching.length)} of ${matching.length} stories${cat === 'all' ? '' : ` in ${cat}`}`;
  };
  render();
  return all([
    ...chips.map((c) =>
      on(c, 'click', () => {
        cat = c.dataset.newsFilter ?? 'all';
        shown = pageSize;
        chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
        render();
      }),
    ),
    on(more, 'click', () => {
      shown += pageSize;
      render();
      const first = cards.filter((c) => !c.hidden)[shown - pageSize];
      first?.focus();
    }),
  ]);
}

/* ------------------------------------------------------------------ enquiry forms */
type FetchLike = (
  url: string,
  init: RequestInit,
) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>;
const FIELD_NAMES = [
  'parent_name',
  'phone',
  'email',
  'learner_name',
  'intended_class',
  'message',
  'consent',
] as const;

export function initForms(
  doc: Document,
  win: Window,
  fetchImpl: FetchLike = (u, i) => win.fetch(u, i),
): Cleanup {
  return all(
    $$<HTMLFormElement>(doc, 'form[data-enquiry]').map((form) => {
      const kind = (form.dataset.kind as 'admission' | 'contact') ?? 'contact';
      const endpoint = form.dataset.endpoint ?? '';
      const steps = $$(form, '[data-step]');
      const stepper = $$(form, '[data-stepper] li');
      const back = $<HTMLButtonElement>(form, '[data-back]'),
        next = $<HTMLButtonElement>(form, '[data-next]'),
        submit = $<HTMLButtonElement>(form, '[data-submit]');
      const summary = $(form, '[data-summary]')!,
        list = $(form, '[data-summary-list]')!,
        status = $(form, '[data-status]')!;
      const wrap = form.closest('[data-enquiry-wrap]') as HTMLElement | null;
      const success = wrap ? $(wrap, '[data-success]') : null;
      const count = $(form, '[data-count]');
      const touched = new Set<string>();
      let step = 0,
        busy = false;

      const el = (n: string) => form.elements.namedItem(n) as HTMLInputElement | null;
      const values = (): EnquiryValues => ({
        kind,
        parent_name: el('parent_name')?.value ?? '',
        phone: el('phone')?.value ?? '',
        email: el('email')?.value ?? '',
        learner_name: el('learner_name')?.value ?? '',
        intended_class: el('intended_class')?.value ?? '',
        message: el('message')?.value ?? '',
        consent: !!el('consent')?.checked,
      });
      const fieldBox = (n: string) => el(n)?.closest('.field') as HTMLElement | null;
      const errEl = (n: string) => fieldBox(n)?.querySelector<HTMLElement>('.field__error') ?? null;
      const setError = (n: string, msg: string | null) => {
        const box = fieldBox(n),
          input = el(n),
          p = errEl(n);
        if (!box || !input) return;
        if (msg) {
          box.setAttribute('data-invalid', '');
          box.classList.remove('is-valid');
          input.setAttribute('aria-invalid', 'true');
          if (p) p.textContent = msg;
        } else {
          box.removeAttribute('data-invalid');
          input.removeAttribute('aria-invalid');
          if (p) p.textContent = '';
          if (touched.has(n) && input.value) box.classList.add('is-valid');
        }
      };
      const checkField = (n: keyof EnquiryValues) => setError(n, validateField(n, values()));
      const showStatus = (text: string, tone: 'error' | 'info') => {
        status.hidden = false;
        status.className = `form-status form-status--${tone}`;
        status.textContent = text;
      };

      const go = (n: number, focus = true) => {
        step = Math.max(0, Math.min(steps.length - 1, n));
        steps.forEach((s, i) => {
          s.hidden = i !== step;
        });
        stepper.forEach((li, i) => {
          li.classList.toggle('is-current', i === step);
          li.classList.toggle('is-done', i < step);
          if (i === step) li.setAttribute('aria-current', 'step');
          else li.removeAttribute('aria-current');
        });
        const last = step === steps.length - 1;
        if (back) back.hidden = step === 0;
        if (next) next.hidden = last;
        if (submit) submit.hidden = !last;
        if (focus) $<HTMLElement>(steps[step]!, 'input,select,textarea')?.focus();
      };
      const stepFields = (i: number) =>
        kind === 'admission' ? ADMISSION_STEPS[i]! : ADMISSION_STEPS.flat();

      const handlers: Cleanup[] = [];
      $$<HTMLInputElement>(form, 'input,select,textarea').forEach((input) => {
        const n = input.name as keyof EnquiryValues;
        if (!n || n === ('website' as string)) return;
        handlers.push(
          on(input, 'blur', () => {
            touched.add(n);
            checkField(n);
            if (n === 'phone' || n === 'email') {
              checkField('phone');
              checkField('email');
            }
          }),
          on(input, 'input', () => {
            if (touched.has(n) || fieldBox(n)?.hasAttribute('data-invalid')) checkField(n);
            if (n === 'message' && count) count.textContent = `${input.value.length} / 2000`;
          }),
          on(input, 'change', () => {
            touched.add(n);
            checkField(n);
          }),
        );
      });

      handlers.push(
        on(next, 'click', () => {
          const errs = validate(values(), stepFields(step) as (keyof EnquiryValues)[]);
          Object.keys(errs).forEach((k) => touched.add(k));
          stepFields(step).forEach((n) => setError(n, (errs as Record<string, string>)[n] ?? null));
          const first = Object.keys(errs)[0];
          if (first) return void el(first)?.focus();
          go(step + 1);
        }),
      );
      handlers.push(on(back, 'click', () => go(step - 1)));

      const mapServerErrors = (details: { field: string; issue: string }[] | undefined) => {
        let any = false;
        (details ?? []).forEach((d) => {
          const n = d.field.split('.').pop() ?? '';
          if (el(n)) {
            setError(n, d.issue);
            any = true;
          }
        });
        return any;
      };

      handlers.push(
        on(form, 'submit', async (e) => {
          e.preventDefault();
          if (busy) return;
          status.hidden = true;
          const errs = validate(values());
          Object.keys(errs).forEach((k) => touched.add(k));
          FIELD_NAMES.forEach((n) => setError(n, errs[n] ?? null));
          const keys = Object.keys(errs) as (keyof EnquiryValues)[];
          if (keys.length) {
            list.replaceChildren(
              ...keys.map((k) => {
                const li = doc.createElement('li');
                const a = doc.createElement('a');
                a.href = `#${el(k)?.id ?? ''}`;
                a.textContent = errs[k]!;
                a.addEventListener('click', (ev) => {
                  ev.preventDefault();
                  const target = ADMISSION_STEPS.findIndex((s) => s.includes(k));
                  if (kind === 'admission' && target >= 0) go(target, false);
                  el(k)?.focus();
                });
                li.append(a);
                return li;
              }),
            );
            summary.hidden = false;
            if (kind === 'admission')
              go(
                Math.min(
                  ...keys
                    .map((k) => ADMISSION_STEPS.findIndex((s) => s.includes(k)))
                    .filter((i) => i >= 0),
                ),
                false,
              );
            summary.focus();
            return;
          }
          summary.hidden = true;

          if (!endpoint) {
            const mail = form.dataset.contactHref;
            showStatus(
              `Online enquiries are not switched on yet, so nothing has been sent.${mail ? ' Please email the school instead.' : ' Please use the contact details on the Contact page.'}`,
              'info',
            );
            if (mail) {
              const a = doc.createElement('a');
              a.href = mail;
              a.textContent = ' Email the school';
              status.append(a);
            }
            return;
          }
          busy = true;
          submit?.setAttribute('aria-busy', 'true');
          if (submit) {
            submit.disabled = true;
            submit.dataset.label = submit.textContent ?? '';
            submit.textContent = 'Sending…';
          }
          const ctl = new AbortController();
          const timer = win.setTimeout(() => ctl.abort(), 12000);
          try {
            const res = await fetchImpl(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(toPayload(values(), el('website')?.value ?? '')),
              signal: ctl.signal,
            });
            const body = await res.json().catch(() => ({}));
            if (res.status === 201 || res.status === 202) {
              form.hidden = true;
              const ref = $(wrap ?? doc, '[data-ref]');
              if (ref) ref.textContent = body?.data?.reference ?? '';
              if (success) {
                success.hidden = false;
                success.focus();
                success.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
              }
            } else if (res.status === 400 && mapServerErrors(body?.error?.details)) {
              showStatus('Please check the highlighted fields and try again.', 'error');
            } else if (res.status === 429) {
              showStatus(
                'Too many messages were sent just now. Please wait a minute and try again.',
                'error',
              );
            } else {
              showStatus(
                'Sorry, we could not send your enquiry. Your details are still here: please try again, or contact the school directly.',
                'error',
              );
            }
          } catch {
            showStatus(
              'We could not reach the school’s system. Check your connection and try again, or contact the school directly.',
              'error',
            );
          } finally {
            win.clearTimeout(timer);
            busy = false;
            submit?.removeAttribute('aria-busy');
            if (submit) {
              submit.disabled = false;
              if (submit.dataset.label) submit.textContent = submit.dataset.label;
            }
          }
        }),
      );

      go(0, false);
      if (!endpoint)
        showStatus(
          'Online enquiries are not switched on yet. You can fill this in to see how it works, but nothing will be sent.',
          'info',
        );
      return all(handlers);
    }),
  );
}

export function initAll(doc: Document, win: Window): Cleanup {
  return all([
    initHeader(doc, win),
    initDisclosures(doc),
    initChooser(doc),
    initGallery(doc, win),
    initFilmstrip(doc),
    initNews(doc),
    initForms(doc, win),
    initPageExtras(doc, win),
  ]);
}
