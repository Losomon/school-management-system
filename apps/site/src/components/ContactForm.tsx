/*
 * Contact form — accessible, validated, with submission states.
 * Submits to the real backend (/api/public/contact). Never fakes a submission.
 */

import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { submitContactEnquiry, type ContactSubmission } from '../lib/api';

const subjects = [
  { value: 'general', label: 'General enquiry' },
  { value: 'admissions', label: 'Admissions' },
  { value: 'school-visit', label: 'Arrange a school visit' },
  { value: 'partnership', label: 'Partnerships & support' },
  { value: 'other', label: 'Other' },
];

interface FieldError {
  name?: string; email?: string; phone?: string; subject?: string; message?: string; consent?: string; submit?: string;
}

function validateForm(d: ContactSubmission): FieldError {
  const e: FieldError = {};
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe = /^\+?[\d\s\-]{6,}$/;
  if (!d.name.trim()) e.name = 'Your name is required';
  else if (d.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!d.email.trim()) e.email = 'Email address is required';
  else if (!emailRe.test(d.email)) e.email = 'Enter a valid email address';
  if (!d.phone.trim()) e.phone = 'Contact number is required';
  else if (!phoneRe.test(d.phone)) e.phone = 'Enter a valid phone number';
  if (!d.subject) e.subject = 'Please select a subject';
  if (!d.message.trim()) e.message = 'Please write your message';
  else if (d.message.trim().length < 10) e.message = 'Message must be at least 10 characters';
  if (!d.consent) e.consent = 'You must consent to our privacy policy to submit';
  return e;
}

export function ContactForm({ className }: { className?: string }) {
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
      const result = await submitContactEnquiry(data);
      setReferenceNo(result.referenceNo);
      setStatus('success');
    } catch (err: unknown) {
      setStatus('error');
      setSubmitError(err instanceof Error ? err.message : 'We could not send your message. Please try again.');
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
            <h2 className="text-2xl font-semibold text-charcoal-900">Message Sent</h2>
            <p className="text-charcoal-600">Thank you for contacting Gospel Victory Academy.</p>
          </div>
        </div>
        <p className="text-charcoal-600 leading-relaxed mb-6">
          Your message was submitted successfully. Keep this reference number if you need to follow up:
        </p>
        {referenceNo && <p className="mb-6 font-mono text-sm font-semibold text-forest-700">{referenceNo}</p>}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/admissions" className="btn-outline">Admissions</Link>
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
            label="Your name *"
            type="text"
            value={data.name}
            onChange={(v) => handleChange('name', v)}
            error={errors.name}
            icon={<UserIcon aria-hidden="true" />}
          />
          <Field
            id="email"
            label="Email address *"
            type="email"
            value={data.email}
            onChange={(v) => handleChange('email', v)}
            error={errors.email}
            icon={<MailIcon aria-hidden="true" />}
          />
          <Field
            id="phone"
            label="Contact number *"
            type="tel"
            value={data.phone}
            onChange={(v) => handleChange('phone', v)}
            error={errors.phone}
            icon={<PhoneIcon aria-hidden="true" />}
          />
        </div>
        <Field
          id="subject"
          label="Subject *"
          as="select"
          value={data.subject}
          onChange={(v) => handleChange('subject', v)}
          error={errors.subject}
        >
          <option value="">Select a subject</option>
          {subjects.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </Field>
        <Field
          id="message"
          label="Your message *"
          as="textarea"
          rows={5}
          value={data.message}
          onChange={(v) => handleChange('message', v)}
          error={errors.message}
          icon={<MessageIcon aria-hidden="true" />}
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
              <a href="/policies/privacy" className="text-forest-700 underline hover:text-forest-800">
                in line with our Privacy Policy
              </a>
              .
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
            <span className="flex items-center gap-2">Sending<span className="animate-pulse">.</span><span className="animate-pulse" style={{ animationDelay: '200ms' }}>.</span><span className="animate-pulse" style={{ animationDelay: '400ms' }}>.</span></span>
          ) : (
            <>
              Send Message
              <Mail className="h-5 w-5 ml-2" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-xs text-charcoal-500 text-center">
          We protect your personal information. See our{' '}
          <a href="/policies/privacy" className="text-forest-700 underline hover:text-forest-800">
            Privacy Policy
          </a>
        </p>
      </div>
    </form>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={`h-5 w-5 ${className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={`h-5 w-5 ${className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}
function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={`h-5 w-5 ${className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function MessageIcon({ className }: { className?: string }) {
  return (
    <svg className={`h-5 w-5 ${className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function Field({
  id, label, type = 'text', value, onChange, error, icon, as, children, rows,
}: {
  id: string; label: string; type?: string; value: string; onChange: (v: string) => void;
  error?: string; icon?: React.ReactNode; as?: 'select' | 'textarea'; children?: React.ReactNode; rows?: number;
}) {
  const Element = as === 'select' ? 'select' : as === 'textarea' ? 'textarea' : 'input';
  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400">{icon}</div>}
        <Element
          id={id} name={id} type={as ? undefined : type} value={value} onChange={(e) => onChange(e.target.value)}
          className={`form-input pl-10 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`} rows={rows}
        >
          {children}
        </Element>
      </div>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

export default ContactForm;
