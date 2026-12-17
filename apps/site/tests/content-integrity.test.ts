import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GALLERY } from '../src/data/gallery';
import { CANDIDATES, SLOTS } from '../src/data/photos';
import { school } from '../src/data/school';
import { read } from './helpers';

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) =>
    statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)],
  );
const prodHtml = walk(resolve(__dirname, '../dist-prod'))
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ f, html: readFileSync(f, 'utf8') }));

describe('data manifests are consistent', () => {
  it('every gallery photo and review image refers to a real photo slot', () => {
    for (const g of GALLERY) expect(SLOTS[g.slot], g.slot).toBeDefined();
    for (const k of Object.keys(CANDIDATES))
      expect(SLOTS[k as keyof typeof SLOTS], k).toBeDefined();
  });
  it('every slot has a description for the school and alt text for the real photo', () => {
    for (const [id, s] of Object.entries(SLOTS)) {
      expect(s.needed.length, id).toBeGreaterThan(10);
      expect(s.alt.length, id).toBeGreaterThan(5);
    }
  });
  it('review images carry their source and rights warning', () => {
    for (const c of Object.values(CANDIDATES)) {
      expect(c!.url).toMatch(/^https:\/\/kcefund\.org\//);
      expect(c!.credit).toMatch(/rights to be confirmed/);
      expect(c!.alt.length).toBeGreaterThan(10);
    }
  });
});

describe('the school facts are never invented', () => {
  it('only the facts from the brief are filled in; everything else awaits the school', () => {
    expect(school.name).toBe('Gospel Victory Academy');
    expect(school.founder).toBe('Pastor Jennifer Jomo');
    expect(school.locality).toMatch(/Mathare, Nairobi/);
    const c = school.contact;
    for (const v of [c.phone, c.whatsapp, c.email, c.address, c.hours, c.mapEmbedUrl, c.mapLinkUrl])
      expect(v).toBeNull();
    expect(school.vision).toBeNull();
    expect(school.mission).toBeNull();
    expect(school.history).toBeNull();
    expect(school.milestones).toEqual([]);
    expect(school.stats).toEqual([]);
    expect(school.facilities).toEqual([]);
    expect(school.stagesOffered).toBeNull();
    expect(school.classesAccepting).toBeNull();
    expect(school.admissionRequirements).toBeNull();
  });
});

describe('PRODUCTION build is safe to show real visitors', () => {
  it('builds every page', () => expect(prodHtml.length).toBeGreaterThanOrEqual(14));
  it('never hotlinks the online review images, shows review/placeholder markers or sample content', () => {
    for (const { f, html } of prodHtml) {
      expect(html, f).not.toMatch(/kcefund\.org/);
      expect(html, f).not.toMatch(
        /Review image|rights pending|data-review-flag|data-placeholder-flag/,
      );
      expect(html, f).not.toMatch(/awaiting school confirmation|data-needed/i);
      expect(html, f).not.toMatch(/SAMPLE:|Sample, not real news|sample-badge/);
    }
  });
  it('has no sample news pages and shows an honest empty state instead', () => {
    expect(() => read('dist-prod', '/news/sample-open-day')).toThrow();
    expect(read('dist-prod', '/news')).toMatch(/News is coming soon/);
    expect(read('dist-prod', '/gallery')).toMatch(/Photographs are coming soon/);
  });
  it('does not pretend forms work: no endpoint is baked in without configuration', () => {
    const html = read('dist-prod', '/contact');
    expect(html).toMatch(/<form[^>]*data-endpoint[ >]/); // empty attribute
    expect(html).not.toMatch(/data-endpoint="http/);
  });
  it('does not publish unconfirmed contact details', () => {
    const html = read('dist-prod', '/contact');
    expect(html).not.toMatch(/href="tel:|href="mailto:|wa\.me/);
  });
  it('hides unconfirmed facilities and activities instead of claiming them', () => {
    const fac = read('dist-prod', '/facilities');
    expect(fac).not.toMatch(/id="library"|id="ict-science"|id="classrooms"/);
    expect(read('dist-prod', '/student-life')).not.toMatch(/id="sports"|id="arts"/);
  });
});

describe('REVIEW build shows what is missing', () => {
  it('uses the online review images with a clear rights flag', () => {
    const home = read('dist-test', '/');
    expect(home).toMatch(
      /kcefund\.org\/wp-content\/uploads\/2022\/06\/kindergarten-graduation1\.jpeg/,
    );
    expect(home).toMatch(/Review image · rights pending/);
  });
  it('bakes in the API endpoint and lists sample stories', () => {
    expect(read('dist-test', '/admissions')).toMatch(
      /data-endpoint="http:\/\/api\.test\/api\/v1\/public\/enquiries"/,
    );
    expect(read('dist-test', '/news/sample-open-day')).toMatch(/Sample, not real news/);
  });
  it('sample articles are not indexed by search engines', () => {
    expect(read('dist-test', '/news/sample-open-day')).toMatch(
      /<meta name="robots" content="noindex/,
    );
  });
});
