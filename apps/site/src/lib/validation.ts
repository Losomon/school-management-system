/**
 * Form validation shared by the enquiry forms. Pure functions: easy to test, no DOM.
 * Server-side rules live in apps/api/src/modules/enquiries/enquiries.schema.ts and are stricter or equal;
 * the browser check is only for fast, friendly feedback.
 */
export type Kind = 'contact' | 'admission';
export interface EnquiryValues {
  kind: Kind;
  parent_name: string;
  phone: string;
  email: string;
  learner_name: string;
  intended_class: string;
  message: string;
  consent: boolean;
}
export type Errors = Partial<Record<keyof EnquiryValues, string>>;

const PHONE = /^\+?[0-9][0-9\s-]{7,16}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField(name: keyof EnquiryValues, v: EnquiryValues): string | null {
  const t = (s: string) => s.trim();
  switch (name) {
    case 'parent_name':
      return t(v.parent_name).length >= 2 ? null : 'Please enter your name';
    case 'phone':
      if (!t(v.phone) && !t(v.email))
        return 'Give a phone number or an email so the school can reply';
      return !t(v.phone) || PHONE.test(t(v.phone))
        ? null
        : 'Enter a valid phone number, for example +254 712 345 678';
    case 'email':
      return !t(v.email) || EMAIL.test(t(v.email))
        ? null
        : 'Enter a valid email address, for example name@example.com';
    case 'learner_name':
      return v.kind === 'admission' && t(v.learner_name).length < 2
        ? 'Please enter the learner’s name'
        : null;
    case 'intended_class':
      return v.kind === 'admission' && !t(v.intended_class)
        ? 'Please choose the class or stage'
        : null;
    case 'message':
      if (t(v.message).length > 2000) return 'Please keep your message under 2000 characters';
      return v.kind === 'contact' && t(v.message).length < 10
        ? 'Please write a message of at least 10 characters'
        : null;
    case 'consent':
      return v.consent ? null : 'Please confirm you have read the privacy notice';
    default:
      return null;
  }
}

export const ADMISSION_STEPS: (keyof EnquiryValues)[][] = [
  ['parent_name', 'phone', 'email'],
  ['learner_name', 'intended_class'],
  ['message', 'consent'],
];

export function validate(v: EnquiryValues, fields?: (keyof EnquiryValues)[]): Errors {
  const names =
    fields ??
    ([
      'parent_name',
      'phone',
      'email',
      'learner_name',
      'intended_class',
      'message',
      'consent',
    ] as (keyof EnquiryValues)[]);
  const errors: Errors = {};
  for (const n of names) {
    const e = validateField(n, v);
    if (e) errors[n] = e;
  }
  return errors;
}

/** Body sent to POST /public/enquiries (matches the API schema). */
export function toPayload(v: EnquiryValues, honeypot = '') {
  const clean = (s: string) => s.trim() || undefined;
  return {
    kind: v.kind,
    parent_name: v.parent_name.trim(),
    phone: clean(v.phone),
    email: clean(v.email),
    learner_name: clean(v.learner_name),
    intended_class: clean(v.intended_class),
    message: clean(v.message),
    consent: v.consent,
    website: honeypot,
  };
}
