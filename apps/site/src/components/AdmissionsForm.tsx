/*
 * Admissions enquiry form — deliberately unlike the generic contact form.
 * A split panel: a forest-green guidance rail (what happens next, privacy)
 * beside a stepped form — 1) your contact details, 2) your learner with
 * selectable CBC stage cards instead of a dropdown, 3) your question.
 * Submits to the real backend (/api/public/contact). Never fakes a submission.
 */

import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, User, AlertCircle, CheckCircle2, ShieldCheck, Send, BookOpen, GraduationCap, Shapes, Sprout } from 'lucide-react';
import { submitAdmissionsEnquiry, type ContactSubmission } from '../lib/api';
import { admissionsStages } from '../content/site';
import { LocationMap } from './LocationMap';

/** Backend slugs stay aligned with `admissionsStages` by index. */
const stageValues = ['pp1-pp2', 'grade-1-3', 'grade-4-6', 'grade-7-9'] as const;
const stageIcons = [Sprout, Shapes, BookOpen, GraduationCap];

interface FieldError {
  name?: string;
  email?: string;
  phone?: string;
  learnerName?: string;
  stage?: string;
  message?: string;
  consent?: string;
  submit?: string;
}

function validateForm(d: ContactSubmission): FieldError {
  const e: FieldError = {};
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe = /^\+?[\d\s-]{6,}$/;
  if (!d.name.trim()) e.name = 'Parent or guardian name is required';
  else if (d.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!d.email.trim()) e.email = 'Email address is required';
  else if (!emailRe.test(d.email)) e.email = 'Enter a valid email address';
  if (!d.phone.trim()) e.phone = 'Contact number is required';
  else if (!phoneRe.test(d.phone)) e.phone = 'Enter a valid phone number';
  if (!d.learnerName?.trim()) e.learnerName = 'Learner\'s name is required';
  else if (d.learnerName.trim().length < 2) e.learnerName = 'Name must be at least 2 characters';
  if (!d.subject) e.stage = 'Please select an intended class or learning stage';
  if (!d.message.trim()) e.message = 'Please tell us about your enquiry';
  else if (d.message.trim().length < 10) e.message = 'Message must be at least 10 characters';
  if (!d.consent) e.consent = 'You must consent to our privacy policy to submit';
  return e;
}

/** DOM ids to focus, in form order, when validation fails. */
const errorFocusOrder: Array<{ key: keyof FieldError; id: string }> = [
  { key: 'name', id: 'name' },
  { key: 'email', id: 'email' },
  { key: 'phone', id: 'phone' },
  { key: 'learnerName', id: 'learnerName' },
  { key: 'stage', id: `stage-${stageValues[0]}` },
  { key: 'message', id: 'message' },
  { key: 'consent', id: 'consent' },
];

const nextSteps = [
  { title: 'Share a few details', text: 'Who to contact, your learner and the stage you have in mind.' },
  { title: 'The academy follows up', text: 'Class availability and confirmed requirements come from the school directly.' },
  { title: 'Plan the next step', text: 'Arrange a visit, or continue with the admissions process.' },
];

function GuidanceRail() {
  return (
    <aside className="relative overflow-hidden bg-forest-900 p-8 text-white sm:p-10 lg:col-span-4">
      <span
        className="pointer-events-none absolute -bottom-6 right-2 select-none font-display text-[7rem] font-semibold italic leading-none text-white/[0.05]"
        aria-hidden="true"
      >
        GVA
      </span>
      <div className="relative">
        <span className="section-eyebrow-on-dark">Admissions enquiry</span>
        <h3 className="font-display text-3xl font-semibold leading-tight text-white">
          Tell us about your family.
        </h3>
        <p className="mt-3 leading-relaxed text-white/75">
          Three short steps — the academy team will follow up using the contact details you give us.
        </p>

        <ol className="mt-8 space-y-5">
          {nextSteps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-400/70 font-display text-sm font-semibold text-gold-300">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-white">{step.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-white/70">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-8 flex items-start gap-3 border-t border-white/15 pt-6 text-sm leading-relaxed text-white/70">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />
          <span>
            Your information is used only to respond to this enquiry and is protected under our{' '}
            <Link to="/policies/privacy" className="font-semibold text-gold-200 underline decoration-gold-500 underline-offset-4 hover:text-white">
              Privacy Policy
            </Link>
            .
          </span>
        </p>

        <div className="mt-8 hidden lg:block">
          <LocationMap className="aspect-[16/10] w-full rounded-2xl border border-white/20" />
          <p className="mt-2 text-xs leading-relaxed text-white/60">
            Mathare, Nairobi — neighbourhood map. Please confirm the exact location and visit arrangements with the academy.
          </p>
        </div>
      </div>
    </aside>
  );
}

function StepHeading({ number, title, hint }: { number: number; title: string; hint?: string }) {
  return (
    <legend className="flex items-center gap-3">
      <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-500 font-display text-base font-bold text-forest-950">
        {number}
      </span>
      <span>
        <span className="block font-display text-xl font-semibold text-charcoal-900">{title}</span>
        {hint && <span className="block text-sm text-charcoal-500">{hint}</span>}
      </span>
    </legend>
  );
}

export function AdmissionsForm({ className }: { className?: string }) {
  const [data, setData] = useState<ContactSubmission>({
    name: '', email: '', phone: '', learnerName: '', subject: '', message: '', consent: false,
  });
  const [errors, setErrors] = useState<FieldError>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceNo, setReferenceNo] = useState<string | null>(null);

  const handleChange = useCallback(
    (k: keyof ContactSubmission, value: string | boolean) => {
      setData((prev) => ({ ...prev, [k]: value }));
      setErrors((prev) => (prev[k as keyof FieldError] ? { ...prev, [k]: undefined } : prev));
    },
    [],
  );

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateForm(data);
    setErrors(errs);
    const firstInvalid = errorFocusOrder.find((f) => errs[f.key]);
    if (firstInvalid) {
      requestAnimationFrame(() => document.getElementById(firstInvalid.id)?.focus());
      return;
    }

    setStatus('submitting');
    setSubmitError(null);
    try {
      const result = await submitAdmissionsEnquiry(data);
      setReferenceNo(result.referenceNo);
      setStatus('success');
    } catch (err: unknown) {
      setStatus('error');
      setSubmitError(err instanceof Error ? err.message : 'We could not send your enquiry. Please try again.');
    }
  }, [data]);

  if (status === 'success') {
    return (
      <div className={`${className ?? ''} grid overflow-hidden rounded-3xl border border-charcoal-100 bg-white shadow-sm lg:grid-cols-12`}>
        <GuidanceRail />
        <article className="p-8 sm:p-12 lg:col-span-8" aria-live="polite">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-forest-100">
            <CheckCircle2 className="h-8 w-8 text-forest-700" aria-hidden="true" />
          </div>
          <h3 className="mt-6 font-display text-3xl font-semibold text-charcoal-900">Enquiry received — asante.</h3>
          <p className="mt-3 max-w-xl leading-relaxed text-charcoal-600">
            Thank you for contacting Gospel Victory Academy. Your admissions enquiry was submitted successfully, and
            the academy team can follow up using the contact details you provided.
          </p>
          {referenceNo && (
            <p className="mt-6 inline-block rounded-full bg-gold-100 px-4 py-2 font-mono text-sm font-semibold text-forest-800">
              Reference: {referenceNo}
            </p>
          )}
          <p className="mt-6 text-sm leading-relaxed text-charcoal-500">
            Keep this reference number if you need to follow up about your enquiry.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/contact" className="btn-primary">Contact the School</Link>
            <Link to="/" className="btn-outline">Back to Home</Link>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className={`${className ?? ''} grid overflow-hidden rounded-3xl border border-charcoal-100 bg-white shadow-sm lg:grid-cols-12`}>
      <GuidanceRail />

      <form onSubmit={handleSubmit} className="p-6 sm:p-10 lg:col-span-8" noValidate>
        <p className="text-right text-xs font-semibold uppercase tracking-wider text-charcoal-500">
          <span aria-hidden="true">*</span> Required fields
        </p>

        <div className="space-y-10">
          <fieldset className="min-w-0 space-y-5">
            <StepHeading number={1} title="Your contact details" hint="The academy will reply to you — not your learner." />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="name"
                label="Parent or guardian name"
                required
                autoComplete="name"
                placeholder="Your full name"
                value={data.name}
                onChange={(v) => handleChange('name', v)}
                error={errors.name}
                icon={<User className="h-5 w-5" aria-hidden="true" />}
              />
              <Field
                id="email"
                label="Email address"
                required
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={data.email}
                onChange={(v) => handleChange('email', v)}
                error={errors.email}
                icon={<Mail className="h-5 w-5" aria-hidden="true" />}
              />
              <div className="sm:col-span-2">
                <Field
                  id="phone"
                  label="Contact number"
                  required
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+254 …"
                  hint="Include your country code if you can, e.g. +254."
                  value={data.phone}
                  onChange={(v) => handleChange('phone', v)}
                  error={errors.phone}
                  icon={<Phone className="h-5 w-5" aria-hidden="true" />}
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="min-w-0 space-y-5 border-t border-charcoal-100 pt-8">
            <StepHeading number={2} title="Your learner" hint="Choose the stage you are enquiring about." />
            <Field
              id="learnerName"
              label="Learner's name"
              required
              autoComplete="off"
              placeholder="Your child's name, as you would like it recorded"
              value={data.learnerName ?? ''}
              onChange={(v) => handleChange('learnerName', v)}
              error={errors.learnerName}
              icon={<User className="h-5 w-5" aria-hidden="true" />}
            />

            <div>
              <span id="stage-label" className="form-label">
                Intended class or stage <span aria-hidden="true">*</span>
              </span>
              <div
                role="radiogroup"
                aria-labelledby="stage-label"
                aria-required="true"
                aria-invalid={errors.stage ? 'true' : undefined}
                aria-describedby={errors.stage ? 'stage-error' : undefined}
                className="grid gap-3 sm:grid-cols-2"
              >
                {admissionsStages.map((stage, i) => {
                  const value = stageValues[i];
                  const Icon = stageIcons[i] ?? GraduationCap;
                  const selected = data.subject === value;
                  return (
                    <label key={value} className="cursor-pointer">
                      <input
                        id={`stage-${value}`}
                        type="radio"
                        name="stage"
                        value={value}
                        checked={selected}
                        onChange={() => handleChange('subject', value)}
                        className="peer sr-only"
                      />
                      <span
                        className={`relative block h-full rounded-2xl border-2 p-4 pl-5 transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-forest-600 peer-focus-visible:ring-offset-2 sm:p-5 ${
                          selected
                            ? 'border-forest-700 bg-forest-50 shadow-sm'
                            : 'border-charcoal-200 bg-white hover:border-forest-400'
                        }`}
                      >
                        {selected && (
                          <CheckCircle2 className="absolute right-4 top-4 h-5 w-5 text-forest-700" aria-hidden="true" />
                        )}
                        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${selected ? 'bg-forest-700 text-white' : 'bg-gold-100 text-forest-800'}`}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="mt-3 block pr-6 font-display text-lg font-semibold leading-snug text-charcoal-900">
                          {stage.title}
                        </span>
                        <span className="mt-0.5 block text-xs font-bold uppercase tracking-wider text-forest-700">
                          {stage.ages}
                        </span>
                        <span className="mt-2 block text-sm leading-relaxed text-charcoal-600">
                          {stage.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.stage && (
                <p id="stage-error" className="form-error mt-3" role="alert">{errors.stage}</p>
              )}
            </div>
          </fieldset>

          <fieldset className="min-w-0 space-y-5 border-t border-charcoal-100 pt-8">
            <StepHeading number={3} title="Your question" hint="Availability, fees, documents, a visit — ask what matters to you." />
            <Field
              id="message"
              label="Message or enquiry"
              required
              as="textarea"
              rows={5}
              placeholder="Tell us what you would like to know about admissions for your child…"
              hint="At least 10 characters, so the academy team can help properly."
              value={data.message}
              onChange={(v) => handleChange('message', v)}
              error={errors.message}
            />
          </fieldset>

          <div className="form-group">
            <div className="flex items-start gap-3 rounded-2xl bg-ivory-100 p-4 sm:p-5">
              <input
                id="consent"
                type="checkbox"
                checked={data.consent}
                onChange={(e) => handleChange('consent', e.target.checked)}
                aria-invalid={errors.consent ? 'true' : undefined}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest-700"
                required
              />
              <label htmlFor="consent" className="cursor-pointer leading-relaxed text-charcoal-700">
                <span className="font-semibold text-charcoal-900">
                  I consent to Gospel Victory Academy processing my personal data
                </span>{' '}
                <Link to="/policies/privacy" className="text-link">
                  in line with our Privacy Policy
                </Link>
                . Your information is used only to respond to your enquiry.
              </label>
            </div>
            {errors.consent && <p id="consent-error" className="form-error mt-2" role="alert">{errors.consent}</p>}
          </div>

          {status === 'error' && submitError && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p>{submitError}</p>
            </div>
          )}

          <div className="flex flex-col gap-4 border-t border-charcoal-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-charcoal-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
              We protect your personal information.
            </p>
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-primary w-full sm:w-auto"
              aria-busy={status === 'submitting'}
            >
              {status === 'submitting' ? (
                <>
                  Sending<span className="animate-pulse">.</span><span className="animate-pulse" style={{ animationDelay: '200ms' }}>.</span><span className="animate-pulse" style={{ animationDelay: '400ms' }}>.</span>
                </>
              ) : (
                <>
                  Send admissions enquiry
                  <Send className="h-5 w-5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({
  id,
  label,
  required = false,
  type = 'text',
  autoComplete,
  inputMode,
  placeholder,
  hint,
  value,
  onChange,
  error,
  icon,
  as,
  rows,
}: {
  id: string;
  label: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: 'email' | 'tel' | 'text';
  placeholder?: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  icon?: React.ReactNode;
  as?: 'textarea';
  rows?: number;
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint && !error ? hintId : null].filter(Boolean).join(' ') || undefined;
  const withIcon = Boolean(icon) && as !== 'textarea';
  const Element = as === 'textarea' ? 'textarea' : 'input';

  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label} {required && <span aria-hidden="true">*</span>}
      </label>
      {hint && !error && (
        <p id={hintId} className="mb-2 text-sm text-charcoal-500">{hint}</p>
      )}
      <div className="relative">
        {withIcon && <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400">{icon}</div>}
        <Element
          id={id}
          name={id}
          type={as ? undefined : type}
          value={value}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={placeholder}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${as === 'textarea' ? 'form-textarea' : 'form-input'} ${withIcon ? 'form-input-with-icon' : ''} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
          rows={rows}
        />
      </div>
      {error && <p id={errorId} className="form-error" role="alert">{error}</p>}
    </div>
  );
}

export default AdmissionsForm;
