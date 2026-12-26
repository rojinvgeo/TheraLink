import type { ReactNode } from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Mail, Search, X } from 'lucide-react';
import { Button, Alert, Input, Select } from '../components/ui';
import type { Vacancy } from '../features/vacancies/vacancyTypes';
import { VacanciesList } from '../features/vacancies/VacanciesList';
import { getVacancies } from '../api/vacancies';
import { motion } from 'framer-motion';

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: '', label: 'All Job Types' },
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
  { value: 'other', label: 'Other' },
];

export default function VacanciesPage(): ReactNode {
  const navigate = useNavigate();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [hasAnyVacancies, setHasAnyVacancies] = useState(false);
  const [locationOptions, setLocationOptions] = useState<string[]>([]);
  const [specialisationOptions, setSpecialisationOptions] = useState<string[]>([]);

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [specialisation, setSpecialisation] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);

  const hasActiveFilters = Boolean(
    search.trim() || location || employmentType || specialisation
  );

  const fetchInitialVacancies = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await getVacancies(true, { sort: 'latest' });
      if (reqId !== requestIdRef.current) return;
      setVacancies(data);
      setHasAnyVacancies(data.length > 0);
      setLocationOptions(
        Array.from(
          new Set(data.map((v) => v.location?.trim()).filter((v): v is string => Boolean(v)))
        ).sort()
      );
      setSpecialisationOptions(
        Array.from(
          new Set(data.map((v) => v.specialisation?.trim()).filter((v): v is string => Boolean(v)))
        ).sort()
      );
      hasLoadedOnceRef.current = true;
    } catch {
      if (reqId !== requestIdRef.current) return;
      setError('Failed to load active vacancies. Please try again or contact us directly.');
    } finally {
      if (reqId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchInitialVacancies();
  }, [fetchInitialVacancies]);

  useEffect(() => {
    if (!hasLoadedOnceRef.current || !hasAnyVacancies) return;

    const timer = window.setTimeout(async () => {
      const reqId = ++requestIdRef.current;
      setIsFiltering(true);
      setError(null);
      try {
        const data = await getVacancies(true, {
          search: search.trim() || undefined,
          location: location || undefined,
          employmentType: employmentType || undefined,
          specialisation: specialisation || undefined,
          sort: 'latest',
        });
        if (reqId === requestIdRef.current) {
          setVacancies(data);
        }
      } catch {
        if (reqId === requestIdRef.current) {
          setError('Failed to filter active vacancies. Please try again.');
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setIsFiltering(false);
        }
      }
    }, search.trim() ? 200 : 0);

    return () => window.clearTimeout(timer);
  }, [search, location, employmentType, specialisation, hasAnyVacancies]);

  const handleClearFilters = () => {
    setSearch('');
    setLocation('');
    setEmploymentType('');
    setSpecialisation('');
  };

  return (
    <div className="flex flex-col gap-10 pb-8">
      {/* HEADER SECTION */}
      <section className="relative left-1/2 -translate-x-1/2 w-screen -mt-8 bg-[#FAF7F2] border-b border-[#D8DCE3] py-10 lg:py-12">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-1.5 mb-4" aria-hidden="true">
                <span className="h-1 w-5 rounded-full bg-[#1FA2DF]" />
                <span className="h-1 w-5 rounded-full bg-[#F5A623]" />
                <span className="h-1 w-5 rounded-full bg-[#845EC2]" />
                <span className="h-1 w-5 rounded-full bg-[#F2543D]" />
              </div>
              <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#00658E]">
                Opportunities
              </span>
              <h1 className="font-['Urbanist'] text-4xl sm:text-5xl leading-tight font-extrabold text-[#152238] mt-2 text-balance m-0">
                Active <span className="text-[#00658E]">Placements &amp; Openings</span>
              </h1>
              <p className="font-['Mulish'] text-base sm:text-lg text-[#44474D] mt-3 leading-relaxed text-pretty m-0">
                Explore current staffing vacancies within our school district, clinical facility, and in-home therapist network. Find your next rewarding assignment.
              </p>
            </div>
            {!isLoading && hasAnyVacancies && (
              <div className="flex items-center gap-3 shrink-0">
                <span className="rounded-full bg-[#E5F3FF] px-4 py-2 font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider text-[#00658E]">
                  {vacancies.length} {vacancies.length === 1 ? 'Open Role' : 'Open Roles'}
                </span>
              </div>
            )}
          </div>

          {/* BRAND-ARC SEARCH & FILTER BAR */}
          {!isLoading && hasAnyVacancies && (
            <div
              aria-label="Search and filter vacancies"
              role="region"
              className="mt-8 rounded-2xl bg-white border border-[#D8DCE3] p-5"
            >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div className="[&_.form-group]:mb-0 [&_.form-label]:text-xs [&_.form-label]:font-bold [&_.form-label]:uppercase [&_.form-label]:tracking-wider [&_.form-label]:text-[#152238] [&_.form-input]:rounded-xl [&_.form-input]:border-[#D8DCE3] [&_.form-input]:bg-white">
                <Input
                  id="vacancy-search-input"
                  label="Search"
                  placeholder="Search title, role, or keyword"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  icon={<Search size={16} />}
                />
              </div>

              <div className="[&_.form-group]:mb-0 [&_.form-label]:text-xs [&_.form-label]:font-bold [&_.form-label]:uppercase [&_.form-label]:tracking-wider [&_.form-label]:text-[#152238] [&_.form-select]:rounded-xl [&_.form-select]:border-[#D8DCE3] [&_.form-select]:bg-white">
                <Select
                  id="vacancy-location-filter"
                  label="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  options={[
                    { value: '', label: 'All Locations' },
                    ...locationOptions.map((loc) => ({ value: loc, label: loc })),
                  ]}
                />
              </div>

              <div className="[&_.form-group]:mb-0 [&_.form-label]:text-xs [&_.form-label]:font-bold [&_.form-label]:uppercase [&_.form-label]:tracking-wider [&_.form-label]:text-[#152238] [&_.form-select]:rounded-xl [&_.form-select]:border-[#D8DCE3] [&_.form-select]:bg-white">
                <Select
                  id="vacancy-type-filter"
                  label="Job Type"
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  options={EMPLOYMENT_TYPE_OPTIONS}
                />
              </div>

              <div className="[&_.form-group]:mb-0 [&_.form-label]:text-xs [&_.form-label]:font-bold [&_.form-label]:uppercase [&_.form-label]:tracking-wider [&_.form-label]:text-[#152238] [&_.form-select]:rounded-xl [&_.form-select]:border-[#D8DCE3] [&_.form-select]:bg-white">
                <Select
                  id="vacancy-specialisation-filter"
                  label="Specialisation"
                  value={specialisation}
                  onChange={(e) => setSpecialisation(e.target.value)}
                  options={[
                    { value: '', label: 'All Specialisations' },
                    ...specialisationOptions.map((spec) => ({ value: spec, label: spec })),
                  ]}
                />
              </div>
            </div>

            {(hasActiveFilters || isFiltering) && (
              <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-[#D8DCE3]">
                <span className="font-['Mulish'] text-xs font-semibold text-[#44474D]">
                  {isFiltering
                    ? 'Updating openings...'
                    : `Showing ${vacancies.length} matching ${vacancies.length === 1 ? 'opening' : 'openings'}`}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#D8DCE3] hover:border-[#00658E] px-3.5 py-1.5 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#00658E] hover:text-[#152238] transition-colors cursor-pointer"
                  >
                    <X size={13} aria-hidden="true" />
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        </div>
      </section>

      {/* DYNAMIC CONTENT CONTAINER */}
      <div className="min-h-[300px] flex flex-col justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <RefreshCw className="animate-spin text-[#1FA2DF]" size={32} />
            <p className="font-['Mulish'] text-sm text-[#44474D] m-0">
              Retrieving open vacancies...
            </p>
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto flex flex-col gap-4">
            <Alert
              variant="error"
              title="Connection Error"
              icon={<AlertTriangle size={20} />}
              description={error}
            />
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={fetchInitialVacancies} icon={<RefreshCw size={16} />}>
                Try Again
              </Button>
              <Button variant="primary" onClick={() => navigate('/contact?type=therapist')} icon={<Mail size={16} />}>
                Contact Coordinator
              </Button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <VacanciesList
              vacancies={vacancies}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}
