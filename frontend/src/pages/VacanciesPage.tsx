import type { ReactNode } from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, AlertTriangle, RefreshCw, Mail, Search, X } from 'lucide-react';
import { Badge, Button, Alert, Input, Select } from '../components/ui';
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-10)' }}>
      {/* HEADER SECTION */}
      <section style={{ borderBottom: '1px solid var(--color-border-base)', paddingBottom: 'var(--space-8)' }}>
        <Badge variant="purple" icon={<Briefcase size={12} />}>Opportunities</Badge>
        <h1 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-display)', fontWeight: 700, marginTop: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
          Active Placements & Openings
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '650px', lineHeight: '1.5', fontSize: '1.05rem' }}>
          Explore current staffing vacancies within our school district, clinical facility, and in-home therapist network. Find your next rewarding assignment.
        </p>
      </section>

      {/* SEARCH & FILTER BAR (shown when active vacancies exist) */}
      {!isLoading && hasAnyVacancies && (
        <section
          aria-label="Search and filter vacancies"
          className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-xs"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="[&_.form-group]:mb-0">
              <Input
                id="vacancy-search-input"
                label="Search"
                placeholder="Search title, role, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<Search size={16} />}
              />
            </div>

            <div className="[&_.form-group]:mb-0">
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

            <div className="[&_.form-group]:mb-0">
              <Select
                id="vacancy-type-filter"
                label="Job Type"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                options={EMPLOYMENT_TYPE_OPTIONS}
              />
            </div>

            <div className="[&_.form-group]:mb-0">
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
            <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                {isFiltering ? 'Updating openings...' : `Showing ${vacancies.length} matching ${vacancies.length === 1 ? 'opening' : 'openings'}`}
              </span>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilters}
                  icon={<X size={14} />}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </section>
      )}

      {/* DYNAMIC CONTENT CONTAINER */}
      <div style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)', padding: 'var(--space-12) 0' }}>
            <RefreshCw className="animate-spin text-brand-blue" size={32} />
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem' }}>Retrieving open vacancies...</p>
          </div>
        ) : error ? (
          <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Alert 
              variant="error" 
              title="Connection Error" 
              icon={<AlertTriangle size={20} />}
              description={error}
            />
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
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
