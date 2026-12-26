import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Vacancy } from './vacancyTypes';

interface VacanciesPreviewProps {
  vacancies: Vacancy[];
}

const DOT_COLORS = [
  { dot: 'bg-[#1FA2DF]', label: 'text-[#00658E]' },
  { dot: 'bg-[#F5A623]', label: 'text-[#152238]' },
  { dot: 'bg-[#845EC2]', label: 'text-[#573093]' },
];

function getEmploymentTypeLabel(type?: string): string {
  switch (type) {
    case 'full_time':
      return 'Full-Time';
    case 'part_time':
      return 'Part-Time';
    case 'contract':
      return 'Contract';
    case 'temporary':
      return 'Temporary';
    case 'other':
      return 'Other';
    default:
      return type || 'Full-Time';
  }
}

export function VacanciesPreview({ vacancies }: VacanciesPreviewProps): ReactNode {
  // Show at most 3 vacancies in the preview, prioritizing Featured Jobs
  const previewVacancies = [
    ...vacancies.filter((v) => v.isFeatured),
    ...vacancies.filter((v) => !v.isFeatured),
  ].slice(0, 3);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white border-b border-[#D8DCE3] py-20"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 4 Cols: Editorial Intro */}
          <div className="lg:col-span-4">
            <span className="font-arc-label text-[12px] leading-[16px] font-semibold uppercase tracking-[0.5px] text-[#00658E]">
              Now Hiring
            </span>
            <h2 className="font-arc-display text-[32px] lg:text-[40px] leading-[46px] tracking-[-0.75px] font-extrabold text-[#152238] mt-2">
              Active Placement Openings
            </h2>
            <p className="text-[16px] leading-[26px] text-[#44474D] mt-4">
              Every partner clinic and school district in our network is vetted for sustainable caseloads, clinical mentorship, and transparent compensation.
            </p>
            <Link
              to="/vacancies"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#152238] px-7 py-3 font-arc-label text-[15px] leading-[20px] font-semibold text-white hover:bg-[#0E1C31] hover:text-white transition-colors no-underline"
            >
              View All Opportunities →
            </Link>
          </div>

          {/* Right 8 Cols: Refined Role Cards */}
          <div className="lg:col-span-8 space-y-4">
            {previewVacancies.map((vacancy, idx) => {
              const accent = DOT_COLORS[idx % DOT_COLORS.length];
              const metaParts = [
                vacancy.specialisation || 'Clinical Therapy',
                getEmploymentTypeLabel(vacancy.employmentType),
              ].filter(Boolean);

              return (
                <motion.div
                  key={vacancy.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -3 }}
                >
                  <Link
                    to={`/contact?type=therapist&vacancy=${vacancy.slug}`}
                    className="group block rounded-2xl bg-[#FAF7F2] border border-[#D8DCE3] p-7 hover:border-[#152238] hover:shadow-md transition-all no-underline"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className={`flex flex-wrap items-center gap-2.5 text-xs font-arc-label font-bold uppercase tracking-wider ${accent.label}`}>
                          <span className={`h-2 w-2 rounded-full ${accent.dot}`} aria-hidden="true" />
                          <span>{metaParts.join(' · ')}</span>
                          {vacancy.isFeatured && (
                            <span className="rounded-full bg-[#FFF6E5] text-[#D97706] border border-[#F5A623]/40 px-2.5 py-0.5 text-[11px] font-semibold normal-case tracking-normal">
                              Featured
                            </span>
                          )}
                        </div>
                        <h3 className="font-arc-display text-[20px] leading-[28px] font-bold text-[#152238] mt-1.5">
                          {vacancy.title}
                        </h3>
                        <p className="text-[14px] leading-[22px] text-[#44474D] mt-1">
                          {[vacancy.location, vacancy.summary].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <span className="shrink-0 font-arc-label text-[15px] leading-[20px] font-semibold text-[#152238] group-hover:text-[#00658E] transition-colors">
                        Express Interest →
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
