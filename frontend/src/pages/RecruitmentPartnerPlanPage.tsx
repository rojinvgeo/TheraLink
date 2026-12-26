import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  CreditCard,
  Briefcase,
  LayoutDashboard,
  Headphones,
  CheckCircle2,
  UserPlus,
  ClipboardList,
  Rocket,
  ShieldCheck,
  Users,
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
      title: '3 Years Validity',
      desc: 'Full 36-month active partner access',
      icon: <Clock size={20} />,
      iconBoxClass: 'bg-[#E5F3FF] text-[#00658E]',
      cardClass: 'bg-white',
    },
    {
      title: 'One-time Payment',
      desc: 'No monthly subscriptions or renewals',
      icon: <CreditCard size={20} />,
      iconBoxClass: 'bg-[#FFF6E5] text-[#152238]',
      cardClass: 'bg-white',
    },
    {
      title: 'Access to Opportunities',
      desc: 'Curated SLP, OT, PT & BCBA openings',
      icon: <Briefcase size={20} />,
      iconBoxClass: 'bg-[#F3EFFB] text-[#573093]',
      cardClass: 'bg-white',
    },
    {
      title: 'Partner Dashboard',
      desc: 'Track submissions & match status live',
      icon: <LayoutDashboard size={20} />,
      iconBoxClass: 'bg-[#FFEBE8] text-[#152238]',
      cardClass: 'bg-white',
    },
    {
      title: 'Dedicated Support',
      desc: 'Direct onboarding guidance and priority coordination from the TheraLink team',
      icon: <Headphones size={20} />,
      iconBoxClass: 'bg-[#E6F8F5] text-[#00658E]',
      cardClass: 'sm:col-span-2 bg-[#FAF7F2]',
    },
  ];

  const planHighlights = [
    'Immediate access to verified placement openings',
    'Full Partner Dashboard & candidate tracking',
    'Dedicated TheraLink partner support desk',
  ];

  const steps = [
    {
      step: 'STEP 01',
      title: 'Create Account',
      desc: 'Register your recruitment partner profile with your contact and agency details.',
      icon: <UserPlus size={22} />,
      iconBoxClass: 'bg-[#E5F3FF] text-[#00658E]',
    },
    {
      step: 'STEP 02',
      title: 'Complete Details',
      desc: 'Add your geographic focus, clinical specialties, and verification credentials.',
      icon: <ClipboardList size={22} />,
      iconBoxClass: 'bg-[#FFF6E5] text-[#152238]',
    },
    {
      step: 'STEP 03',
      title: 'Make Payment',
      desc: 'Complete the one-time ₹2,500 partner fee to unlock 3 years of full access.',
      icon: <CreditCard size={22} />,
      iconBoxClass: 'bg-[#F3EFFB] text-[#573093]',
    },
    {
      step: 'STEP 04',
      title: 'Start Working',
      desc: 'Log into your Partner Dashboard, browse open roles, and connect clinicians.',
      icon: <Rocket size={22} />,
      iconBoxClass: 'bg-[#E6F8F5] text-[#00658E]',
    },
  ];

  const assurances = [
    {
      title: 'Zero Hidden Renewals',
      desc: 'Single ₹2,500 payment covers 3 full years',
      icon: <ShieldCheck size={22} />,
    },
    {
      title: '1,400+ Vetted Clinicians',
      desc: 'Active SLP, OT, PT & BCBA talent ecosystem',
      icon: <Users size={22} />,
    },
    {
      title: 'Dedicated Partner Desk',
      desc: 'Direct support for every placement cycle',
      icon: <Headphones size={22} />,
    },
  ];

  return (
    <div className="flex flex-col pb-4">
      {/* 1. HERO: VALUE PROPOSITION + DEEP NAVY MEMBERSHIP CARD */}
      <section className="py-8 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column */}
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
          <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
            Partnership Program
          </span>
          <h1 className="font-['Urbanist'] text-4xl sm:text-5xl leading-tight font-extrabold text-[#152238] mt-2 text-balance m-0">
            Become a <span className="text-[#00658E]">Recruitment Partner</span>
          </h1>
          <p className="font-['Mulish'] text-base sm:text-lg text-[#44474D] mt-4 leading-relaxed text-pretty max-w-2xl m-0">
            Join TheraLink’s partner network and expand your reach across clinics, school districts, and private family placements with long-term partner benefits.
          </p>

          {/* 5 Core Benefits with Brand-Arc Tinted Circular Badges */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className={`flex items-center gap-3.5 rounded-2xl border border-[#D8DCE3] p-3.5 ${benefit.cardClass}`}
              >
                <span
                  className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${benefit.iconBoxClass}`}
                >
                  {benefit.icon}
                </span>
                <div>
                  <p className="font-['Urbanist'] text-sm font-bold text-[#152238] m-0">
                    {benefit.title}
                  </p>
                  <p className="font-['Mulish'] text-xs text-[#44474D] m-0">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column: Deep Navy Plan Card */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-5"
        >
          <div className="rounded-3xl bg-[#152238] text-[#F8FAFC] p-8 border border-[#334155]">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center rounded-full bg-[#1FA2DF] px-3.5 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#0E1C31]">
                Recruitment Partner Plan
              </span>
              <span className="text-xs font-semibold text-[#F5A623]">36 Months</span>
            </div>

            <div className="mt-6 pb-6 border-b border-[#334155]">
              <h2 className="font-['Urbanist'] text-5xl font-extrabold text-[#F8FAFC] tabular-nums m-0">
                ₹2,500
              </h2>
              <p className="text-sm font-semibold text-[#1FA2DF] mt-1.5 m-0">
                3 Years Validity · One-Time Payment
              </p>
              <p className="text-xs text-[#CBD5E1] mt-2 m-0">
                Equivalent to ₹69/month with zero recurring billing or hidden renewal fees.
              </p>
            </div>

            <ul className="list-none pl-0 mt-6 space-y-3 text-sm text-[#CBD5E1] mb-0">
              {planHighlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 size={18} className="text-[#1FA2DF] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={handleGetStarted}
              className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-semibold text-[#0E1C31] transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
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
        className="relative left-1/2 -translate-x-1/2 w-screen bg-[#FAF7F2] border-y border-[#D8DCE3] py-16"
      >
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 mb-3" aria-hidden="true">
              <span className="h-1 w-5 rounded-full bg-[#1FA2DF]" />
              <span className="h-1 w-5 rounded-full bg-[#F5A623]" />
              <span className="h-1 w-5 rounded-full bg-[#845EC2]" />
              <span className="h-1 w-5 rounded-full bg-[#F2543D]" />
            </div>
            <span className="block font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
              Simple 4-Step Activation
            </span>
            <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] mt-1 m-0">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-stretch">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl bg-white border border-[#D8DCE3] p-6 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`h-11 w-11 rounded-full flex items-center justify-center shrink-0 ${step.iconBoxClass}`}
                  >
                    {step.icon}
                  </span>
                  <span className="font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#00658E]">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-['Urbanist'] text-lg font-bold text-[#152238] mt-5 mb-0">
                  {step.title}
                </h3>
                <p className="font-['Mulish'] text-sm text-[#44474D] mt-2 leading-relaxed mb-0">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 3. BOTTOM ASSURANCE STRIP */}
      <section className="py-12">
        <div className="rounded-2xl border border-[#D8DCE3] bg-white p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {assurances.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="text-[#00658E] shrink-0">{item.icon}</span>
              <div>
                <p className="font-['Urbanist'] text-sm font-bold text-[#152238] m-0">
                  {item.title}
                </p>
                <p className="font-['Mulish'] text-xs text-[#44474D] m-0">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
