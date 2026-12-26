import type { ReactNode, FormEvent } from 'react';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Info,
  CheckCircle,
  AlertTriangle,
  Send,
  Briefcase,
} from 'lucide-react';
import { Alert } from '../components/ui';
import { createInquiry } from '../api/inquiries';
import { motion, AnimatePresence } from 'framer-motion';

const FOCUS_PRESETS = [
  {
    label: 'Speech Therapy',
    category: 'family',
    discipline: 'SLP',
    message: 'Looking for Speech-Language Pathology (SLP) placement support and weekly scheduling.',
    pillClass: 'bg-[#E5F3FF] text-[#152238] hover:bg-[#1FA2DF] hover:text-[#0E1C31]',
  },
  {
    label: 'Clinic Staffing',
    category: 'organization',
    discipline: '',
    message: 'Seeking Occupational or Physical Therapy staffing for our outpatient clinic.',
    pillClass: 'bg-[#FFF6E5] text-[#152238] hover:bg-[#F5A623] hover:text-[#0E1C31]',
  },
  {
    label: 'Clinician Roles',
    category: 'therapist',
    discipline: '',
    message: 'Licensed therapist exploring full-time or flexible telehealth placement opportunities.',
    pillClass: 'bg-[#F3EFFB] text-[#152238] hover:bg-[#845EC2] hover:text-white',
  },
  {
    label: 'General Question',
    category: 'other',
    discipline: '',
    message: 'General partnership inquiry for TheraLink placement coordination.',
    pillClass: 'bg-[#FFEBE8] text-[#152238] hover:bg-[#F2543D] hover:text-white',
  },
];

const BASE_FIELD_CLASS =
  'w-full rounded-xl border bg-white px-4 py-3 font-[\'Mulish\'] text-sm text-[#152238] placeholder:text-[#44474D]/60 focus:border-[#00658E] focus:ring-2 focus:ring-[#00658E]/20 focus:outline-none transition-colors';

export default function ContactPage(): ReactNode {
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const vacancyParam = searchParams.get('vacancy');
  const planParam = searchParams.get('plan');
  const refParam = searchParams.get('ref')?.trim() || '';
  const referralCode = refParam || localStorage.getItem('theralink_referral_code') || '';

  useEffect(() => {
    if (refParam) {
      localStorage.setItem('theralink_referral_code', refParam);
    }
  }, [refParam]);

  const getVacancyDisplayName = (slug: string) => {
    switch (slug) {
      case 'speech-language-pathologist':
        return 'Speech-Language Pathologist (SLP)';
      case 'pediatric-occupational-therapist':
        return 'Pediatric Occupational Therapist';
      case 'clinical-behavioral-specialist':
        return 'Clinical Behavioral Specialist (BCBA)';
      default:
        return slug
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
    }
  };

  // Form State
  const [inquiryType, setInquiryType] = useState('other');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [location, setLocation] = useState('');
  const [preferredContact, setPreferredContact] = useState('email');
  const [therapistTypeNeeded, setTherapistTypeNeeded] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  // Validation & Submission UX State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [srAnnouncement, setSrAnnouncement] = useState('');

  // Handle Query Prefill
  useEffect(() => {
    if (vacancyParam) {
      setInquiryType('therapist');
    } else if (typeParam === 'organization') {
      setInquiryType('organization');
    } else if (typeParam === 'family') {
      setInquiryType('family');
    } else if (typeParam === 'therapist') {
      setInquiryType('therapist');
    } else {
      setInquiryType('other');
    }

    if (planParam) {
      setMessage(
        `I am interested in becoming a recruitment partner under the ${planParam} Plan. Please contact me with more information.`
      );
    }
  }, [typeParam, vacancyParam, planParam]);

  // Validation Logic
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Please enter your name.';
    }

    if (!message.trim()) {
      newErrors.message = 'Please enter your message or inquiry details.';
    }

    if (!email.trim() && !phone.trim()) {
      newErrors.contact = 'At least one contact method (Email or Phone) is required.';
    } else if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        newErrors.emailFormat = 'Please enter a valid email address.';
      }
    }

    if (inquiryType === 'organization' && !orgName.trim()) {
      newErrors.orgName = 'Please enter your organization name.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setSrAnnouncement(
        `Form submission failed. There are ${Object.keys(newErrors).length} errors in the form.`
      );
    }

    return Object.keys(newErrors).length === 0;
  };

  // Submit Handler (Real API hook)
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSuccess(false);
    setErrors({});

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSrAnnouncement('Submitting your inquiry, please wait...');

    try {
      await createInquiry({
        inquiry_type: inquiryType,
        name,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        organization_name: orgName.trim() || undefined,
        location: location.trim() || undefined,
        preferred_contact_method: preferredContact,
        therapist_type_needed: therapistTypeNeeded || undefined,
        message,
        consent,
        vacancy_context: vacancyParam || undefined,
        referral_code: referralCode || undefined,
      });

      setIsSubmitting(false);
      setIsSuccess(true);
      setSrAnnouncement('Inquiry submitted successfully. Thank you!');

      setName('');
      setEmail('');
      setPhone('');
      setOrgName('');
      setLocation('');
      setTherapistTypeNeeded('');
      setMessage('');
      setConsent(false);
      setErrors({});
    } catch (err: unknown) {
      setIsSubmitting(false);
      const newErrors: Record<string, string> = {};
      if (err && typeof err === 'object') {
        const apiErr = err as {
          contact?: string;
          detail?: string;
          non_field_errors?: string[];
        };
        if (apiErr.contact) {
          newErrors.contact = apiErr.contact;
        }
        if (apiErr.detail) {
          newErrors.submit = apiErr.detail;
        } else if (apiErr.non_field_errors) {
          newErrors.submit = apiErr.non_field_errors.join(' ');
        } else {
          newErrors.submit =
            'Failed to submit inquiry. Please check your inputs and try again.';
        }
      } else {
        newErrors.submit =
          'A network error occurred. Please check your connection and try again.';
      }
      setErrors(newErrors);
      setSrAnnouncement('Submission failed. Please correct errors and try again.');
    }
  };

  return (
    <div className="py-4 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* LEFT 4-COL: CREAM SIDEBAR WITH OFFICE & VERTICAL TIMELINE */}
      <motion.aside
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="lg:col-span-4 rounded-3xl bg-[#FAF7F2] border border-[#D8DCE3] p-7 sm:p-8 space-y-8"
      >
        <div>
          <div className="flex items-center gap-1.5 mb-4" aria-hidden="true">
            <span className="h-1 w-5 rounded-full bg-[#1FA2DF]" />
            <span className="h-1 w-5 rounded-full bg-[#F5A623]" />
            <span className="h-1 w-5 rounded-full bg-[#845EC2]" />
            <span className="h-1 w-5 rounded-full bg-[#F2543D]" />
          </div>
          <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
            Get In Touch
          </span>
          <h1 className="font-['Urbanist'] text-4xl leading-tight font-extrabold text-[#152238] mt-1 m-0">
            Start an <span className="text-[#00658E]">Inquiry</span>
          </h1>
          <p className="font-['Mulish'] text-sm text-[#44474D] mt-2.5 leading-relaxed m-0">
            Please select your category below so our placement coordinators can check network matches for your need.
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="pt-6 border-t border-[#D8DCE3]">
          <p className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#152238] mb-5">
            Placement Timelines
          </p>
          <div className="space-y-4">
            {[
              {
                num: '1',
                bg: 'bg-[#1FA2DF]',
                title: 'Submit Details:',
                text: 'Logged securely with our coordination desk.',
              },
              {
                num: '2',
                bg: 'bg-[#F5A623]',
                title: 'Network Match:',
                text: 'Reviewed within 1–2 business days.',
              },
              {
                num: '3',
                bg: 'bg-[#14B8A6]',
                title: 'Direct Follow-up:',
                text: 'Via your preferred email or phone.',
              },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.15 + idx * 0.08 }}
                className="flex items-start gap-3"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${step.bg} text-[#0E1C31] font-['Plus_Jakarta_Sans'] text-xs font-bold`}
                >
                  {step.num}
                </span>
                <p className="font-['Mulish'] text-xs text-[#44474D] leading-relaxed m-0">
                  <strong className="text-[#152238]">{step.title}</strong> {step.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Office Summary */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="rounded-2xl bg-white border border-[#D8DCE3] p-5 text-xs transition-shadow hover:shadow-sm"
        >
          <p className="font-['Urbanist'] text-base font-extrabold text-[#152238] mb-3">
            TheraLink Office
          </p>
          <div className="flex flex-col gap-3">
            <p className="font-['Mulish'] text-[#44474D] leading-relaxed">
              100 Health Science Parkway, Suite 400, Boston, MA 02110
            </p>
            <p>
              <a
                href="mailto:coordinator@theralink-recruitment.com"
                className="text-[#00658E] font-semibold hover:underline"
              >
                coordinator@theralink-recruitment.com
              </a>
            </p>
            <p className="font-['Mulish'] text-[#152238] font-semibold">
              +1 (800) 555-0182 · Mon–Fri, 9–5 EST
            </p>
          </div>
        </motion.div>
      </motion.aside>

      {/* RIGHT 8-COL: INQUIRY FORM + INTERACTIVE FOCUS PRESETS */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
        className="lg:col-span-8 rounded-3xl border border-[#D8DCE3] bg-white p-7 sm:p-10 shadow-sm"
      >
        <div className="pb-6 mb-6 border-b border-[#D8DCE3]">
          <p className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#00658E] mb-3 m-0">
            Quick Focus Presets (Optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {FOCUS_PRESETS.map((preset) => (
              <motion.button
                key={preset.label}
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
                onClick={() => {
                  setInquiryType(preset.category);
                  setTherapistTypeNeeded(preset.discipline);
                  setMessage(preset.message);
                  setErrors({});
                }}
                className={`rounded-full px-4 py-1.5 font-['Plus_Jakarta_Sans'] text-xs font-semibold transition-colors cursor-pointer border-0 ${preset.pillClass}`}
              >
                {preset.label}
              </motion.button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Screen Reader Announcements */}
          <div aria-live="polite" className="sr-only">
            {srAnnouncement}
          </div>

          {isSuccess && (
            <Alert
              variant="success"
              title="Inquiry Received"
              icon={<CheckCircle size={20} />}
              description={`Thank you! Your inquiry${vacancyParam ? ` regarding the ${getVacancyDisplayName(vacancyParam)} role` : ''} has been logged. A TheraLink placement coordinator will review details and follow up shortly.`}
            />
          )}

          {errors.contact && (
            <Alert
              variant="error"
              title="Contact Info Required"
              icon={<AlertTriangle size={20} />}
              description={errors.contact}
            />
          )}

          {errors.submit && (
            <Alert
              variant="error"
              title="Submission Failed"
              icon={<AlertTriangle size={20} />}
              description={errors.submit}
            />
          )}

          {/* Category + Full Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="inquiryType"
                className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
              >
                I am contacting as:
              </label>
              <select
                id="inquiryType"
                value={inquiryType}
                onChange={(e) => {
                  setInquiryType(e.target.value);
                  setErrors({});
                }}
                className={`${BASE_FIELD_CLASS} border-[#D8DCE3]`}
              >
                <option value="organization">Healthcare Organization / Clinic / Provider</option>
                <option value="family">Family / Caregiver / Individual Client</option>
                <option value="therapist">Qualified Therapist (Joining Talent Pool)</option>
                <option value="other">Other General Inquiry</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="name"
                className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
              >
                Full Name:
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${BASE_FIELD_CLASS} ${errors.name ? 'border-[#EF4444]' : 'border-[#D8DCE3]'}`}
              />
              {errors.name && (
                <span className="block mt-1 text-xs text-[#EF4444] font-medium">{errors.name}</span>
              )}
            </div>
          </div>

          {/* Adaptive Instructions */}
          <AnimatePresence mode="wait">
            {inquiryType === 'family' && (
              <motion.div
                key="family-alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <Alert
                  variant="warning"
                  title="Family Privacy Guidance"
                  icon={<Info size={18} />}
                  description="To safeguard personal data, do not write clinical diagnoses or policy ID numbers in the message. A coordinator will call you to discuss specific client care parameters."
                />
              </motion.div>
            )}

            {inquiryType === 'organization' && (
              <motion.div
                key="org-alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <Alert
                  variant="info"
                  title="Clinic Placement Info"
                  icon={<Info size={18} />}
                  description="Please share specific details such as hours needed, caseload specialties, and school district/site location details in the message box."
                />
              </motion.div>
            )}

            {inquiryType === 'therapist' && (
              <motion.div
                key="therapist-alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4"
              >
                {vacancyParam && (
                  <Alert
                    variant="info"
                    title={`Responding to Vacancy: ${getVacancyDisplayName(vacancyParam)}`}
                    icon={<Briefcase size={18} />}
                    description="Your inquiry will be flagged with this active opportunity context. A placement coordinator will review your credentials for this role."
                  />
                )}
                <Alert
                  variant="info"
                  title="Talent Pool Onboarding Notice"
                  icon={<Info size={18} />}
                  description="Credential verification (checking licenses and reference logs) is required before we can present matching assignments."
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Conditional B2B Organization Name */}
          {inquiryType === 'organization' && (
            <div>
              <label
                htmlFor="orgName"
                className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
              >
                Organization / Clinic Name:
              </label>
              <input
                id="orgName"
                type="text"
                placeholder="e.g. Valley Rehab Clinic"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className={`${BASE_FIELD_CLASS} ${errors.orgName ? 'border-[#EF4444]' : 'border-[#D8DCE3]'}`}
              />
              {errors.orgName && (
                <span className="block mt-1 text-xs text-[#EF4444] font-medium">{errors.orgName}</span>
              )}
            </div>
          )}

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="email"
                  className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
                >
                  Email Address:
                </label>
                <span className="text-xs text-[#44474D]">* Provide either</span>
              </div>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${BASE_FIELD_CLASS} ${
                  errors.emailFormat || errors.contact ? 'border-[#EF4444]' : 'border-[#D8DCE3]'
                }`}
              />
              {(errors.emailFormat || errors.contact) && (
                <span className="block mt-1 text-xs text-[#EF4444] font-medium">
                  {errors.emailFormat || errors.contact}
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="phone"
                  className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
                >
                  Phone Number:
                </label>
                <span className="text-xs text-[#44474D]">* Provide either</span>
              </div>
              <input
                id="phone"
                type="tel"
                placeholder="e.g. (555) 019-2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${BASE_FIELD_CLASS} ${errors.contact ? 'border-[#EF4444]' : 'border-[#D8DCE3]'}`}
              />
            </div>
          </div>

          {/* Location & Preferred Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="location"
                className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
              >
                Location (City, State):
              </label>
              <input
                id="location"
                type="text"
                placeholder="e.g. Boston, MA"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`${BASE_FIELD_CLASS} border-[#D8DCE3]`}
              />
            </div>

            <div>
              <label
                htmlFor="preferredContact"
                className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
              >
                Preferred Contact:
              </label>
              <select
                id="preferredContact"
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value)}
                className={`${BASE_FIELD_CLASS} border-[#D8DCE3]`}
              >
                <option value="email">Email Correspondence</option>
                <option value="phone">Phone Call / Callback</option>
              </select>
            </div>
          </div>

          {/* Conditional Therapist Discipline */}
          {(inquiryType === 'organization' || inquiryType === 'family') && (
            <div>
              <label
                htmlFor="therapistTypeNeeded"
                className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
              >
                Therapy Discipline Needed:
              </label>
              <select
                id="therapistTypeNeeded"
                value={therapistTypeNeeded}
                onChange={(e) => setTherapistTypeNeeded(e.target.value)}
                className={`${BASE_FIELD_CLASS} border-[#D8DCE3]`}
              >
                <option value="">Select discipline (Optional)</option>
                <option value="OT">Occupational Therapy (OT)</option>
                <option value="PT">Physical Therapy (PT)</option>
                <option value="SLP">Speech-Language Pathology (SLP)</option>
                <option value="behavioral">Behavioral / ABA Therapy</option>
                <option value="other">Other Specialty</option>
              </select>
            </div>
          )}

          {/* Message Box */}
          <div>
            <label
              htmlFor="message"
              className="block font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238] mb-2"
            >
              Inquiry Details &amp; Needs:
            </label>
            <textarea
              id="message"
              rows={4}
              placeholder={
                inquiryType === 'organization'
                  ? 'Outlines role specialties, target start date, and caseload hours.'
                  : inquiryType === 'therapist'
                    ? 'Briefly list your active state licenses and preferred placement settings.'
                    : 'Please summarize type of support (e.g. speech, motor skills) and scheduling goals.'
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${BASE_FIELD_CLASS} resize-y ${
                errors.message ? 'border-[#F5A623]' : 'border-[#D8DCE3]'
              }`}
            />
            <div className="flex items-center justify-between mt-1.5 text-xs text-[#44474D]">
              <span>* Keep diagnostic details confidential</span>
              <span>{message.length} characters</span>
            </div>
            {errors.message && (
              <span className="block mt-1 text-xs text-[#B45309] font-semibold">
                {errors.message}
              </span>
            )}
          </div>

          {/* Consent */}
          <label
            htmlFor="consent"
            className="flex items-start gap-3 text-xs text-[#44474D] leading-relaxed cursor-pointer"
          >
            <input
              id="consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#D8DCE3] text-[#152238] cursor-pointer"
            />
            <span>
              I consent to having TheraLink process my submitted details to coordinate matches in compliance with information privacy standards.
            </span>
          </label>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.15 }}
            className="w-full rounded-full bg-[#152238] hover:bg-[#0E1C31] disabled:opacity-60 px-6 py-4 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#F8FAFC] flex items-center justify-center gap-2 transition-colors cursor-pointer border-0"
          >
            <span>{isSubmitting ? 'Sending Request...' : 'Submit Inquiry'}</span>
            <Send size={16} aria-hidden="true" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
