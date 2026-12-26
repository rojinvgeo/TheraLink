import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SiteHeader } from '../components/layout/SiteHeader';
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
            <h1 className="font-arc-display text-[40px] sm:text-[56px] leading-tight font-extrabold text-[#152238] text-balance">
              One Connection. <span className="text-[#00658E]">Infinite Impact.</span>
            </h1>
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

          <div className="lg:col-span-6 relative flex justify-center">
            <div className="relative p-5 rounded-full border-4 border-[#1FA2DF]/30">
              <div className="p-4 rounded-full border-4 border-[#F5A623]/40">
                <img
                  src="/images/home/hero-therapist.jpg"
                  alt="Therapist working with a child"
                  className="h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] rounded-full object-cover"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* 5 Brand Pillars Strip */}
        <section id="services" className="bg-[#FAF7F2] border-y border-[#D8DCE3] py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[#1FA2DF] text-[32px]" aria-hidden="true">domain</span>
              <h2 className="font-arc-display font-bold text-[16px] leading-[26px] text-[#00658E]">B2B HIRING</h2>
              <p className="text-[14px] leading-[22px] text-[#44474D]">Find the right therapists for your organization</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[#F5A623] text-[32px]" aria-hidden="true">diversity_3</span>
              <h2 className="font-arc-display font-bold text-[16px] leading-[26px] text-[#152238]">B2C HIRING</h2>
              <p className="text-[14px] leading-[22px] text-[#44474D]">Connecting families with trusted therapy experts</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[#845EC2] text-[32px]" aria-hidden="true">groups</span>
              <h2 className="font-arc-display font-bold text-[16px] leading-[26px] text-[#573093]">TALENT POOL</h2>
              <p className="text-[14px] leading-[22px] text-[#44474D]">Curated database of qualified &amp; verified therapists</p>
            </div>
            <div id="trust" className="flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[#14B8A6] text-[32px]" aria-hidden="true">verified_user</span>
              <h2 className="font-arc-display font-bold text-[16px] leading-[26px] text-[#00658E]">TRUST &amp; QUALITY</h2>
              <p className="text-[14px] leading-[22px] text-[#44474D]">Verified professionals. Reliable placements. Better outcomes.</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[#F2543D] text-[32px]" aria-hidden="true">trending_up</span>
              <h2 className="font-arc-display font-bold text-[16px] leading-[26px] text-[#573093]">IMPACT &amp; LEGACY</h2>
              <p className="text-[14px] leading-[22px] text-[#44474D]">Building a stronger therapy community for generations</p>
            </div>
          </div>
        </section>

        {/* Preserved: Active Vacancies Preview (conditional) */}
        {vacancies.length > 0 && (
          <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-16">
            <VacanciesPreview vacancies={vacancies} />
          </div>
        )}

        {/* Therapist Talent Pool */}
        <section id="talent" className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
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
              Explore All 1,400+ →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TALENT_PROFILES.map((clinician) => (
              <div key={clinician.name} className={`rounded-2xl ${clinician.cardBg} p-4`}>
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
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="process" className="mx-auto max-w-7xl px-6 lg:px-10 pb-20">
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
        </section>

        {/* Preserved: Partner Centres & Testimonials (conditional) */}
        {(partnerCentres.length > 0 || testimonials.length > 0) && (
          <div className="mx-auto max-w-7xl px-6 lg:px-10 pb-20 flex flex-col gap-16">
            <PartnerCentresSection centres={partnerCentres} />
            <TestimonialsSection testimonials={testimonials} />
          </div>
        )}

        {/* Preserved: Recruitment Partner Program Section (styled with Brand-Arc theme colors & fonts) */}
        <section className="mx-auto max-w-7xl px-6 lg:px-10 pb-20">
          <div className="bg-[#FAF7F2] border border-[#D8DCE3] rounded-2xl p-8 md:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="flex flex-col gap-4 max-w-2xl text-left">
              <span className="w-fit bg-[#E5F3FF] text-[#00658E] border border-[#1FA2DF]/30 rounded-full px-3 py-1 font-arc-label text-[12px] leading-[16px] tracking-[0.5px] font-semibold uppercase">
                Partnership Program
              </span>
              <h2 className="font-arc-display text-[28px] md:text-[36px] leading-tight font-bold text-[#152238]">
                Become a TheraLink Recruitment Partner
              </h2>
              <p className="font-arc-body text-[16px] leading-[26px] text-[#44474D]">
                Streamline your healthcare staffing. Access a verified pool of speech, occupational, physical, and behavioral therapy specialists. We manage sourcing, pre-screening, and credential verification details so you can focus on patient care.
              </p>
            </div>

            <div className="flex-shrink-0 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => navigate('/recruitment-partner-plan')}
                className="w-full lg:w-auto min-w-[240px] rounded-full bg-[#152238] px-7 py-3.5 font-arc-label text-[15px] leading-[20px] font-semibold text-[#F8FAFC] hover:bg-[#0E1C31] transition-colors cursor-pointer"
              >
                Become a Recruitment Partner
              </button>
            </div>
          </div>
        </section>

        {/* Dark Navy Mission, Vision, Promise, Legacy Band */}
        <section id="mission" className="bg-[#152238] text-[#F8FAFC] py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
              <div>
                <p className="font-arc-display font-bold text-[#845EC2] mb-2">Our Mission</p>
                <p className="text-[14px] leading-[22px] text-[#CBD5E1]">
                  To connect the right therapist with the right opportunity for a better tomorrow.
                </p>
              </div>
              <div>
                <p className="font-arc-display font-bold text-[#F2543D] mb-2">Our Vision</p>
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
        </section>
      </main>

      <footer className="bg-[#0E1C31] py-6 text-center text-[14px] leading-[22px] text-[#CBD5E1]">
        B2B &amp; B2C Hiring Solutions | Therapist Talent Pool | Verified. Trusted. Transformative.
      </footer>
    </div>
  );
}
