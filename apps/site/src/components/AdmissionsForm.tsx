/*
 * Admissions enquiry form — accessible, validated, with submission states.
 * Submits to the real backend (/api/public/contact). Never fakes a submission.
 */

import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, User, AlertCircle, CheckCircle } from 'lucide-react';
import { submitAdmissionsEnquiry, type ContactSubmission } from '../lib/api';

const learningStages = [
  { value: 'pp1-pp2', label: 'Early Years (PP1–PP2)' },
  { value: 'grade-1-3', label: 'Lower Primary (Grades 1–3)' },
  { value: 'grade-4-6', label: 'Upper Primary (Grades 4–6)' },
  { value: 'grade-7-9', label: 'Junior Secondary (Grades 7–9)' },
];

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
  const phoneRe = /^\+?[\d\s\-]{6,}$/;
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
      if (errors[k as keyof FieldError]) setErrors((prev) => ({ ...prev, [k]: undefined }));
    },
    [errors],
  );

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateForm(data);
    setErrors(errs);
    if (Object.keys(errs).length) return;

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
      <article className={`${className ?? ''} p-8 sm:p-12 rounded-2xl border border-charcoal-100 bg-white shadow-sm`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-12 w-12 rounded-full bg-forest-100 flex items-center justify-center">
            <CheckCircle className="h-7 w-7 text-forest-700" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-charcoal-900">Enquiry Received</h2>
            <p className="text-charcoal-600">Thank you for contacting Gospel Victory Academy.</p>
          </div>
        </div>
        <p className="text-charcoal-600 leading-relaxed mb-6">
          Your admissions enquiry was submitted successfully. Keep this reference number if you need to follow up:
        </p>
        {referenceNo && <p className="mb-6 font-mono text-sm font-semibold text-forest-700">{referenceNo}</p>}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/contact" className="btn-primary">
            Contact the School
          </Link>
          <Link to="/" className="btn-outline">
            Back to Home
          </Link>
        </div>
      </article>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${className ?? ''} p-8 sm:p-12 rounded-2xl border border-charcoal-100 bg-white shadow-sm space-y-6`}
      noValidate
    >
      <div className="space-y-6">
        <div className="grid gap-y-6 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          <Field
            id="name"
            label="Parent or guardian name *"
            type="text"
            value={data.name}
            onChange={(v) => handleChange('name', v)}
            error={errors.name}
            icon={<User aria-hidden="true" />}
          />
          <Field
            id="email"
            label="Email address *"
            type="email"
            value={data.email}
            onChange={(v) => handleChange('email', v)}
            error={errors.email}
            icon={<Mail aria-hidden="true" />}
          />
          <Field
            id="phone"
            label="Contact number *"
            type="tel"
            value={data.phone}
            onChange={(v) => handleChange('phone', v)}
            error={errors.phone}
            icon={<Phone aria-hidden="true" />}
          />
        </div>

        <div className="grid gap-y-6 gap-x-6 sm:grid-cols-2">
          <Field
            id="learnerName"
            label="Learner's name *"
            type="text"
            value={data.learnerName ?? ''}
            onChange={(v) => handleChange('learnerName', v)}
            error={errors.learnerName}
            icon={<User className="h-5 w-5" aria-hidden="true" />}
          />
          <Field
            id="subject"
            label="Intended class or stage *"
            as="select"
            value={data.subject}
            onChange={(v) => handleChange('subject', v)}
            error={errors.stage}
          >
            <option value="">Select a learning stage</option>
            {learningStages.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Field>
        </div>
        <Field
          id="message"
          label="Message or enquiry *"
          as="textarea"
          rows={5}
          value={data.message}
          onChange={(v) => handleChange('message', v)}
          error={errors.message}
        />

        <div className="form-group">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={data.consent}
              onChange={(e) => handleChange('consent', e.target.checked)}
              className="w-5 h-5 rounded border-charcoal-200 text-forest-700 focus:ring-forest-600 mt-0.5"
              required
            />
            <div className="leading-relaxed">
              <span className="font-medium text-charcoal-900">I consent to Gospel Victory Academy processing my personal data</span>{' '}
              <Link to="/policies/privacy" className="text-link">
                in line with our Privacy Policy
              </Link>
              . Your information is used only to respond to your enquiry and is protected under our privacy notice.
            </div>
          </label>
          {errors.consent && <p className="form-error mt-2">{errors.consent}</p>}
        </div>

        {submitError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-800 text-sm flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p>{submitError}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="btn-primary w-full sm:w-auto"
        >
          {status === 'submitting' ? (
            <>
              <span className="flex items-center gap-2">Sending<span className="animate-pulse">.</span><span className="animate-pulse" style={{ animationDelay: '200ms' }}>.</span><span className="animate-pulse" style={{ animationDelay: '400ms' }}>.</span></span>
            </>
          ) : (
            <>
              Send Enquiry
              <Mail className="h-5 w-5 ml-2" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-xs text-charcoal-500 text-center">
          We protect your personal information. See our{' '}
          <Link to="/policies/privacy" className="text-link">
            Privacy Policy
          </Link>
        </p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  icon,
  as,
  children,
  rows,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  icon?: React.ReactNode;
  as?: 'select' | 'textarea';
  children?: React.ReactNode;
  rows?: number;
}) {
  const Element = as === 'select' ? 'select' : as === 'textarea' ? 'textarea' : 'input';
  const errorId = `${id}-error`;
  const withIcon = Boolean(icon) && as !== 'textarea';
  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="relative">
        {withIcon && <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400">{icon}</div>}
        <Element
          id={id}
          name={id}
          type={as ? undefined : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${as === 'textarea' ? 'form-textarea' : 'form-input'} ${withIcon ? 'form-input-with-icon' : ''} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
          rows={rows}
        >
          {children}
        </Element>
      </div>
      {error && <p id={errorId} className="form-error" role="alert">{error}</p>}
    </div>
  );
}

export default AdmissionsForm;
