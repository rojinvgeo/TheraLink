import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight, Star } from 'lucide-react';
import type { Vacancy } from './vacancyTypes';

interface VacancyCardProps {
  vacancy: Vacancy;
}

export function VacancyCard({ vacancy }: VacancyCardProps): ReactNode {
  const navigate = useNavigate();

  const getEmploymentTypeLabel = (type?: string) => {
    switch (type) {
      case 'full_time':
        return 'Full Time';
      case 'part_time':
        return 'Part Time';
      case 'contract':
        return 'Contract';
      case 'temporary':
        return 'Temporary';
      case 'other':
        return 'Other';
      default:
        return type || '';
    }
  };

  const getSpecialisationPillClass = (spec?: string) => {
    const val = (spec || '').toLowerCase();
    if (val.includes('speech') || val.includes('slp')) {
      return 'bg-[#E5F3FF] text-[#00658E]';
    }
    if (val.includes('occupational') || val.includes('ot')) {
      return 'bg-[#FFF6E5] text-[#9A5B13]';
    }
    if (val.includes('behavior') || val.includes('behaviour') || val.includes('bcba') || val.includes('aba')) {
      return 'bg-[#F3EFFB] text-[#573093]';
    }
    if (val.includes('physical') || val.includes('pt') || val.includes('dpt')) {
      return 'bg-[#FFEBE8] text-[#9A3412]';
    }
    return 'bg-[#E6F8F5] text-[#0F766E]';
  };

  const handleInterestClick = () => {
    navigate(`/contact?type=therapist&vacancy=${vacancy.slug}`);
  };

  const cardSurfaceClass = vacancy.isFeatured
    ? 'border-[#F5A623]/60 border-t-4 border-t-[#F5A623] bg-[#FAF7F2]/40 hover:border-[#F5A623]'
    : 'border-[#D8DCE3] bg-white hover:border-[#1FA2DF]/60';

  return (
    <article
      className={`rounded-2xl border p-6 flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${cardSurfaceClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {vacancy.specialisation && (
              <span
                className={`rounded-full px-3 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold ${getSpecialisationPillClass(vacancy.specialisation)}`}
              >
                {vacancy.specialisation}
              </span>
            )}
            {vacancy.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6E5] px-2.5 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#B45309]">
                <Star size={11} aria-hidden="true" />
                Featured
              </span>
            )}
          </div>
          {vacancy.employmentType && (
            <span className="text-xs font-semibold text-[#44474D]">
              {getEmploymentTypeLabel(vacancy.employmentType)}
            </span>
          )}
        </div>

        <h3 className="font-['Urbanist'] text-lg font-bold text-[#152238] mt-4 mb-0 leading-snug">
          {vacancy.title}
        </h3>

        {vacancy.location && (
          <p className="text-xs font-semibold text-[#00658E] mt-1.5 flex items-center gap-1 mb-0">
            <MapPin size={14} className="shrink-0" aria-hidden="true" />
            <span>{vacancy.location}</span>
          </p>
        )}

        <p className="font-['Mulish'] text-sm text-[#44474D] mt-3 leading-relaxed mb-0">
          {vacancy.summary}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-[#D8DCE3] flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleInterestClick}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#152238] hover:bg-[#0E1C31] px-5 py-2.5 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#F8FAFC] transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
        >
          Express Interest
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
export default VacancyCard;
