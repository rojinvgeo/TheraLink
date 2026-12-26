import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  CreditCard,
  Briefcase,
  Building2,
  CheckCircle,
  User,
  ClipboardList,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function RecruitmentPartnerPlanPage(): ReactNode {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/partner/register');
  };

  const benefits = [
    {
      text: '3 Years Validity',
      icon: <Clock size={18} />,
      iconBoxClass: 'bg-[#E5F3FF] text-[#00658E]',
      cardClass: 'bg-white',
    },
    {
      text: 'One-time Payment',
      icon: <CreditCard size={18} />,
      iconBoxClass: 'bg-[#FFF6E5] text-[#152238]',
      cardClass: 'bg-white',
    },
    {
      text: 'Access to Opportunities',
      icon: <Briefcase size={18} />,
      iconBoxClass: 'bg-[#F3EFFB] text-[#573093]',
      cardClass: 'bg-white',
    },
    {
      text: 'Partner Dashboard',
      icon: <Building2 size={18} />,
      iconBoxClass: 'bg-[#FFEBE8] text-[#152238]',
      cardClass: 'bg-white',
    },
    {
      text: 'Dedicated Support',
      icon: <CheckCircle size={18} />,
      iconBoxClass: 'bg-[#E6F8F5] text-[#0D9488]',
      cardClass: 'sm:col-span-2 bg-[#FAF7F2]',
    },
  ];

  const steps = [
    {
      title: 'Create Account',
      icon: <User size={22} />,
      iconBoxClass: 'bg-[#E5F3FF] text-[#00658E]',
    },
    {
      title: 'Complete Details',
      icon: <ClipboardList size={22} />,
      iconBoxClass: 'bg-[#FFF6E5] text-[#152238]',
    },
    {
      title: 'Make Payment',
      icon: <CreditCard size={22} />,
      iconBoxClass: 'bg-[#F3EFFB] text-[#573093]',
    },
    {
      title: 'Start Working',
      icon: <CheckCircle2 size={22} />,
      iconBoxClass: 'bg-[#E6F8F5] text-[#0D9488]',
    },
  ];

  return (
    <div className="flex flex-col gap-14 pb-4">
      {/* 1. HERO & PRICING SPLIT SECTION */}
      <section className="py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Heading and Benefits */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7 flex flex-col text-left"
        >
          <div className="flex items-center gap-1.5 mb-4" aria-hidden="true">
            <span className="h-1 w-5 rounded-full bg-[#1FA2DF]" />
            <span className="h-1 w-5 rounded-full bg-[#F5A623]" />
            <span className="h-1 w-5 rounded-full bg-[#845EC2]" />
            <span className="h-1 w-5 rounded-full bg-[#F2543D]" />
          </div>

          <h1 className="font-['Urbanist'] text-4xl sm:text-5xl leading-tight font-extrabold text-[#152238] text-balance m-0">
            Become a
            <br />
            <span className="text-[#00658E]">Recruitment Partner</span>
          </h1>
          <p className="font-['Mulish'] text-base sm:text-lg text-[#44474D] mt-4 leading-relaxed max-w-2xl text-pretty m-0">
            Join TheraLink’s partner network and expand your reach. Our partners enjoy exclusive benefits and long-term opportunities.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {benefits.map((benefit) => (
              <div
                key={benefit.text}
                className={`flex items-center gap-3.5 rounded-2xl border border-[#D8DCE3] p-3.5 ${benefit.cardClass}`}
              >
                <span
                  className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${benefit.iconBoxClass}`}
                >
                  {benefit.icon}
                </span>
                <span className="font-['Urbanist'] font-bold text-[#152238] text-sm md:text-base">
                  {benefit.text}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column: Deep Navy Membership Card */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-5"
        >
          <div className="rounded-3xl bg-[#152238] text-[#F8FAFC] p-8 sm:p-10 border border-[#334155] text-center flex flex-col items-center">
            <span className="inline-flex items-center rounded-full bg-[#1FA2DF] px-3.5 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#0E1C31]">
              Recruitment Partner Plan
            </span>

            <div className="mt-6 pb-6 border-b border-[#334155] w-full">
              <h2 className="font-['Urbanist'] text-5xl font-extrabold text-[#F8FAFC] tabular-nums m-0">
                ₹2,500
              </h2>
              <p className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#14B8A6] tracking-wide mt-2 m-0">
                3 Years Validity
              </p>
            </div>

            <button
              type="button"
              onClick={handleGetStarted}
              className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#0E1C31] transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
            >
              Get Started Now
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* 2. HOW IT WORKS ON WARM CREAM */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative left-1/2 -translate-x-1/2 w-screen bg-[#FAF7F2] border-y border-[#D8DCE3] py-14"
      >
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 mb-3" aria-hidden="true">
              <span className="h-1 w-5 rounded-full bg-[#1FA2DF]" />
              <span className="h-1 w-5 rounded-full bg-[#F5A623]" />
              <span className="h-1 w-5 rounded-full bg-[#845EC2]" />
              <span className="h-1 w-5 rounded-full bg-[#F2543D]" />
            </div>
            <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] m-0">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl bg-white border border-[#D8DCE3] p-6 flex flex-col items-center text-center gap-4"
              >
                <span
                  className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 ${step.iconBoxClass}`}
                >
                  {step.icon}
                </span>
                <h4 className="font-['Urbanist'] font-bold text-[#152238] text-base m-0">
                  {step.title}
                </h4>
              </div>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
