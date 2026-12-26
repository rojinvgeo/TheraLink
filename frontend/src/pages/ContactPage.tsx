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
import { Input, Select, Alert } from '../components/ui';
import { createInquiry } from '../api/inquiries';
import { motion } from 'framer-motion';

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
      <aside className="lg:col-span-4 rounded-3xl bg-[#FAF7F2] border border-[#D8DCE3] p-7 sm:p-8 space-y-8">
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
        <div className="space-y-4 pt-6 border-t border-[#D8DCE3]">
          <p className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#152238] m-0">
            Placement Timelines
          </p>
          <div className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1FA2DF] text-[#0E1C31] font-['Plus_Jakarta_Sans'] text-xs font-bold">
              1
            </span>
            <p className="font-['Mulish'] text-xs text-[#44474D] leading-relaxed m-0">
              <strong className="text-[#152238]">Submit Details:</strong> Logged securely with our coordination desk.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5A623] text-[#0E1C31] font-['Plus_Jakarta_Sans'] text-xs font-bold">
              2
            </span>
            <p className="font-['Mulish'] text-xs text-[#44474D] leading-relaxed m-0">
              <strong className="text-[#152238]">Network Match:</strong> Reviewed within 1–2 business days.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14B8A6] text-[#0E1C31] font-['Plus_Jakarta_Sans'] text-xs font-bold">
              3
            </span>
            <p className="font-['Mulish'] text-xs text-[#44474D] leading-relaxed m-0">
              <strong className="text-[#152238]">Direct Follow-up:</strong> Via your preferred email or phone.
            </p>
          </div>
        </div>

        {/* Office Summary */}
        <div className="rounded-2xl bg-white border border-[#D8DCE3] p-5 space-y-2.5 text-xs">
          <p className="font-['Urbanist'] text-base font-extrabold text-[#152238] m-0">
            TheraLink Office
          </p>
          <p className="font-['Mulish'] text-[#44474D] m-0">
            100 Health Science Parkway, Suite 400, Boston, MA 02110
          </p>
          <p className="m-0">
            <a
              href="mailto:coordinator@theralink-recruitment.com"
              className="text-[#00658E] font-semibold hover:underline"
            >
              coordinator@theralink-recruitment.com
            </a>
          </p>
          <p className="font-['Mulish'] text-[#152238] font-semibold m-0">
            +1 (800) 555-0182 · Mon–Fri, 9–5 EST
          </p>
        </div>
      </aside>

      {/* RIGHT 8-COL: INQUIRY FORM + INTERACTIVE FOCUS PRESETS */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="lg:col-span-8 rounded-3xl border border-[#D8DCE3] bg-white p-7 sm:p-10 shadow-xs"
      >
        <div className="pb-6 mb-6 border-b border-[#D8DCE3]">
          <p className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#00658E] mb-3 m-0">
            Quick Focus Presets (Optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {FOCUS_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setInquiryType(preset.category);
                  setTherapistTypeNeeded(preset.discipline);
                  setMessage(preset.message);
                  setErrors({});
                }}
                className={`rounded-full px-4 py-1.5 font-['Plus_Jakarta_Sans'] text-xs font-semibold transition-colors cursor-pointer border-0 ${preset.pillClass}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <label
                htmlFor="inquiryType"
                className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
              >
                I am contacting as:
              </label>
              <Select
                id="inquiryType"
                value={inquiryType}
                onChange={(e) => {
                  setInquiryType(e.target.value);
                  setErrors({});
                }}
                options={[
                  { value: 'organization', label: 'Healthcare Organization / Clinic / Provider' },
                  { value: 'family', label: 'Family / Caregiver / Individual Client' },
                  { value: 'therapist', label: 'Qualified Therapist (Joining Talent Pool)' },
                  { value: 'other', label: 'Other General Inquiry' },
                ]}
              />
            </div>

            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <label
                htmlFor="name"
                className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
              >
                Full Name:
              </label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
            </div>
          </div>

          {/* Adaptive Instructions */}
          {inquiryType === 'family' && (
            <Alert
              variant="warning"
              title="Family Privacy Guidance"
              icon={<Info size={18} />}
              description="To safeguard personal data, do not write clinical diagnoses or policy ID numbers in the message. A coordinator will call you to discuss specific client care parameters."
            />
          )}

          {inquiryType === 'organization' && (
            <Alert
              variant="info"
              title="Clinic Placement Info"
              icon={<Info size={18} />}
              description="Please share specific details such as hours needed, caseload specialties, and school district/site location details in the message box."
            />
          )}

          {inquiryType === 'therapist' && (
            <div className="flex flex-col gap-4">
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
            </div>
          )}

          {/* Conditional B2B Organization Name */}
          {inquiryType === 'organization' && (
            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <label
                htmlFor="orgName"
                className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
              >
                Organization / Clinic Name:
              </label>
              <Input
                id="orgName"
                placeholder="e.g. Valley Rehab Clinic"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                error={errors.orgName}
              />
            </div>
          )}

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="email"
                  className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
                >
                  Email Address:
                </label>
                <span className="text-xs text-[#44474D]">* Provide either</span>
              </div>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.emailFormat || errors.contact}
              />
            </div>

            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="phone"
                  className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
                >
                  Phone Number:
                </label>
                <span className="text-xs text-[#44474D]">* Provide either</span>
              </div>
              <Input
                id="phone"
                type="tel"
                placeholder="e.g. (555) 019-2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.contact ? ' ' : undefined}
              />
            </div>
          </div>

          {/* Location & Preferred Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <label
                htmlFor="location"
                className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
              >
                Location (City, State):
              </label>
              <Input
                id="location"
                placeholder="e.g. Boston, MA"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <label
                htmlFor="preferredContact"
                className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
              >
                Preferred Contact:
              </label>
              <Select
                id="preferredContact"
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value)}
                options={[
                  { value: 'email', label: 'Email Correspondence' },
                  { value: 'phone', label: 'Phone Call / Callback' },
                ]}
              />
            </div>
          </div>

          {/* Conditional Therapist Discipline */}
          {(inquiryType === 'organization' || inquiryType === 'family') && (
            <div className="flex flex-col gap-2 [&_.form-group]:mb-0">
              <label
                htmlFor="therapistTypeNeeded"
                className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
              >
                Therapy Discipline Needed:
              </label>
              <Select
                id="therapistTypeNeeded"
                value={therapistTypeNeeded}
                onChange={(e) => setTherapistTypeNeeded(e.target.value)}
                options={[
                  { value: '', label: 'Select discipline (Optional)' },
                  { value: 'OT', label: 'Occupational Therapy (OT)' },
                  { value: 'PT', label: 'Physical Therapy (PT)' },
                  { value: 'SLP', label: 'Speech-Language Pathology (SLP)' },
                  { value: 'behavioral', label: 'Behavioral / ABA Therapy' },
                  { value: 'other', label: 'Other Specialty' },
                ]}
              />
            </div>
          )}

          {/* Message Box */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="message"
              className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#152238]"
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
              className={`w-full rounded-xl border px-4 py-3 font-['Mulish'] text-sm text-[#152238] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-[#00658E] resize-y ${
                errors.message ? 'border-[#F5A623]' : 'border-[#D8DCE3]'
              }`}
            />
            <div className="flex items-center justify-between text-xs text-[#44474D]">
              <span>* Keep diagnostic details confidential</span>
              <span>{message.length} characters</span>
            </div>
            {errors.message && (
              <span className="text-xs text-[#B45309] font-semibold">{errors.message}</span>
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
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#152238] hover:bg-[#0E1C31] disabled:opacity-60 px-6 py-4 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#F8FAFC] flex items-center justify-center gap-2 transition-colors cursor-pointer border-0"
          >
            <span>{isSubmitting ? 'Sending Request...' : 'Submit Inquiry'}</span>
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
