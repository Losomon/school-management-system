import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  MapPin as MapPinIcon,
  GraduationCap,
  Building2,
  Bus,
  Shield,
  Heart,
  BookOpen,
  ChevronRight,
} from 'lucide-react';

const contactInfo = [
  {
    icon: MapPin,
    title: 'Physical Address',
    details: [
      'HSMS Main Campus',
      '123 Education Lane',
      'Kilimani, Nairobi',
      'Kenya 00100',
    ],
    link: null,
  },
  {
    icon: Phone,
    title: 'Phone Numbers',
    details: [
      'Main: +254 700 123 456',
      'Admissions: +254 700 123 457',
      'Accounts: +254 700 123 458',
      'Emergency: +254 700 123 999',
    ],
    link: 'tel:+254700123456',
  },
  {
    icon: Mail,
    title: 'Email Addresses',
    details: [
      'General: info@hsms.ac.ke',
      'Admissions: admissions@hsms.ac.ke',
      'Accounts: accounts@hsms.ac.ke',
      'Principal: principal@hsms.ac.ke',
    ],
    link: 'mailto:info@hsms.ac.ke',
  },
  {
    icon: Clock,
    title: 'Office Hours',
    details: [
      'Monday – Friday: 7:30 AM – 4:30 PM',
      'Saturday: 8:00 AM – 12:00 PM',
      'Sunday & Public Holidays: Closed',
      'Visiting hours by appointment',
    ],
    link: null,
  },
];

const departments = [
  { name: 'Admissions Office', email: 'admissions@hsms.ac.ke', phone: '+254 700 123 457', icon: GraduationCap },
  { name: 'Academic Affairs', email: 'academics@hsms.ac.ke', phone: '+254 700 123 459', icon: BookOpen },
  { name: 'Student Welfare', email: 'welfare@hsms.ac.ke', phone: '+254 700 123 460', icon: Heart },
  { name: 'Finance & Accounts', email: 'accounts@hsms.ac.ke', phone: '+254 700 123 458', icon: Building2 },
  { name: 'Transport', email: 'transport@hsms.ac.ke', phone: '+254 700 123 461', icon: Bus },
  { name: 'IT Support', email: 'it@hsms.ac.ke', phone: '+254 700 123 462', icon: Shield },
];

const faqs = [
  {
    q: 'How do I schedule a campus tour?',
    a: 'You can schedule a tour by calling our admissions office at +254 700 123 457, emailing admissions@hsms.ac.ke, or using the contact form below. Tours are available Monday–Friday 9:00 AM–3:00 PM and Saturday 9:00 AM–11:00 AM.',
  },
  {
    q: 'What is the best way to reach the school during holidays?',
    a: 'During school holidays, the main office operates on reduced hours (Mon–Fri 9:00 AM–2:00 PM). Email is the most reliable contact method during this period. Emergency contact remains active 24/7.',
  },
  {
    q: 'How can I update my contact information?',
    a: 'Current parents can update contact details through the parent portal. Prospective families should email admissions@hsms.ac.ke with any changes to their application information.',
  },
  {
    q: 'Where can I find the school fee structure?',
    a: 'Fee structures are available on request from the accounts office (accounts@hsms.ac.ke) or during the admissions process. They are not published publicly as they vary by level and boarding status.',
  },
  {
    q: 'Is there parking available for visitors?',
    a: 'Yes, we have designated visitor parking at the main gate. Please check in at security and you will be directed to the visitor bays. Limited spaces available during peak hours.',
  },
];

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    else if (formData.message.trim().length < 20) newErrors.message = 'Message must be at least 20 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitStatus('submitting');
    setSubmitMessage('');

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Simulate success (in production, call actual API)
    setSubmitStatus('success');
    setSubmitMessage('Thank you for your message! We\'ll respond within 24 hours.');
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="contact-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">Get in Touch</span>
            <h1 id="contact-heading" className="section-title">Contact Us</h1>
            <p className="section-description">
              We'd love to hear from you. Whether you have questions about admissions, need support, or want to visit — our team is here to help.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="section bg-white" aria-labelledby="contact-info-heading">
        <div className="container-site">
          <h2 id="contact-info-heading" className="sr-only">Contact Information</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {contactInfo.map((item, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{item.title}</h3>
                  <address className="feature-text not-italic">
                    {item.details.map((detail, i) => (
                      <div key={i}>
                        {item.link && i === 0 ? (
                          <a href={item.link} className="text-brand-700 hover:text-brand-800 underline transition-colors">
                            {detail}
                          </a>
                        ) : (
                          <p className="text-ink-600">{detail}</p>
                        )}
                      </div>
                    ))}
                  </address>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Map & Form */}
      <section className="section bg-canvas" aria-labelledby="contact-form-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-10">
            {/* Map */}
            <div className="relative">
              <h3 className="text-xl font-semibold text-ink-900 mb-4">Find Us</h3>
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 relative">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.8!2d36.8!3d-1.3!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMsKwMTcnNDQuNCJTIDM2wrA0OCczMi4wIkU!5e0!3m2!1sen!2ske!4v1234567890"
                  title="HSMS Location Map"
                  className="h-full w-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <p className="font-medium text-ink-900">HSMS Main Campus</p>
                  <p className="text-sm text-ink-600">123 Education Lane, Kilimani, Nairobi</p>
                  <Link
                    to="/contact"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
                  >
                    Get Directions
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <h3 className="text-xl font-semibold text-ink-900 mb-6">Send Us a Message</h3>

              {submitStatus === 'success' && (
                <div className="alert alert-success mb-6" role="status">
                  <CheckCircle className="h-5 w-5" aria-hidden="true" />
                  <div>{submitMessage}</div>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="alert alert-error mb-6" role="alert">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                  <div>{submitMessage}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Full Name <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`form-input ${errors.name ? 'input-error' : ''}`}
                      placeholder="John Kamau"
                      aria-invalid={errors.name ? 'true' : 'false'}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      disabled={submitStatus === 'submitting'}
                    />
                    {errors.name && <p id="name-error" className="form-error" role="alert">{errors.name}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Email Address <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`form-input ${errors.email ? 'input-error' : ''}`}
                      placeholder="john@example.com"
                      aria-invalid={errors.email ? 'true' : 'false'}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      disabled={submitStatus === 'submitting'}
                    />
                    {errors.email && <p id="email-error" className="form-error" role="alert">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="form-group">
                    <label htmlFor="phone" className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="+254 7XX XXX XXX"
                      disabled={submitStatus === 'submitting'}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject" className="form-label">
                      Subject <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className={`form-input ${errors.subject ? 'input-error' : ''}`}
                      aria-invalid={errors.subject ? 'true' : 'false'}
                      aria-describedby={errors.subject ? 'subject-error' : undefined}
                      disabled={submitStatus === 'submitting'}
                    >
                      <option value="">Select a topic</option>
                      <option value="admissions">Admissions Enquiry</option>
                      <option value="academics">Academic Matters</option>
                      <option value="fees">Fees & Accounts</option>
                      <option value="transport">Transport</option>
                      <option value="welfare">Student Welfare</option>
                      <option value="general">General Enquiry</option>
                      <option value="feedback">Feedback / Complaint</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && <p id="subject-error" className="form-error" role="alert">{errors.subject}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="message" className="form-label">
                    Message <span className="text-red-600" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                    className={`form-textarea ${errors.message ? 'input-error' : ''}`}
                    placeholder="Please provide details about your enquiry..."
                    aria-invalid={errors.message ? 'true' : 'false'}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    disabled={submitStatus === 'submitting'}
                  />
                  {errors.message && <p id="message-error" className="form-error" role="alert">{errors.message}</p>}
                  <p className="hint">Minimum 20 characters. Do not include sensitive personal information.</p>
                </div>

                <button
                  type="submit"
                  className="btn-site-primary w-full sm:w-auto"
                  disabled={submitStatus === 'submitting'}
                >
                  {submitStatus === 'submitting' ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <Send className="h-5 w-5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Department Contacts */}
      <section className="section bg-white" aria-labelledby="departments-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="departments-heading" className="section-title">Department Contacts</h2>
            <p className="section-description">Reach the right team directly for specific enquiries.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-12">
            {departments.map((dept, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="feature-icon flex-shrink-0">
                      <dept.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink-900">{dept.name}</h3>
                      <div className="mt-2 space-y-1 text-sm">
                        <a href={`mailto:${dept.email}`} className="text-brand-700 hover:text-brand-800 underline transition-colors flex items-center gap-1">
                          <Mail className="h-4 w-4" aria-hidden="true" />
                          {dept.email}
                        </a>
                        <a href={`tel:${dept.phone}`} className="text-ink-600 hover:text-ink-900 transition-colors flex items-center gap-1">
                          <Phone className="h-4 w-4" aria-hidden="true" />
                          {dept.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Quick FAQ */}
      <section className="section bg-canvas" aria-labelledby="contact-faq-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="contact-faq-heading" className="section-title">Quick Answers</h2>
            <p className="section-description">Common questions about contacting and visiting HSMS.</p>
          </div>
          <div className="max-w-3xl mx-auto mt-10 space-y-4">
            {faqs.map((faq, index) => (
              <details key={index} className="site-card group">
                <summary className="p-6 flex items-center justify-between cursor-pointer list-none">
                  <h3 className="font-semibold text-ink-900">{faq.q}</h3>
                  <ChevronRight className="h-5 w-5 text-ink-400 group-open:rotate-90 transition-transform" aria-hidden="true" />
                </summary>
                <div className="px-6 pb-6 text-ink-600 border-t border-line">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-white" aria-labelledby="contact-cta-heading">
        <div className="container-site">
          <div className="cta-section bg-brand-700">
            <h2 id="contact-cta-heading" className="cta-title">Ready to Visit?</h2>
            <p className="cta-text">
              Experience HSMS firsthand. Book a personalized campus tour at a time that suits you.
            </p>
            <div className="cta-actions">
              <a href="tel:+254700123457" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                Call Admissions
                <Phone className="h-5 w-5" aria-hidden="true" />
              </a>
              <Link to="/admissions" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Apply Online
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}