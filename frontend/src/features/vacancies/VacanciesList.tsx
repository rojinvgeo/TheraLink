import type { ReactNode } from 'react';
import { Star, Clock, SearchX } from 'lucide-react';
import type { Vacancy } from './vacancyTypes';
import { VacancyCard } from './VacancyCard';
import { VacanciesEmptyState } from './VacanciesEmptyState';
import { Card, Button, Badge } from '../../components/ui';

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
      <Card className="flex flex-col items-center text-center p-10 max-w-xl mx-auto border border-dashed border-slate-200 bg-slate-50/60 rounded-2xl">
        <div className="text-slate-400 bg-slate-100 w-14 h-14 rounded-full flex items-center justify-center mb-4">
          <SearchX size={28} />
        </div>
        <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
          No matching openings found.
        </h3>
        <p className="text-slate-600 text-sm max-w-md leading-relaxed mb-6">
          No active vacancies match your current keyword or filter criteria. Try clearing filters to view all openings.
        </p>
        {onClearFilters && (
          <Button variant="outline" onClick={onClearFilters}>
            Clear Filters
          </Button>
        )}
      </Card>
    );
  }

  const featuredVacancies = vacancies.filter((v) => v.isFeatured);
  const latestVacancies = [...vacancies].sort(
    (a, b) => getPostedTimestamp(b) - getPostedTimestamp(a)
  );

  return (
    <div className="flex flex-col gap-12">
      {featuredVacancies.length > 0 && (
        <section aria-label="Featured Jobs" className="flex flex-col gap-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Featured Jobs
              </h2>
              <Badge variant="orange" icon={<Star size={12} />}>
                {featuredVacancies.length} Highlighted
              </Badge>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {featuredVacancies.map((vacancy) => (
              <VacancyCard key={`featured-${vacancy.id}`} vacancy={vacancy} />
            ))}
          </div>
        </section>
      )}

      <section aria-label="Latest Job Openings" className="flex flex-col gap-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Latest Job Openings
            </h2>
            <Badge variant="purple" icon={<Clock size={12} />}>
              {latestVacancies.length} Open {latestVacancies.length === 1 ? 'Role' : 'Roles'}
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {latestVacancies.map((vacancy) => (
            <VacancyCard key={vacancy.id} vacancy={vacancy} />
          ))}
        </div>
      </section>
    </div>
  );
}
export default VacanciesList;
