import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownToLine, ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeHttpUrl } from '../firebase';
import { ScrollKineticHeading, WaveWordLine } from './KineticText';

interface ContactSectionProps {
  onDownloadResume: () => void;
  isDownloadingResume: boolean;
}

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface SubmissionReceipt {
  id: string;
  receivedAt: string;
  submittedSubject: string;
  submittedMessage: string;
}

export default function ContactSection({
  onDownloadResume,
  isDownloadingResume,
}: ContactSectionProps) {
  const { profile, submitContactInquiry } = usePortfolio();
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const prefersReduced = useReducedMotion();

  const contactEmail = profile.email || 'a8807p@gmail.com';
  const safeLinkedIn = isSafeHttpUrl(profile.linkedin)
    ? profile.linkedin
    : 'https://linkedin.com';
  const safeGithub = isSafeHttpUrl(profile.github)
    ? profile.github
    : 'https://github.com/adarshpandey-dev';

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) {
      errors.subject = 'Please provide a brief subject (at least 2 characters).';
    }
    if (form.message.trim().length < 5) {
      errors.message = 'Message should be at least 5 characters.';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const cleanName = form.name.trim();
      const cleanEmail = form.email.trim();
      const cleanSubject = form.subject.trim();
      const cleanMessage = form.message.trim();

      const result = await submitContactInquiry({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });

      setReceipt({
        id: result.refCode || result.id,
        receivedAt: result.receivedAt,
        submittedSubject: cleanSubject,
        submittedMessage: cleanMessage,
      });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setServerError(
        `Could not reach the message database right now. You can email ${contactEmail} directly using the button below.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${contactEmail}`;
    }
  };

  return (
    <section
      id="contact"
      className="mx-auto max-w-[1440px] px-6 py-16 sm:py-20 md:px-12 md:py-28 border-t border-[var(--border-hairline)] overflow-x-clip"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Left Column: Editorial CTA & Direct Links */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-10">
          <div>
            <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
              05. Contact
            </p>
            <ScrollKineticHeading
              text="HAVE AN IDEA?"
              className="mt-3 font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[0.95] text-[#111111] dark:text-[#EAE9E3] headline-balance"
            />
            <ScrollKineticHeading
              text="LET'S BUILD IT."
              accentWord="BUILD"
              className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[0.95] text-[#345CFF] dark:text-[#5778FF] headline-balance"
            />
            <p className="mt-6 text-base text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed max-w-md">
              <WaveWordLine text="Open to Software Developer, Full Stack Developer, and Machine Learning Engineer roles, internships, and select creative engineering collaborations." />
            </p>
          </div>

          <div className="space-y-6 pt-8 border-t border-[var(--border-hairline)]">
            <div>
              <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
                Direct Email
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-display text-lg sm:text-2xl font-bold text-[#111111] dark:text-[#EAE9E3] hover:text-[#345CFF] transition-colors break-all sm:break-normal"
                >
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[#5C5C58] dark:text-[#9C9C95] hover:text-[#111111] dark:hover:text-[#EAE9E3] hover:border-[#345CFF] transition-colors min-h-[36px]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#345CFF]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
              <a
                href={safeLinkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#111111] dark:text-[#EAE9E3] hover:text-[#345CFF] transition-colors py-1"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={safeGithub}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#111111] dark:text-[#EAE9E3] hover:text-[#345CFF] transition-colors py-1"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onDownloadResume}
                disabled={isDownloadingResume}
                className="inline-flex items-center gap-1.5 text-[#345CFF] dark:text-[#5778FF] hover:underline underline-offset-4 py-1"
              >
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                <span>{isDownloadingResume ? 'Generating PDF...' : 'Resume (PDF)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Validated Database-Persisted Form */}
        <motion.div
          initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <div className="bg-[#F2F1EC] dark:bg-[#151518] border border-[var(--border-hairline)] p-6 sm:p-10">
            {receipt ? (
              <div className="py-8 space-y-6">
                <p className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
                  INQUIRY SAVED · REF {receipt.id}
                </p>
                <h3 className="font-display text-3xl font-bold text-[#111111] dark:text-[#EAE9E3]">
                  Message delivered to Adarsh.
                </h3>
                <p className="text-sm text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed max-w-lg">
                  Your message was saved permanently in the database at{' '}
                  <span className="font-mono-tech">
                    {new Date(receipt.receivedAt).toLocaleString()}
                  </span>
                  . Adarsh will review it and reply to your email shortly.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] px-6 py-3 text-xs font-semibold hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white transition-colors min-h-[44px]"
                  >
                    Send Another Message
                  </button>
                  <a
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(receipt.submittedSubject)}&body=${encodeURIComponent(receipt.submittedMessage)}`}
                    className="inline-flex items-center gap-2 border border-[var(--border-hairline)] hover:border-[#345CFF] px-5 py-3 text-xs font-semibold text-[#111111] dark:text-[#EAE9E3] transition-colors min-h-[44px]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send Copy via Email App</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#5C5C58] dark:text-[#9C9C95] mb-2"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Rohan Sharma"
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-4 py-3 text-sm text-[#111111] dark:text-[#EAE9E3] placeholder:text-[#777777] focus:border-[#345CFF] focus:outline-none min-h-[44px]"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#5C5C58] dark:text-[#9C9C95] mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-4 py-3 text-sm text-[#111111] dark:text-[#EAE9E3] placeholder:text-[#777777] focus:border-[#345CFF] focus:outline-none min-h-[44px]"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#5C5C58] dark:text-[#9C9C95] mb-2"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Software Developer Role / Project Collaboration"
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-4 py-3 text-sm text-[#111111] dark:text-[#EAE9E3] placeholder:text-[#777777] focus:border-[#345CFF] focus:outline-none min-h-[44px]"
                  />
                  {fieldErrors.subject && (
                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                      {fieldErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#5C5C58] dark:text-[#9C9C95] mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell me about the role, timeline, or idea you'd like to discuss."
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-4 py-3 text-sm text-[#111111] dark:text-[#EAE9E3] placeholder:text-[#777777] focus:border-[#345CFF] focus:outline-none resize-y"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {serverError && (
                  <div role="alert" className="space-y-2">
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {serverError}
                    </p>
                    <a
                      href={`mailto:${contactEmail}?subject=${encodeURIComponent(form.subject || 'Portfolio Inquiry')}&body=${encodeURIComponent(`From: ${form.name} (${form.email})\n\n${form.message}`)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#345CFF] dark:text-[#5778FF] underline underline-offset-4"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open pre-filled message in Email App</span>
                    </a>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                    Saved directly to {profile.fullName.split(' ')[0] || 'Adarsh'}&apos;s inbox database.
                  </span>

                  <motion.button
                    type="submit"
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    disabled={submitting}
                    className="inline-flex items-center gap-2.5 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-7 py-3.5 text-sm font-semibold transition-colors min-h-[44px] disabled:opacity-60"
                    data-cursor="Send"
                  >
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
