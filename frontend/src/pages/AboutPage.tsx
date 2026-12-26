import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ClipboardCheck,
  Handshake,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';

type TrustKey = 'checks' | 'matching' | 'comms';

const TRUST_PILLARS: Array<{
  key: TrustKey;
  title: string;
  subtitle: string;
  badge: string;
  badgeClass: string;
  iconBgClass: string;
  icon: ReactNode;
  heading: string;
  body: string;
}> = [
  {
    key: 'checks',
    title: 'Strict Credential Checks',
    subtitle: 'State licensure & registration verification',
    badge: 'Pillar 01 · Verification',
    badgeClass: 'bg-[#E5F3FF] text-[#00658E]',
    iconBgClass: 'bg-[#E5F3FF] text-[#00658E]',
    icon: <ShieldCheck size={20} />,
    heading: 'Why Specialized Therapy Recruitment?',
    body: 'Therapy disciplines require precise qualification checks: state licensure tracking, pediatric and adult specialty certifications, and facility match coordination. TheraLink bridges the gap left by generalist agencies through pre-placement credential checks.',
  },
  {
    key: 'matching',
    title: 'Clear Placements Matching',
    subtitle: 'Setting-specific experience alignment',
    badge: 'Pillar 02 · Fit',
    badgeClass: 'bg-[#FFF6E5] text-[#152238]',
    iconBgClass: 'bg-[#FFF6E5] text-[#152238]',
    icon: <ClipboardCheck size={20} />,
    heading: 'Clear Placements Matching',
    body: 'We align client caseload requirements with verified therapist experience across Child Development Centres, clinics, and home settings.',
  },
  {
    key: 'comms',
    title: 'Humble, Direct Communication',
    subtitle: 'Clear boundaries & responsive follow-up',
    badge: 'Pillar 03 · Integrity',
    badgeClass: 'bg-[#F3EFFB] text-[#573093]',
    iconBgClass: 'bg-[#F3EFFB] text-[#573093]',
    icon: <Handshake size={20} />,
    heading: 'Humble, Direct Communication',
    body: 'We prioritize clear operational boundaries and responsive follow-up to keep private practitioner and family details secure.',
  },
];

const HOW_IT_WORKS_FLOWS = [
  {
    audience: 'For Therapists',
    pillClass: 'bg-[#1FA2DF] text-[#0E1C31]',
    buttonClass: 'bg-[#1FA2DF] hover:bg-[#1991c9] text-[#0E1C31]',
    ctaLabel: 'Explore Therapist Pathway',
    route: '/for-therapists',
    steps: [
      'Share your clinical qualifications, specialties, and preferred settings.',
      'Complete credential review to join our verified therapist talent pool.',
      'Connect with Child Development Centres, clinics, and families seeking your expertise.',
    ],
  },
  {
    audience: 'For Child Development Centres',
    pillClass: 'bg-[#F5A623] text-[#0E1C31]',
    buttonClass: 'bg-[#F5A623] hover:bg-[#e59819] text-[#0E1C31]',
    ctaLabel: 'Explore Centre Pathway',
    route: '/for-organizations',
    steps: [
      'Submit your hiring goals, therapy disciplines needed, and schedule.',
      'Review pre-screened, credential-verified therapists matched to your centre.',
      'Coordinate interviews and onboard the right specialist smoothly.',
    ],
  },
  {
    audience: 'For Referral Partners',
    pillClass: 'bg-[#14B8A6] text-[#0E1C31]',
    buttonClass: 'border border-[#334155] bg-[#152238] hover:bg-[#223350] text-[#F8FAFC]',
    ctaLabel: 'Explore Partner Program',
    route: '/recruitment-partner-plan',
    steps: [
      'Register your agency in the Recruitment Partner Program.',
      'Connect qualified therapy candidates with open centre and clinical needs.',
      'Track coordination requests and placement progress in your partner portal.',
    ],
  },
];

export default function AboutPage(): ReactNode {
  const navigate = useNavigate();
  const [activeTrust, setActiveTrust] = useState<TrustKey>('checks');
  const selectedPillar =
    TRUST_PILLARS.find((p) => p.key === activeTrust) ?? TRUST_PILLARS[0];

  return (
    <div className="flex flex-col pb-4">
      {/* 1. CENTERED CREAM HERO + BENTO PHOTO & VISION/MISSION */}
      <section className="relative left-1/2 -translate-x-1/2 w-screen -mt-8 bg-[#FAF7F2] border-b border-[#D8DCE3] py-12 lg:py-14">
        <div className="mx-auto max-w-[1200px] px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="flex items-center justify-center gap-1.5 mb-4" aria-hidden="true">
              <span className="h-1 w-5 rounded-full bg-[#1FA2DF]" />
              <span className="h-1 w-5 rounded-full bg-[#F5A623]" />
              <span className="h-1 w-5 rounded-full bg-[#845EC2]" />
              <span className="h-1 w-5 rounded-full bg-[#F2543D]" />
            </div>
            <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
              About Us
            </span>
            <h1 className="font-['Urbanist'] text-4xl sm:text-5xl leading-tight font-extrabold text-[#152238] mt-2 text-balance m-0">
              Connecting Clinical Talent with <span className="text-[#00658E]">Need</span>
            </h1>
            <p className="font-['Mulish'] text-base sm:text-lg text-[#44474D] mt-4 leading-relaxed text-pretty m-0">
              TheraLink operates as a specialized therapy recruitment and matching coordinator, establishing trust through strict credential reviews.
            </p>
          </motion.div>

          <div
            aria-labelledby="vision-mission-heading"
            className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            <h2 id="vision-mission-heading" className="sr-only">
              Vision and Mission
            </h2>

            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#D8DCE3] bg-white">
              <img
                src="/images/home/hero-therapist.jpg"
                alt="TheraLink coordinator introducing a credentialed therapist to a Child Development Centre director and family"
                className="w-full h-80 object-cover object-top"
              />
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              <article className="rounded-2xl bg-[#152238] text-[#F8FAFC] p-6 flex flex-col justify-between">
                <h3 className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#1FA2DF] m-0">
                  Our Vision
                </h3>
                <p className="font-['Mulish'] text-sm text-[#CBD5E1] mt-2 leading-relaxed m-0">
                  To build a trusted healthcare talent ecosystem where qualified therapists, Child Development Centres, and families connect effortlessly with confidence and clarity.
                </p>
              </article>

              <article className="rounded-2xl bg-white border border-[#D8DCE3] p-6 flex flex-col justify-between">
                <h3 className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E] m-0">
                  Our Mission
                </h3>
                <p className="font-['Mulish'] text-sm text-[#44474D] mt-2 leading-relaxed m-0">
                  To simplify therapy recruitment through credential verification, domain-focused matching, and structured support for practitioners, centres, and referral partners.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE TRUST PHILOSOPHY INSPECTOR */}
      <section className="py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
                Our Principles
              </span>
              <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] mt-1 m-0">
                Our Trust Philosophy
              </h2>
            </div>

            <div className="space-y-3" role="tablist" aria-label="Trust philosophy">
              {TRUST_PILLARS.map((pillar) => {
                const isActive = pillar.key === activeTrust;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTrust(pillar.key)}
                    className={`w-full text-left rounded-2xl border p-5 flex items-center gap-4 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#152238] bg-[#152238] text-[#F8FAFC]'
                        : 'border-[#D8DCE3] bg-white text-[#152238] hover:border-[#00658E]/50'
                    }`}
                  >
                    <span
                      className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${pillar.iconBgClass}`}
                    >
                      {pillar.icon}
                    </span>
                    <div>
                      <p className="font-['Urbanist'] text-base font-bold m-0">{pillar.title}</p>
                      <p
                        className={`font-['Mulish'] text-xs mt-0.5 m-0 ${
                          isActive ? 'text-[#CBD5E1]' : 'text-[#44474D]'
                        }`}
                      >
                        {pillar.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              role="tabpanel"
              className="rounded-2xl bg-[#FAF7F2] border border-[#D8DCE3] p-8 space-y-5"
            >
              <span
                className={`inline-flex rounded-full px-3.5 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold ${selectedPillar.badgeClass}`}
              >
                {selectedPillar.badge}
              </span>
              <h3 className="font-['Urbanist'] text-2xl lg:text-[28px] font-extrabold text-[#152238] m-0">
                {selectedPillar.heading}
              </h3>
              <p className="font-['Mulish'] text-base text-[#44474D] leading-relaxed m-0">
                {selectedPillar.body}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DEEP NAVY THREE CONNECTED PATHWAYS (HOW IT WORKS) */}
      <section
        aria-labelledby="how-it-works-heading"
        className="relative left-1/2 -translate-x-1/2 w-screen bg-[#152238] text-[#F8FAFC] py-14"
      >
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="mb-8">
            <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#1FA2DF]">
              Step-By-Step Guide
            </span>
            <h2
              id="how-it-works-heading"
              className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#F8FAFC] mt-1 m-0"
            >
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {HOW_IT_WORKS_FLOWS.map((flow) => (
              <article
                key={flow.route}
                className="rounded-2xl bg-[#0E1C31] border border-[#334155] p-7 flex flex-col justify-between"
              >
                <div>
                  <h3
                    className={`inline-flex rounded-full px-3 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold m-0 ${flow.pillClass}`}
                  >
                    {flow.audience}
                  </h3>
                  <ol className="list-none pl-0 mt-6 space-y-3 text-sm text-[#CBD5E1] mb-0">
                    {flow.steps.map((stepText, idx) => (
                      <li key={idx} className="font-['Mulish'] leading-relaxed">
                        {idx + 1}. {stepText}
                      </li>
                    ))}
                  </ol>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(flow.route)}
                  className={`mt-7 w-full rounded-full px-5 py-2.5 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-center transition-colors cursor-pointer ${flow.buttonClass}`}
                >
                  {flow.ctaLabel}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DISCLAIMER + CONTACT */}
      <section className="py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <div className="rounded-2xl bg-[#FFF6E5] border border-[#D8DCE3] p-7">
          <h3 className="font-['Urbanist'] text-base font-extrabold text-[#152238] m-0">
            Clinical Service Boundary Disclaimer
          </h3>
          <p className="font-['Mulish'] text-xs sm:text-sm text-[#44474D] mt-2 leading-relaxed m-0">
            TheraLink operates strictly as a specialized recruitment, placement coordination, and talent matchmaking partner. We are not a healthcare provider, do not deliver clinical care directly, and do not make medical diagnoses or prescribe treatment plans.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF7F2] border border-[#D8DCE3] p-7 flex flex-col justify-between">
          <div>
            <h3 className="font-['Urbanist'] text-xl font-extrabold text-[#152238] m-0">
              Have recruitment or placement goals?
            </h3>
            <p className="font-['Mulish'] text-sm text-[#44474D] mt-1 text-balance m-0">
              <a
                href="mailto:coordinator@theralink-recruitment.com"
                className="text-[#00658E] font-semibold hover:underline"
              >
                coordinator@theralink-recruitment.com
              </a>{' '}
              · Monday – Friday, 9:00 AM – 5:00 PM EST
            </p>
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="rounded-full bg-[#152238] hover:bg-[#0E1C31] px-6 py-3 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#F8FAFC] inline-flex items-center gap-2 transition-colors cursor-pointer border-0"
            >
              <span>Contact TheraLink</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
