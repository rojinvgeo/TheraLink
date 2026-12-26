import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  Info,
  ArrowRight,
  ShieldCheck,
  Search,
  MessageSquare,
} from 'lucide-react';
import { Badge, Alert } from '../components/ui';
import { motion } from 'framer-motion';

export default function FamiliesPage(): ReactNode {
  const navigate = useNavigate();

  const pathwaySteps = [
    {
      icon: <ShieldCheck size={22} />,
      topBorderClass: 'border-t-[#F5A623]',
      hoverBorderClass: 'hover:border-[#F5A623]/70',
      iconBoxClass: 'bg-[#FFF7ED] text-[#B45309] border-[#F5A623]/30',
      title: 'Verified Credentials',
      desc: 'We check license parameters and background files on every practitioner in our network, ensuring you connect only with qualified experts.',
    },
    {
      icon: <Search size={22} />,
      topBorderClass: 'border-t-[#1FA2DF]',
      hoverBorderClass: 'hover:border-[#1FA2DF]/60',
      iconBoxClass: 'bg-[#EFF6FF] text-[#00658E] border-[#1FA2DF]/25',
      title: 'Specialty Filtering',
      desc: 'We look for therapists trained in speech therapy, physical therapy, occupational support, or behavioral plans to match your exact goals.',
    },
    {
      icon: <MessageSquare size={22} />,
      topBorderClass: 'border-t-[#0D9488]',
      hoverBorderClass: 'hover:border-[#0D9488]/60',
      iconBoxClass: 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]/20',
      title: 'Coordinated Walkthrough',
      desc: 'Our matching team guides you through the introduction pipeline, resolving questions so your onboarding is smooth.',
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
                variant="orange"
                icon={<HeartHandshake size={12} />}
                className="w-fit mb-4 uppercase tracking-wider text-xs"
                style={{
                  backgroundColor: 'rgba(245, 166, 35, 0.16)',
                  color: '#F5A623',
                  border: '1px solid rgba(245, 166, 35, 0.38)',
                }}
              >
                For Families &amp; Caregivers
              </Badge>
              <h1 className="font-['Urbanist'] text-3xl sm:text-4xl lg:text-5xl leading-tight font-extrabold text-[#F8FAFC] text-balance m-0">
                Therapist Search Support for Your Family
              </h1>
              <p className="font-['Mulish'] text-base sm:text-lg text-[#CBD5E1] mt-4 leading-relaxed max-w-[650px] text-pretty m-0">
                Finding the right therapist for a child or family member can feel overwhelming. TheraLink helps you connect with qualified, credential-verified therapy specialists who fit your family’s routine.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/contact?type=family')}
                  className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#0E1C31] inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
                >
                  Request Therapist Support
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              className="hidden lg:flex lg:col-span-4 relative items-center justify-center overflow-hidden"
              aria-hidden="true"
            >
              <svg className="w-full h-full min-h-[300px]" viewBox="0 0 360 340" fill="none">
                <circle cx="260" cy="170" r="190" stroke="#F5A623" strokeOpacity="0.24" strokeWidth="1.5" />
                <circle cx="260" cy="170" r="145" stroke="#1FA2DF" strokeOpacity="0.32" strokeWidth="2" />
                <circle cx="260" cy="170" r="100" stroke="#F5A623" strokeOpacity="0.45" strokeWidth="2" />
                <circle
                  cx="260"
                  cy="170"
                  r="56"
                  fill="#F5A623"
                  fillOpacity="0.14"
                  stroke="#F5A623"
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

      {/* SERVICE BOUNDARY AND PRIVACY ALERT BOXES */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <Alert
          variant="warning"
          title="Supporting Your Family's Placement Alignment"
          icon={<Info size={20} />}
          className="rounded-2xl p-6 shadow-xs"
          description={
            <p className="font-['Mulish'] text-sm leading-relaxed m-0">
              TheraLink acts strictly as a recruitment matching partner and placement coordinator. We do not provide clinical therapy directly, manage treatment pathways, or deliver medical diagnoses. All medical choices and practitioner supervision are handled independently between families and their matched certified specialists.
            </p>
          }
        />

        <Alert
          variant="info"
          title="Protecting Your Family's Sensitive Information First"
          icon={<ShieldCheck size={20} />}
          className="rounded-2xl p-6 shadow-xs"
          description={
            <p className="font-['Mulish'] text-sm leading-relaxed m-0">
              To safeguard your family's personal privacy, please do not include medical history logs, diagnostic records, evaluations, or healthcare policy details in your initial contact message. A simple summary of the type of support needed is sufficient for our coordinators to begin checking therapist alignments.
            </p>
          }
        />
      </motion.section>

      {/* HOW WE CAN HELP PATHWAY */}
      <section className="flex flex-col gap-6 pt-2">
        <div className="flex flex-col gap-1.5">
          <span className="font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Our Pathway
          </span>
          <h2 className="font-['Urbanist'] text-3xl lg:text-4xl font-extrabold text-[#152238] m-0">
            Our Approach to Family Placements
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {pathwaySteps.map((step, idx) => (
            <motion.article
              key={step.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className={`rounded-2xl bg-white border border-[#D8DCE3] border-t-4 ${step.topBorderClass} ${step.hoverBorderClass} hover:-translate-y-0.5 hover:shadow-md transition-all p-7 flex flex-col gap-4 h-full`}
            >
              <div
                className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${step.iconBoxClass}`}
              >
                {step.icon}
              </div>
              <div>
                <h4 className="font-['Urbanist'] font-bold text-lg text-[#152238] mb-2 m-0">
                  {step.title}
                </h4>
                <p className="font-['Mulish'] text-sm text-[#44474D] leading-relaxed m-0">
                  {step.desc}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-[#152238] border border-[#D8DCE3] px-7 py-9 sm:px-10 sm:py-10 text-center flex flex-col items-center gap-4 relative overflow-hidden"
      >
        <h3 className="font-['Urbanist'] text-2xl lg:text-3xl font-extrabold text-[#F8FAFC] m-0 relative z-10">
          Looking for trusted therapist support?
        </h3>
        <p className="font-['Mulish'] text-sm sm:text-base text-[#CBD5E1] max-w-[520px] leading-relaxed m-0 relative z-10">
          Get in touch with our matching coordinators. We will check our network of verified specialists to support your family.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-1 relative z-10">
          <button
            type="button"
            onClick={() => navigate('/contact?type=family')}
            className="rounded-full bg-[#F5A623] hover:bg-[#e59819] px-6 py-3 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#0E1C31] inline-flex items-center gap-2 transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
          >
            Request Therapist Support
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </motion.section>
    </div>
  );
}
