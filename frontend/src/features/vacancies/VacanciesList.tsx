import type { ReactNode } from 'react';
import { Star, Clock, SearchX } from 'lucide-react';
import type { Vacancy } from './vacancyTypes';
import { VacancyCard } from './VacancyCard';
import { VacanciesEmptyState } from './VacanciesEmptyState';
import { Button } from '../../components/ui';

interface VacanciesListProps {
  vacancies: Vacancy[];
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
}

function getPostedTimestamp(vacancy: Vacancy): number {
  const raw = vacancy.postedAt || vacancy.createdAt;
  if (!raw) return 0;
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function VacanciesList({
  vacancies,
  hasActiveFilters = false,
  onClearFilters,
}: VacanciesListProps): ReactNode {
  if (vacancies.length === 0) {
    if (!hasActiveFilters) {
      return <VacanciesEmptyState />;
    }

    return (
      <div className="flex flex-col items-center text-center p-10 max-w-xl mx-auto border border-[#D8DCE3] bg-[#FAF7F2] rounded-2xl">
        <div className="text-[#00658E] bg-[#E5F3FF] w-14 h-14 rounded-full flex items-center justify-center mb-4">
          <SearchX size={28} />
        </div>
        <h3 className="font-['Urbanist'] text-xl font-bold text-[#152238] mb-2 m-0">
          No matching openings found.
        </h3>
        <p className="font-['Mulish'] text-[#44474D] text-sm max-w-md leading-relaxed mb-6 m-0">
          No active vacancies match your current keyword or filter criteria. Try clearing filters to view all openings.
        </p>
        {onClearFilters && (
          <Button variant="outline" onClick={onClearFilters}>
            Clear Filters
          </Button>
        )}
      </div>
    );
  }

  const featuredVacancies = vacancies.filter((v) => v.isFeatured);
  const latestVacancies = [...vacancies].sort(
    (a, b) => getPostedTimestamp(b) - getPostedTimestamp(a)
  );

  return (
    <div className="flex flex-col gap-12">
      {featuredVacancies.length > 0 && (
        <section aria-label="Featured Jobs" className="flex flex-col gap-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-['Urbanist'] text-2xl lg:text-[28px] font-extrabold text-[#152238] m-0">
                Featured Jobs
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6E5] px-3 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#B45309]">
                <Star size={12} aria-hidden="true" />
                {featuredVacancies.length} Highlighted
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {featuredVacancies.map((vacancy) => (
              <VacancyCard key={`featured-${vacancy.id}`} vacancy={vacancy} />
            ))}
          </div>
        </section>
      )}

      <section aria-label="Latest Job Openings" className="flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-['Urbanist'] text-2xl lg:text-[28px] font-extrabold text-[#152238] m-0">
              Latest Job Openings
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F3FF] px-3 py-1 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#00658E]">
              <Clock size={12} aria-hidden="true" />
              {latestVacancies.length} Open {latestVacancies.length === 1 ? 'Role' : 'Roles'}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {latestVacancies.map((vacancy) => (
            <VacancyCard key={vacancy.id} vacancy={vacancy} />
          ))}
        </div>
      </section>
    </div>
  );
}
export default VacanciesList;
