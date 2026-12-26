import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  UserSearch,
  ShieldAlert,
  Clock,
} from 'lucide-react';
import { Badge } from '../components/ui';
import { motion } from 'framer-motion';

export default function OrganizationsPage(): ReactNode {
  const navigate = useNavigate();

  const challenges = [
    {
      icon: <UserSearch size={22} />,
      topBorderClass: 'border-t-[#0D9488]',
      hoverBorderClass: 'hover:border-[#0D9488]/60',
      iconBoxClass: 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]/20',
      title: 'Sourcing Qualified Specialists',
      desc: 'Finding therapists with specialized pediatric or adult certifications is time-consuming.',
    },
    {
      icon: <ShieldAlert size={22} />,
      topBorderClass: 'border-t-[#1FA2DF]',
      hoverBorderClass: 'hover:border-[#1FA2DF]/60',
      iconBoxClass: 'bg-[#EFF6FF] text-[#00658E] border-[#1FA2DF]/25',
      title: 'Screening Friction',
      desc: 'Checking credentials, references, and licensing details requires deep clinical understanding.',
    },
    {
      icon: <Clock size={22} />,
      topBorderClass: 'border-t-[#F5A623]',
      hoverBorderClass: 'hover:border-[#F5A623]/70',
      iconBoxClass: 'bg-[#FFF7ED] text-[#B45309] border-[#F5A623]/30',
      title: 'Onboarding Lag',
      desc: 'Delays in placements lead to service disruptions and patient care bottlenecks.',
    },
  ];

  const benefits = [
    {
      icon: <ShieldCheck size={20} />,
      iconBoxClass: 'bg-[#F0FDFA] text-[#0D9488]',
      title: 'Verified Talent Pool',
      desc: 'Every therapist is pre-screened for active state licenses and background checks.',
    },
    {
      icon: <Zap size={20} />,
      iconBoxClass: 'bg-[#EFF6FF] text-[#00658E]',
      title: 'Reduced Placement Timelines',
      desc: 'Our curated networks allow coordinators to identify matching candidates within days.',
    },
    {
      icon: <Users size={20} />,
      iconBoxClass: 'bg-[#F0FDFA] text-[#0D9488]',
      title: 'Flexible Staffing Terms',
      desc: 'Support temporary contracts, contract-to-hire arrangements, or direct staffing.',
    },
  ];

  return (
    <div className="flex flex-col gap-12 pb-8">
      {/* BRAND-ARC HERO HEADER */}
      <section className="relative left-1/2 -translate-x-1/2 w-screen -mt-8 bg-[#FAF7F2] border-b border-[#D8DCE3] py-12 lg:py-14">
        <div className="mx-auto max-w-[1200px] px-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl overflow-hidden border border-[#D8DCE3] bg-[#152238] grid grid-cols-1 lg:grid-cols-12 relative"
          >
            <div className="lg:col-span-8 p-8 sm:p-10 lg:p-12 flex flex-col justify-center relative z-10">
              <Badge
                variant="teal"
                icon={<Building2 size={12} />}
                className="w-fit mb-4 uppercase tracking-wider text-xs"
                style={{
                  backgroundColor: 'rgba(31, 162, 223, 0.14)',
                  color: '#1FA2DF',
                  border: '1px solid rgba(31, 162, 223, 0.35)',
                }}
              >
                For Healthcare &amp; Educational Providers
              </Badge>
              <h1 className="font-['Urbanist'] text-3xl sm:text-4xl lg:text-5xl leading-tight font-extrabold text-[#F8FAFC] text-balance m-0">
                Therapist Staffing &amp; Recruitment Support
              </h1>
              <p className="font-['Mulish'] text-base sm:text-lg text-[#CBD5E1] mt-4 leading-relaxed max-w-[650px] text-pretty m-0">
                TheraLink helps clinics, schools, and care systems secure credentialed occupational, physical, speech, and behavioral therapists. We manage screening so you can manage care.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/contact?type=organization')}
                  className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#0E1C31] inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                >
                  Request Hiring Support
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/centre/register')}
                  className="rounded-full border border-white/30 hover:bg-white/10 hover:border-[#85CFFF] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#F8FAFC] transition-colors cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                >
                  Register Your Centre
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/centre/login')}
                  className="px-4 py-3 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#CBD5E1] hover:text-white transition-colors cursor-pointer bg-transparent border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                >
                  Centre Sign In
                </button>
              </div>
            </div>

            <div
              className="hidden lg:flex lg:col-span-4 relative items-center justify-center overflow-hidden"
              aria-hidden="true"
            >
              <svg className="w-full h-full min-h-[300px]" viewBox="0 0 360 340" fill="none">
                <circle cx="260" cy="170" r="190" stroke="#1FA2DF" strokeOpacity="0.22" strokeWidth="1.5" />
                <circle cx="260" cy="170" r="145" stroke="#0D9488" strokeOpacity="0.35" strokeWidth="2" />
                <circle cx="260" cy="170" r="100" stroke="#1FA2DF" strokeOpacity="0.45" strokeWidth="2" />
                <circle
                  cx="260"
                  cy="170"
                  r="56"
                  fill="#0D9488"
                  fillOpacity="0.14"
                  stroke="#0D9488"
                  strokeOpacity="0.6"
                  strokeWidth="1.5"
                />
                <circle cx="155" cy="95" r="5" fill="#F5A623" />
                <circle cx="115" cy="215" r="4" fill="#1FA2DF" />
                <circle cx="205" cy="270" r="4" fill="#0D9488" />
              </svg>
            </div>
          </motion.div>
        </div>
      </section>

      {/* HIRING CHALLENGES SECTION */}
      <section className="flex flex-col gap-6 pt-2">
        <div className="flex flex-col gap-1.5">
          <span className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            The Challenge
          </span>
          <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] m-0">
            Overcoming Staffing Friction
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {challenges.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className={`rounded-2xl bg-white border border-[#D8DCE3] border-t-4 ${item.topBorderClass} ${item.hoverBorderClass} hover:-translate-y-0.5 hover:shadow-md transition-all p-7 flex flex-col gap-4 h-full`}
            >
              <div
                className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${item.iconBoxClass}`}
              >
                {item.icon}
              </div>
              <div>
                <h4 className="font-['Urbanist'] font-bold text-lg text-[#152238] mb-2 m-0">
                  {item.title}
                </h4>
                <p className="font-['Mulish'] text-sm text-[#44474D] leading-relaxed m-0">
                  {item.desc}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* THERALINK STAFFING SUPPORT SOLUTION */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl bg-[#FAF7F2] border border-[#D8DCE3] p-7 sm:p-8 lg:p-10 flex flex-col gap-6"
      >
        <h2 className="font-['Urbanist'] text-2xl lg:text-3xl font-extrabold text-[#152238] m-0">
          How TheraLink Coordinates Placements
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-2xl bg-white border border-[#D8DCE3] p-6 flex items-start gap-3.5"
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${benefit.iconBoxClass}`}
              >
                {benefit.icon}
              </div>
              <div>
                <h4 className="font-['Urbanist'] font-bold text-base text-[#152238] mb-1 m-0">
                  {benefit.title}
                </h4>
                <p className="font-['Mulish'] text-xs sm:text-sm text-[#44474D] leading-relaxed m-0">
                  {benefit.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* BOTTOM CTA BANNER */}
      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-[#152238] border border-[#D8DCE3] px-7 py-9 sm:px-10 sm:py-10 text-center flex flex-col items-center gap-4 relative overflow-hidden"
      >
        <h3 className="font-['Urbanist'] text-2xl lg:text-3xl font-extrabold text-[#F8FAFC] m-0 relative z-10">
          Need specialized therapy talent?
        </h3>
        <p className="font-['Mulish'] text-sm sm:text-base text-[#CBD5E1] max-w-[520px] leading-relaxed m-0 relative z-10">
          Connect with a placement manager. We will review your staffing goals and match credentialed specialists.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-1 relative z-10">
          <button
            type="button"
            onClick={() => navigate('/contact?type=organization')}
            className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-6 py-3 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#0E1C31] inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
          >
            Request Hiring Support
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/centre/register')}
            className="rounded-full border border-white/30 hover:bg-white/10 hover:border-[#85CFFF] px-6 py-3 font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#F8FAFC] transition-colors cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
          >
            Register Your Centre
          </button>
        </div>
      </motion.section>
    </div>
  );
}
