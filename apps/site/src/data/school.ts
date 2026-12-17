/**
 * THE SINGLE SOURCE OF TRUTH for facts about the school.
 * Rule: never invent a fact. Anything not yet confirmed by the school is `null`, and the page shows an
 * "awaiting confirmation" marker (when PUBLIC_SHOW_PLACEHOLDERS is on) instead of made-up content.
 * See CONTENT-NEEDED.md for the full checklist to send to the school.
 */
export const school = {
  // ---- confirmed in the project brief ----
  name: 'Gospel Victory Academy',
  short: 'GVA',
  locality: 'Mathare, Nairobi, Kenya',
  founder: 'Pastor Jennifer Jomo',
  curriculum: 'Competency Based Curriculum (CBC)',
  tagline: 'Every child. Every possibility. Every future.',

  // ---- NOT yet confirmed: fill these in and the whole site updates ----
  contact: {
    phone: null as string | null, // e.g. '+254 7XX XXX XXX'
    whatsapp: null as string | null,
    email: null as string | null,
    address: null as string | null, // full street address
    hours: null as string | null, // e.g. 'Monday to Friday, 8:00 am to 4:30 pm'
    mapEmbedUrl: null as string | null, // Google Maps "Embed a map" URL
    mapLinkUrl: null as string | null, // Google Maps share link for directions
    social: {
      facebook: null as string | null,
      instagram: null as string | null,
      youtube: null as string | null,
    },
  },
  vision: null as string | null,
  mission: null as string | null,
  history: null as string | null, // the founding story, approved by the school
  founderBio: null as string | null, // approved biography
  values: [] as { title: string; text: string }[], // approved core values
  philosophy: null as string | null,
  /** Verified milestones only, e.g. { year: '2015', title: 'The academy opens', text: '…' } */
  milestones: [] as { year: string; title: string; text: string }[],
  /** Verified figures only, e.g. { value: 250, label: 'learners', suffix: '+' } */
  stats: [] as { value: number; label: string; suffix?: string }[],
  leadership: [] as { name: string; role: string; bio?: string; photo?: string }[],
  /** Which CBC stages the academy offers; null = not confirmed yet */
  stagesOffered: null as string[] | null,
  /** Classes currently accepting applications; null = not confirmed yet */
  classesAccepting: null as string[] | null,
  admissionRequirements: null as string[] | null,
  safeguarding: {
    commitment: null as string | null,
    designatedOfficer: null as string | null,
    reportingContact: null as string | null,
    policyUrl: null as string | null,
  },
  facilities: [] as { id: string; name: string; text: string; photo?: string }[], // confirmed facilities only
  activities: [] as {
    id: string;
    group: 'sports' | 'arts' | 'teamwork' | 'events';
    name: string;
    text: string;
  }[],
  schoolVisits: null as string | null, // how visits are arranged
} as const;

export const hasContact = () =>
  Object.entries(school.contact).some(([k, v]) => k !== 'social' && v);
export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, '')}`;
export const waHref = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;
