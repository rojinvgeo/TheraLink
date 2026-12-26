import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SiteHeader } from '../components/layout/SiteHeader';
import { BlurFade } from '../components/ui/BlurFade';
import { NumberTicker } from '../components/ui/NumberTicker';
import { BorderBeam } from '../components/ui/BorderBeam';
import { getVacancies } from '../api/vacancies';
import { getTestimonials, getPartnerCentres } from '../api/showcase';
import type { Testimonial, PartnerCentre } from '../api/showcase';
import { VacanciesPreview } from '../features/vacancies/VacanciesPreview';
import { TestimonialsSection } from '../features/showcase/TestimonialsSection';
import { PartnerCentresSection } from '../features/showcase/PartnerCentresSection';
import type { Vacancy } from '../features/vacancies/vacancyTypes';
import '../styles/homepage-arc.css';

const TALENT_PROFILES = [
  {
    name: 'Dr. Maya Lin',
    credential: 'Speech-Language · CCC-SLP',
    image: '/images/home/clinician-maya.jpg',
    cardBg: 'bg-[#E5F3FF]/50',
  },
  {
    name: 'Marcus Vance',
    credential: 'Physical Therapy · DPT',
    image: '/images/home/clinician-marcus.jpg',
    cardBg: 'bg-[#FFF6E5]/60',
  },
  {
    name: 'Elena Rostova',
    credential: 'Occupational · OTR/L',
    image: '/images/home/clinician-elena.jpg',
    cardBg: 'bg-[#F3EFFB]/60',
  },
  {
    name: 'Dr. Samuel Osei',
    credential: 'Behavioral Health · BCBA',
    image: '/images/home/clinician-samuel.jpg',
    cardBg: 'bg-[#FFEBE8]/60',
  },
];

export default function HomePage(): ReactNode {
  const navigate = useNavigate();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [partnerCentres, setPartnerCentres] = useState<PartnerCentre[]>([]);

  useEffect(() => {
    document.title = 'Home - Therapy Staffing & Matching | TheraLink';
    getVacancies().then(setVacancies).catch(() => {});
    getTestimonials().then(setTestimonials).catch(() => {});
    getPartnerCentres().then(setPartnerCentres).catch(() => {});
  }, []);

  return (
    <div className="homepage-arc min-h-screen bg-white text-[#152238] font-arc-body antialiased">
      <SiteHeader />

      <main>
        {/* Hero: Signature Interlocking 4-Color Arc Framing */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-7xl px-6 lg:px-10 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-12"
        >
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-8 rounded-full bg-[#1FA2DF]" />
              <span className="h-2.5 w-8 rounded-full bg-[#F5A623]" />
              <span className="h-2.5 w-8 rounded-full bg-[#845EC2]" />
              <span className="h-2.5 w-8 rounded-full bg-[#F2543D]" />
            </div>
            <BlurFade inView={false} delay={0.05}>
              <h1 className="font-arc-display text-[40px] sm:text-[56px] leading-tight font-extrabold text-[#152238] text-balance">
                One Connection. <span className="text-[#00658E]">Infinite Impact.</span>
              </h1>
            </BlurFade>
            <p className="text-[18px] leading-[28px] text-[#44474D] max-w-lg">
              TheraLink unites therapists, organizations, and families in one trusted talent ecosystem—built for lasting care and human transformation.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/for-organizations"
                className="rounded-full bg-[#152238] px-7 py-3.5 font-arc-label text-[15px] leading-[20px] font-semibold text-[#F8FAFC] hover:bg-[#0E1C31] hover:text-[#F8FAFC] transition-colors"
              >
                Hire for Your Organization
              </Link>
              <Link
                to="/for-families"
                className="rounded-full border-2 border-[#152238] px-7 py-3.5 font-arc-label text-[15px] leading-[20px] font-semibold text-[#152238] hover:bg-[#FAF7F2] hover:text-[#152238] transition-colors"
              >
                Find Family Care
              </Link>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative flex justify-center"
          >
            <div className="relative p-5 rounded-full border-4 border-[#1FA2DF]/30">
              <div className="p-4 rounded-full border-4 border-[#F5A623]/40">
                <img
                  src="/images/home/hero-therapist.jpg"
                  alt="Therapist working with a child"
                  className="h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] rounded-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* 5 Brand Pillars Section */}
        <motion.section
          id="services"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#FAF7F2] border-y border-[#D8DCE3] py-20"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            {/* Header with Signature 4-Color Brand Arc */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-3" aria-hidden="true">
                  <span className="h-1.5 w-7 rounded-full bg-[#1FA2DF]" />
                  <span className="h-1.5 w-7 rounded-full bg-[#F5A623]" />
                  <span className="h-1.5 w-7 rounded-full bg-[#845EC2]" />
                  <span className="h-1.5 w-7 rounded-full bg-[#F2543D]" />
                </div>
                <span className="font-arc-label text-[12px] leading-[16px] font-semibold uppercase tracking-[0.5px] text-[#00658E]">
                  The TheraLink Ecosystem
                </span>
                <h2 className="font-arc-display text-[32px] lg:text-[40px] leading-[46px] tracking-[-0.75px] font-extrabold text-[#152238] mt-1.5">
                  Five pillars built for care and connection.
                </h2>
              </div>
              <p className="text-[16px] leading-[26px] text-[#44474D] max-w-md">
                One trusted talent ecosystem uniting healthcare organizations, families, and vetted clinicians for lasting outcomes.
              </p>
            </div>

            {/* Tier 1: Primary Audience Pathways */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* 01 · B2B Hiring */}
              <Link
                to="/for-organizations"
                className="group relative overflow-hidden rounded-3xl bg-[#152238] p-9 text-[#F8FAFC] flex flex-col justify-between min-h-[250px] hover:bg-[#0E1C31] transition-colors no-underline"
              >
                <BorderBeam colorFrom="#1FA2DF" colorTo="#F5A623" duration={8} borderWidth={1.5} />
                <svg className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 opacity-15" viewBox="0 0 200 200" fill="none" aria-hidden="true">
                  <circle cx="100" cy="100" r="90" stroke="#1FA2DF" strokeWidth="2" />
                  <circle cx="100" cy="100" r="64" stroke="#1FA2DF" strokeWidth="2" />
                </svg>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#1FA2DF] px-3.5 py-1.5 font-arc-label text-xs font-bold text-[#152238]">
                      <span className="material-symbols-outlined text-[17px]" aria-hidden="true">domain</span>
                      01 · B2B HIRING
                    </span>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#334155] text-[#CBD5E1] group-hover:border-[#1FA2DF] group-hover:text-[#1FA2DF] transition-colors">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
                    </span>
                  </div>
                  <h3 className="font-arc-display text-[28px] leading-[34px] tracking-[-0.25px] font-bold text-[#F8FAFC]">
                    For Healthcare Organizations
                  </h3>
                  <p className="text-[16px] leading-[26px] text-[#CBD5E1] mt-2.5 max-w-lg">
                    Staff outpatient clinics, school districts, and hospital rehab teams with pre-vetted SLP, OT, PT, and BCBA clinicians in 48 hours.
                  </p>
                </div>
                <div className="relative z-10 mt-8 pt-5 border-t border-[#334155] flex items-center justify-between text-[14px] leading-[22px]">
                  <span className="font-semibold text-[#1FA2DF]">48-hour curated shortlist</span>
                  <span className="font-arc-label font-semibold text-[#F8FAFC] group-hover:text-[#1FA2DF] transition-colors">
                    Hire for your team →
                  </span>
                </div>
              </Link>

              {/* 02 · B2C Hiring */}
              <Link
                to="/for-families"
                className="group relative overflow-hidden rounded-3xl bg-white border border-[#D8DCE3] p-9 flex flex-col justify-between min-h-[250px] hover:border-[#F5A623] transition-colors no-underline"
              >
                <svg className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 opacity-25" viewBox="0 0 200 200" fill="none" aria-hidden="true">
                  <circle cx="100" cy="100" r="90" stroke="#F5A623" strokeWidth="2" />
                  <circle cx="100" cy="100" r="64" stroke="#F5A623" strokeWidth="2" />
                </svg>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-3.5 py-1.5 font-arc-label text-xs font-bold text-[#152238]">
                      <span className="material-symbols-outlined text-[17px]" aria-hidden="true">diversity_3</span>
                      02 · B2C HIRING
                    </span>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8DCE3] text-[#44474D] group-hover:border-[#F5A623] group-hover:text-[#152238] transition-colors">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
                    </span>
                  </div>
                  <h3 className="font-arc-display text-[28px] leading-[34px] tracking-[-0.25px] font-bold text-[#152238]">
                    For Families &amp; Individuals
                  </h3>
                  <p className="text-[16px] leading-[26px] text-[#44474D] mt-2.5 max-w-lg">
                    Connect directly with compassionate, background-checked therapists for in-home, clinic, or teletherapy care tailored to your schedule.
                  </p>
                </div>
                <div className="relative z-10 mt-8 pt-5 border-t border-[#D8DCE3] flex items-center justify-between text-[14px] leading-[22px]">
                  <span className="font-semibold text-[#152238]">100% background checked</span>
                  <span className="font-arc-label font-semibold text-[#00658E] group-hover:text-[#152238] transition-colors">
                    Find family care →
                  </span>
                </div>
              </Link>
            </div>

            {/* Tier 2: Unified 3-Pillar Foundation Bar */}
            <div className="rounded-3xl bg-white border border-[#D8DCE3] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#D8DCE3] overflow-hidden">
              <a href="#talent" className="group p-8 flex items-start gap-4 hover:bg-[#F3EFFB]/35 transition-colors no-underline">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F3EFFB] text-[#573093]">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">groups</span>
                </span>
                <div>
                  <span className="font-arc-label text-xs font-bold text-[#573093]">03 · TALENT POOL</span>
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238] mt-1">
                    <NumberTicker value={1400} startValue={1100} suffix="+" /> Vetted Clinicians
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D] mt-1.5">
                    Active speech, physical, occupational, and behavioral therapists across 42 states.
                  </p>
                </div>
              </a>

              <a id="trust" href="#process" className="group p-8 flex items-start gap-4 hover:bg-[#E6F8F5]/35 transition-colors no-underline">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E6F8F5] text-[#00658E]">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">verified_user</span>
                </span>
                <div>
                  <span className="font-arc-label text-xs font-bold text-[#00658E]">04 · TRUST &amp; QUALITY</span>
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238] mt-1">
                    Primary-Source Verified
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D] mt-1.5">
                    Every clinician passes license checks, peer interviews, and a 90-day guarantee.
                  </p>
                </div>
              </a>

              <a href="#mission" className="group p-8 flex items-start gap-4 hover:bg-[#FFEBE8]/35 transition-colors no-underline">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFEBE8] text-[#152238]">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">trending_up</span>
                </span>
                <div>
                  <span className="font-arc-label text-xs font-bold text-[#152238]">05 · IMPACT &amp; LEGACY</span>
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238] mt-1">
                    Built for Lasting Care
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D] mt-1.5">
                    Sustainable caseloads and long-term retention so therapists and families thrive.
                  </p>
                </div>
              </a>
            </div>
          </div>
        </motion.section>

        {/* Preserved: Active Vacancies Preview (conditional) */}
        {vacancies.length > 0 && <VacanciesPreview vacancies={vacancies} />}

        {/* Therapist Talent Pool */}
        <motion.section
          id="talent"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-7xl px-6 lg:px-10 py-20"
        >
          <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
            <div>
              <span className="font-arc-label text-[12px] leading-[16px] tracking-[0.5px] font-semibold uppercase text-[#845EC2]">
                Verified Talent Pool
              </span>
              <h2 className="font-arc-display text-[32px] lg:text-[40px] leading-[46px] tracking-[-0.75px] font-bold text-[#152238] mt-1">
                Clinicians ready to connect
              </h2>
            </div>
            <Link to="/for-therapists" className="font-arc-label text-[15px] leading-[20px] font-semibold text-[#00658E] hover:text-[#152238]">
              Explore All <NumberTicker value={1400} startValue={1100} suffix="+" /> →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TALENT_PROFILES.map((clinician, idx) => (
              <motion.div
                key={clinician.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
              >
                <Link
                  to="/for-therapists"
                  className={`block rounded-2xl ${clinician.cardBg} border border-transparent hover:border-[#D8DCE3] p-4 transition-all hover:shadow-md no-underline`}
                >
                  <img
                    src={clinician.image}
                    alt={clinician.name}
                    className="h-60 w-full rounded-xl object-cover mb-4"
                  />
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238]">
                    {clinician.name}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D]">
                    {clinician.credential}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* How It Works */}
        <motion.section
          id="process"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-7xl px-6 lg:px-10 pb-20"
        >
          <div className="rounded-2xl border border-[#D8DCE3] p-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div>
              <span className="font-arc-display text-[28px] leading-[34px] font-extrabold text-[#00658E]">
                01 · Recruit
              </span>
              <p className="text-[14px] leading-[22px] text-[#44474D] mt-2">
                Share your organizational staffing brief or family care goals.
              </p>
            </div>
            <div>
              <span className="font-arc-display text-[28px] leading-[34px] font-extrabold text-[#845EC2]">
                02 · Connect
              </span>
              <p className="text-[14px] leading-[22px] text-[#44474D] mt-2">
                Meet verified therapists matched to specialty, licensure, and culture.
              </p>
            </div>
            <div>
              <span className="font-arc-display text-[28px] leading-[34px] font-extrabold text-[#573093]">
                03 · Transform
              </span>
              <p className="text-[14px] leading-[22px] text-[#44474D] mt-2">
                Build lasting therapeutic relationships with ongoing TheraLink support.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Preserved: Partner Centres & Testimonials (conditional) */}
        {(partnerCentres.length > 0 || testimonials.length > 0) && (
          <div className="mx-auto max-w-7xl px-6 lg:px-10 pb-20 flex flex-col gap-16">
            <PartnerCentresSection centres={partnerCentres} />
            <TestimonialsSection testimonials={testimonials} />
          </div>
        )}

        {/* Preserved: Recruitment Partner Program Section (Executive Value Split UI) */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-7xl px-6 lg:px-10 pb-20"
        >
          <div className="relative rounded-3xl bg-[#FAF7F2] border border-[#D8DCE3] p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <BorderBeam colorFrom="#845EC2" colorTo="#1FA2DF" duration={10} borderWidth={1.5} />
            {/* Left 7 Cols: Value Proposition & Action */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 mb-4" aria-hidden="true">
                <span className="h-1.5 w-6 rounded-full bg-[#1FA2DF]" />
                <span className="h-1.5 w-6 rounded-full bg-[#F5A623]" />
                <span className="h-1.5 w-6 rounded-full bg-[#845EC2]" />
                <span className="h-1.5 w-6 rounded-full bg-[#F2543D]" />
              </div>
              <span className="font-arc-label text-[12px] leading-[16px] font-semibold uppercase tracking-[0.5px] text-[#00658E]">
                Partnership Program
              </span>
              <h2 className="font-arc-display text-[32px] lg:text-[40px] leading-[46px] tracking-[-0.75px] font-extrabold text-[#152238] mt-2 text-balance">
                Become a TheraLink Recruitment Partner
              </h2>
              <p className="text-[16px] leading-[26px] text-[#44474D] mt-4 max-w-xl text-pretty">
                Streamline your healthcare staffing with direct access to pre-vetted SLP, OT, PT, and BCBA clinicians. We handle sourcing, primary-source verification, and credentialing so your clinical leaders can focus on patient care.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => navigate('/recruitment-partner-plan')}
                  className="rounded-full bg-[#152238] px-7 py-3.5 font-arc-label text-[15px] leading-[20px] font-semibold text-[#F8FAFC] hover:bg-[#0E1C31] transition-colors cursor-pointer"
                >
                  Become a Recruitment Partner
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 font-arc-label text-[15px] leading-[20px] font-semibold text-[#152238] hover:text-[#00658E] transition-colors no-underline"
                >
                  Request Partner Brief{' '}
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Right 5 Cols: Three Executive Proof Points */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#D8DCE3] p-8 divide-y divide-[#D8DCE3]">
              <div className="pb-5 flex items-start gap-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F3FF] text-[#00658E]">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">schedule</span>
                </span>
                <div>
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238]">
                    48-Hour Curated Shortlists
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D] mt-1">
                    Receive matched, interview-ready clinicians within two business days.
                  </p>
                </div>
              </div>

              <div className="py-5 flex items-start gap-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F8F5] text-[#00658E]">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>
                </span>
                <div>
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238]">
                    Primary-Source Verified
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D] mt-1">
                    Active state licensure, background checks, and clinical peer screening complete.
                  </p>
                </div>
              </div>

              <div className="pt-5 flex items-start gap-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF6E5] text-[#152238]">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">handshake</span>
                </span>
                <div>
                  <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238]">
                    90-Day Placement Guarantee
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#44474D] mt-1">
                    Zero-risk replacement coverage and dedicated retention check-ins.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Dark Navy Mission, Vision, Promise, Legacy Band */}
        <motion.section
          id="mission"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#152238] text-[#F8FAFC] py-20"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
              <div>
                <p className="font-arc-display font-bold text-[#B794F4] mb-2">Our Mission</p>
                <p className="text-[14px] leading-[22px] text-[#CBD5E1]">
                  To connect the right therapist with the right opportunity for a better tomorrow.
                </p>
              </div>
              <div>
                <p className="font-arc-display font-bold text-[#FF7A66] mb-2">Our Vision</p>
                <p className="text-[14px] leading-[22px] text-[#CBD5E1]">
                  To be the global leader in therapy recruitment and talent innovation.
                </p>
              </div>
              <div>
                <p className="font-arc-display font-bold text-[#F5A623] mb-2">Our Promise</p>
                <p className="text-[14px] leading-[22px] text-[#CBD5E1]">
                  Quality. Compassion. Integrity. Every connection we make matters.
                </p>
              </div>
              <div>
                <p className="font-arc-display font-bold text-[#1FA2DF] mb-2">Our Legacy</p>
                <p className="text-[14px] leading-[22px] text-[#CBD5E1]">
                  Empowering lives. Strengthening communities. Shaping futures.
                </p>
              </div>
            </div>
            <div id="contact" className="border-t border-[#334155] pt-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h2 className="font-arc-display text-[28px] leading-[34px] font-bold text-[#F8FAFC]">
                  We don&apos;t just fill roles. We build better futures.
                </h2>
                <p className="text-[14px] leading-[22px] text-[#CBD5E1] mt-1">
                  RECRUIT · CONNECT · TRANSFORM
                </p>
              </div>
              <Link
                to="/contact"
                className="rounded-full bg-[#F5A623] px-8 py-4 font-arc-label text-[15px] leading-[20px] font-semibold text-[#0E1C31] hover:bg-[#F5A623]/90 hover:text-[#0E1C31] transition-colors"
              >
                Connect With TheraLink
              </Link>
            </div>
          </div>
        </motion.section>
      </main>

      <footer className="bg-[#0E1C31] py-6 text-center text-[14px] leading-[22px] text-[#CBD5E1]">
        B2B &amp; B2C Hiring Solutions | Therapist Talent Pool | Verified. Trusted. Transformative.
      </footer>
    </div>
  );
}
