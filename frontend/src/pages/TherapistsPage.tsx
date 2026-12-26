import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Briefcase,
  Star,
} from 'lucide-react';
import { Badge } from '../components/ui';
import { motion } from 'framer-motion';

export default function TherapistsPage(): ReactNode {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: <Briefcase size={22} />,
      topBorderClass: 'border-t-[#845EC2]',
      hoverBorderClass: 'hover:border-[#845EC2]/60',
      iconBoxClass: 'bg-[#F5F3FF] text-[#573093] border-[#845EC2]/25',
      title: 'Diverse Placements',
      desc: 'Discover clinical opportunities in schools, rehabilitation centers, hospitals, and in-home family settings.',
    },
    {
      icon: <ShieldCheck size={22} />,
      topBorderClass: 'border-t-[#0D9488]',
      hoverBorderClass: 'hover:border-[#0D9488]/60',
      iconBoxClass: 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]/20',
      title: 'Credential Verification Badge',
      desc: 'Boost hiring manager trust. We verify your active license standing and qualifications.',
    },
    {
      icon: <Star size={22} />,
      topBorderClass: 'border-t-[#1FA2DF]',
      hoverBorderClass: 'hover:border-[#1FA2DF]/60',
      iconBoxClass: 'bg-[#EFF6FF] text-[#00658E] border-[#1FA2DF]/25',
      title: 'Coordinated Matching',
      desc: 'Our placement team handles coordinate screening and scheduling, aligning clients to your specialties.',
    },
  ];

  const checklistItems = [
    'Active State Therapy License',
    'Clinical Background Check',
    'Professional Liability Insurance',
    'Clinical References',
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
                variant="purple"
                icon={<UserCheck size={12} />}
                className="w-fit mb-4 uppercase tracking-wider text-xs"
                style={{
                  backgroundColor: 'rgba(132, 94, 194, 0.18)',
                  color: '#C4B5FD',
                  border: '1px solid rgba(132, 94, 194, 0.42)',
                }}
              >
                For Therapy Practitioners
              </Badge>
              <h1 className="font-['Urbanist'] text-3xl sm:text-4xl lg:text-5xl leading-tight font-extrabold text-[#F8FAFC] text-balance m-0">
                Join TheraLink’s Verified Therapist Talent Pool
              </h1>
              <p className="font-['Mulish'] text-base sm:text-lg text-[#CBD5E1] mt-4 leading-relaxed max-w-[650px] text-pretty m-0">
                Are you a licensed occupational therapist, physical therapist, speech-language pathologist, or behavioral specialist? Connect with TheraLink to discover rewarding placements.
              </p>
              <div className="mt-8 flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/therapist/register')}
                    className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#0E1C31] inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                  >
                    Create Therapist Account
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/vacancies')}
                    className="rounded-full border border-white/30 hover:bg-white/10 hover:border-[#85CFFF] px-6 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#F8FAFC] transition-colors cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                  >
                    View Open Vacancies
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <button
                    type="button"
                    onClick={() => navigate('/therapist/login')}
                    className="rounded-full border border-white/20 hover:bg-white/10 hover:border-[#85CFFF] px-5 py-2 font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#E2E8F0] transition-colors cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                  >
                    Therapist Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/contact?type=therapist')}
                    className="inline-flex items-center gap-1.5 font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#CBD5E1] hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer bg-transparent border-0 px-1 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
                  >
                    Join the Talent Pool
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div
              className="hidden lg:flex lg:col-span-4 relative items-center justify-center overflow-hidden"
              aria-hidden="true"
            >
              <svg className="w-full h-full min-h-[300px]" viewBox="0 0 360 340" fill="none">
                <circle cx="260" cy="170" r="190" stroke="#845EC2" strokeOpacity="0.28" strokeWidth="1.5" />
                <circle cx="260" cy="170" r="145" stroke="#1FA2DF" strokeOpacity="0.34" strokeWidth="2" />
                <circle cx="260" cy="170" r="100" stroke="#845EC2" strokeOpacity="0.48" strokeWidth="2" />
                <circle
                  cx="260"
                  cy="170"
                  r="56"
                  fill="#845EC2"
                  fillOpacity="0.16"
                  stroke="#845EC2"
                  strokeOpacity="0.65"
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

      {/* WHY JOIN TALENT POOL */}
      <section className="flex flex-col gap-6 pt-2">
        <div className="flex flex-col gap-1.5">
          <span className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#573093]">
            Therapist Benefits
          </span>
          <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] m-0">
            Benefits of Joining Our Curated Network
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {benefits.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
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

      {/* CREDENTIAL VERIFICATION PARAMETERS */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-[#FAF7F2] border border-[#D8DCE3] p-7 sm:p-8 lg:p-10 flex flex-col gap-5"
      >
        <div>
          <h2 className="font-['Urbanist'] text-2xl lg:text-3xl font-extrabold text-[#152238] mb-2 m-0">
            Credentials Verification Checklist
          </h2>
          <p className="font-['Mulish'] text-sm sm:text-base text-[#44474D] m-0">
            To maintain placement standards, we ask joining therapists to submit verification records:
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {checklistItems.map((label) => (
            <div
              key={label}
              className="rounded-2xl bg-white border border-[#D8DCE3] hover:border-[#0D9488]/50 transition-colors px-4 py-4 flex items-center gap-3 font-['Mulish'] text-sm font-semibold text-[#152238]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center shrink-0">
                <CheckCircle size={17} aria-hidden="true" />
              </div>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </motion.section>

      {/* BOTTOM CTA BANNER */}
      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-[#152238] border border-[#D8DCE3] px-7 py-9 sm:px-10 sm:py-10 text-center flex flex-col items-center gap-4 relative overflow-hidden"
      >
        <svg
          className="absolute right-0 top-1/2 -translate-y-1/2 w-[320px] h-[320px] opacity-25 pointer-events-none"
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="240" cy="160" r="140" stroke="#845EC2" strokeWidth="1.5" />
          <circle cx="240" cy="160" r="100" stroke="#1FA2DF" strokeWidth="1.5" />
          <circle cx="240" cy="160" r="60" stroke="#0D9488" strokeWidth="1.5" />
        </svg>
        <h3 className="font-['Urbanist'] text-2xl lg:text-3xl font-extrabold text-[#F8FAFC] m-0 relative z-10">
          Ready to discover placement matches?
        </h3>
        <p className="font-['Mulish'] text-sm sm:text-base text-[#CBD5E1] max-w-[520px] leading-relaxed m-0 relative z-10">
          Connect with TheraLink and start our vetting check. We match specialists with school districts, clinical sites, and private families.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-1 relative z-10">
          <button
            type="button"
            onClick={() => navigate('/contact?type=therapist')}
            className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-6 py-3 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#0E1C31] inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
          >
            Join the Talent Pool
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </motion.section>
    </div>
  );
}
