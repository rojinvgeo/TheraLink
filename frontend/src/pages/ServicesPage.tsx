import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge } from '../components/ui';
import { NumberTicker } from '../components/ui/NumberTicker';
import { motion } from 'framer-motion';

export default function ServicesPage(): ReactNode {
  const navigate = useNavigate();

  const metrics = [
    { ticker: 1400, suffix: '+', label: 'Credentialed Therapists', dot: 'bg-[#14B8A6]' },
    { ticker: 42, suffix: ' States', label: 'Active Licensing Coverage', dot: 'bg-[#1FA2DF]' },
    { ticker: 48, suffix: ' Hours', label: 'B2B Candidate Shortlist', dot: 'bg-[#F5A623]' },
    { ticker: 100, suffix: '% Vetted', label: 'Primary-Source Verification', dot: 'bg-[#845EC2]' },
  ];

  const offerings = [
    {
      step: '01 · Organizations',
      stepColor: 'text-[#00658E]',
      bulletColor: 'text-[#1FA2DF]',
      cardHoverClass: 'hover:border-[#1FA2DF]/70 hover:shadow-md',
      ctaHoverClass: 'group-hover:text-[#00658E] hover:text-[#00658E]',
      title: 'B2B Hiring Solutions',
      description:
        'Sourcing, screening, and staffing solutions designed specifically for healthcare organizations, schools, and private clinics.',
      buttonText: 'View Clinic Pathway',
      route: '/for-organizations',
      bullets: [
        'Curated pipelines for occupational, physical, and speech therapists',
        'Reduced administrative sourcing friction and screening overhead',
        'Flexible placement matches (temporary, contract, or direct hire)',
      ],
    },
    {
      step: '02 · Families',
      stepColor: 'text-[#B45309]',
      bulletColor: 'text-[#F5A623]',
      cardHoverClass: 'hover:border-[#F5A623]/80 hover:shadow-md',
      ctaHoverClass: 'group-hover:text-[#B45309] hover:text-[#B45309]',
      title: 'B2C Family Therapist Search',
      description:
        'Approachable matching services connecting families and caregivers with trustworthy, qualified therapist specialists.',
      buttonText: 'View Family Pathway',
      route: '/for-families',
      bullets: [
        'Dedicated care coordination support for pediatric or adult needs',
        'Transparent verification guidelines to build trust',
        'Basic, low-friction initial inquiries to protect details privacy',
      ],
    },
    {
      step: '03 · Clinicians',
      stepColor: 'text-[#573093]',
      bulletColor: 'text-[#845EC2]',
      cardHoverClass: 'hover:border-[#845EC2]/70 hover:shadow-md',
      ctaHoverClass: 'group-hover:text-[#573093] hover:text-[#573093]',
      title: 'Verified Therapist Talent Pool',
      description:
        'Our centralized network of credentialed therapy practitioners open for placements and contract opportunities.',
      buttonText: 'View Therapist Pathway',
      route: '/for-therapists',
      bullets: [
        'Thorough license checking and clinical credentials screening',
        'Specialty matching (OT, PT, SLP, and behavioral fields)',
        'Active pipeline monitoring to optimize practitioner placements',
      ],
    },
    {
      step: '04 · Coordination',
      stepColor: 'text-[#0F766E]',
      bulletColor: 'text-[#14B8A6]',
      cardHoverClass: 'hover:border-[#14B8A6]/75 hover:shadow-md',
      ctaHoverClass: 'group-hover:text-[#0F766E] hover:text-[#0F766E]',
      title: 'Trusted Recruitment Coordination',
      description:
        'Assisted recruitment support from TheraLink specialists handling onboarding logistics and credential fit reviews.',
      buttonText: 'Start Triage Inquiry',
      route: '/contact',
      bullets: [
        'Dedicated recruitment managers tracking credential alignments',
        'Assisted screening, interviews support, and fit coordinating',
        'Secure lead logs to prevent information loss during placement',
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-12 pb-8">
      {/* EXECUTIVE SPLIT HERO BANNER */}
      <section className="relative left-1/2 -translate-x-1/2 w-screen -mt-8 bg-[#FAF7F2] border-b border-[#D8DCE3] py-12 lg:py-14">
        <div className="mx-auto max-w-[1200px] px-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl overflow-hidden border border-[#D8DCE3] bg-[#152238] grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
              <Badge
                variant="blue"
                className="w-fit mb-3 uppercase tracking-wider text-xs"
                style={{
                  backgroundColor: 'rgba(31, 162, 223, 0.14)',
                  color: '#1FA2DF',
                  borderColor: 'rgba(31, 162, 223, 0.35)',
                }}
              >
                Services Portfolio
              </Badge>
              <h1 className="font-['Urbanist'] text-4xl lg:text-5xl leading-tight font-extrabold text-[#F8FAFC] text-balance">
                Recruitment &amp; Placement Solutions
              </h1>
              <p className="font-['Mulish'] text-base sm:text-lg text-[#CBD5E1] mt-4 leading-relaxed text-pretty">
                TheraLink operates as a dedicated talent matchmaker. We evaluate qualifications and structure therapist matches to reduce hiring friction for organizations and families.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#services-grid"
                  className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#0E1C31] transition-colors no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                >
                  Explore Pathways
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="rounded-full border border-white/30 hover:bg-white/10 hover:border-[#85CFFF] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#F8FAFC] transition-colors cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                >
                  Start Inquiry
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 min-h-[320px] lg:min-h-[360px] relative">
              <img
                src="/images/services/services-hero.jpg"
                alt="Clinic director and recruitment advisor reviewing therapist candidate portfolios"
                className="h-full w-full object-cover"
              />
              <div
                className="hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#152238]/40 to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </motion.div>

          {/* SUBTLE METRICS STRIP */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-white border border-[#D8DCE3] hover:border-[#1FA2DF]/50 transition-colors px-6 py-4"
              >
                <span className={`inline-block w-2 h-2 rounded-full ${metric.dot} mb-1.5`} aria-hidden="true" />
                <p className="font-['Urbanist'] text-xl font-extrabold text-[#152238] m-0">
                  <NumberTicker value={metric.ticker} />
                  {metric.suffix}
                </p>
                <p className="font-['Mulish'] text-xs font-semibold text-[#44474D] mt-0.5 m-0">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-COLUMN STRUCTURED SERVICES GRID */}
      <section id="services-grid" className="pt-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
              Core Pathways
            </span>
            <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] mt-1 mb-0">
              Four Clinical Recruitment Pillars
            </h2>
          </div>
          <p className="font-['Mulish'] text-sm text-[#44474D] max-w-md m-0">
            Each pathway is purpose-built for a distinct participant in the care ecosystem, backed by dedicated coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {offerings.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className={`group rounded-2xl bg-white border border-[#D8DCE3] hover:-translate-y-0.5 transition-all p-7 flex flex-col h-full ${item.cardHoverClass}`}
            >
              <span
                className={`font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider ${item.stepColor}`}
              >
                {item.step}
              </span>

              <h3 className="font-['Urbanist'] text-xl font-bold text-[#152238] mt-2 mb-0 leading-snug md:min-h-[3.5rem]">
                {item.title}
              </h3>

              <p className="font-['Mulish'] text-sm text-[#44474D] mt-2.5 leading-relaxed mb-0 md:min-h-[5.75rem] lg:min-h-[7.25rem]">
                {item.description}
              </p>

              <ul className="list-none pl-0 mt-5 space-y-2 text-xs font-semibold text-[#152238] border-t border-[#D8DCE3] pt-4 mb-0 flex-1">
                {item.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2 leading-snug">
                    <span aria-hidden="true" className={`shrink-0 ${item.bulletColor}`}>
                      •
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => navigate(item.route)}
                className={`mt-6 inline-flex items-center gap-2 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#152238] transition-colors cursor-pointer bg-transparent border-0 p-0 text-left w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF] ${item.ctaHoverClass}`}
              >
                {item.buttonText}
                <ArrowRight size={16} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.article>
          ))}
        </div>
      </section>

      {/* AUDIENCE SELECTOR BOTTOM BANNER */}
      <motion.section
        id="triage"
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl bg-[#FAF7F2] border border-[#D8DCE3] px-7 py-6 lg:px-9 lg:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="flex flex-col gap-1">
          <h4 className="font-['Urbanist'] text-xl lg:text-2xl font-bold text-[#152238] m-0">
            Not sure where to begin?
          </h4>
          <p className="font-['Mulish'] text-sm text-[#44474D] leading-relaxed m-0">
            Select your path to get started with TheraLink.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/for-organizations')}
            className="rounded-full bg-white border border-[#1FA2DF] text-[#00658E] hover:bg-[#1FA2DF]/10 font-['Plus_Jakarta_Sans'] text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
          >
            Organizations
          </button>
          <button
            type="button"
            onClick={() => navigate('/for-families')}
            className="rounded-full bg-white border border-[#D9A25F] text-[#9A5B13] hover:bg-[#F5A623]/10 font-['Plus_Jakarta_Sans'] text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
          >
            Families
          </button>
          <button
            type="button"
            onClick={() => navigate('/for-therapists')}
            className="rounded-full bg-white border border-[#845EC2] text-[#573093] hover:bg-[#845EC2]/10 font-['Plus_Jakarta_Sans'] text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#845EC2]"
          >
            Therapists
          </button>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="rounded-full bg-[#F5A623] hover:bg-[#e59819] text-[#0E1C31] font-['Plus_Jakarta_Sans'] text-xs sm:text-sm font-bold px-6 py-2.5 inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
          >
            Start Inquiry
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </motion.section>
    </div>
  );
}
