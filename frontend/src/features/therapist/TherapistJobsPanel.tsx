import type { ReactNode } from 'react';
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  MapPin,
  Briefcase,
  Stethoscope,
  Bookmark,
  BookmarkCheck,
  Send,
  CheckCircle2,
  RefreshCw,
  X,
  FileText,
  Star,
  AlertTriangle,
  CalendarDays,
} from 'lucide-react';
import { Card, Button, Badge, Input, Select, Alert } from '../../components/ui';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { getVacancies } from '../../api/vacancies';
import {
  applyToVacancy,
  getTherapistApplications,
  getTherapistSavedJobs,
  toggleTherapistSavedJob,
} from '../../api/therapists';
import type {
  JobApplicationItem,
  JobApplicationStatus,
  SavedJobItem,
  TherapistProfileData,
  TherapistUser,
} from '../../api/therapists';
import type { Vacancy } from '../vacancies/vacancyTypes';

export type TherapistJobsTab = 'find' | 'saved' | 'applications';

interface TherapistJobsPanelProps {
  activeTab: TherapistJobsTab;
  therapist: TherapistUser;
  profile: TherapistProfileData | null;
  savedJobs: SavedJobItem[];
  applications: JobApplicationItem[];
  isLoadingLists: boolean;
  listsError: string | null;
  onSavedJobsChange: (next: SavedJobItem[]) => void;
  onApplicationsChange: (next: JobApplicationItem[]) => void;
  onSwitchTab: (tab: TherapistJobsTab) => void;
}

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: '', label: 'All Job Types' },
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
  { value: 'other', label: 'Other' },
];

function getEmploymentTypeLabel(type?: string): string {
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
}

const APPLICATION_STAGES: { value: JobApplicationStatus; label: string }[] = [
  { value: 'submitted', label: 'Applied' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview_scheduled', label: 'Interview' },
  { value: 'selected', label: 'Selected' },
  { value: 'offer_issued', label: 'Offer Issued' },
  { value: 'joined', label: 'Joined' },
];

const APPLICATION_STATUS_VARIANT: Record<JobApplicationStatus, 'blue' | 'teal' | 'orange' | 'purple'> = {
  submitted: 'blue',
  shortlisted: 'purple',
  interview_scheduled: 'purple',
  selected: 'teal',
  offer_issued: 'teal',
  joined: 'teal',
  not_selected: 'orange',
};

function formatInterviewDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function ApplicationStageTimeline({ status }: { status: JobApplicationStatus }): ReactNode {
  const currentIndex = APPLICATION_STAGES.findIndex((stage) => stage.value === status);
  if (currentIndex === -1) return null;

  return (
    <div className="overflow-x-auto pt-1">
      <div className="flex items-start min-w-[540px]">
        {APPLICATION_STAGES.map((stage, index) => {
          const done = index < currentIndex;
          const current = index === currentIndex;
          return (
            <div key={stage.value} className="flex-1 flex flex-col items-center relative">
              {index > 0 && (
                <div
                  className={`absolute top-3 right-1/2 w-full h-0.5 ${
                    index <= currentIndex ? 'bg-accent-teal' : 'bg-slate-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  done || current ? 'bg-accent-teal text-white' : 'bg-slate-200 text-slate-500'
                } ${current ? 'ring-4 ring-accent-teal/20' : ''}`}
              >
                {done ? <CheckCircle2 size={14} /> : index + 1}
              </div>
              <span
                className={`mt-2 text-[11px] text-center leading-tight ${
                  current ? 'font-semibold text-slate-900' : 'text-slate-500'
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TherapistJobsPanel({
  activeTab,
  therapist,
  profile,
  savedJobs,
  applications,
  isLoadingLists,
  listsError,
  onSavedJobsChange,
  onApplicationsChange,
  onSwitchTab,
}: TherapistJobsPanelProps): ReactNode {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [locationOptions, setLocationOptions] = useState<string[]>([]);
  const [specialisationOptions, setSpecialisationOptions] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [specialisation, setSpecialisation] = useState('');
  const [loadingVacancies, setLoadingVacancies] = useState(true);
  const [filteringVacancies, setFilteringVacancies] = useState(false);
  const [vacanciesError, setVacanciesError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [applyTarget, setApplyTarget] = useState<Vacancy | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const hasLoadedVacanciesRef = useRef(false);

  const savedVacancyIds = new Set(savedJobs.map((item) => item.vacancy));
  const appliedVacancyIds = new Set(applications.map((item) => item.vacancy));

  const hasActiveFilters = Boolean(search.trim() || location || employmentType || specialisation);

  const loadInitialVacancies = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoadingVacancies(true);
    setVacanciesError(null);
    try {
      const data = await getVacancies(true, { sort: 'latest' });
      if (reqId !== requestIdRef.current) return;
      setVacancies(data);
      setLocationOptions(
        Array.from(new Set(data.map((v) => v.location?.trim()).filter((v): v is string => Boolean(v)))).sort()
      );
      setSpecialisationOptions(
        Array.from(new Set(data.map((v) => v.specialisation?.trim()).filter((v): v is string => Boolean(v)))).sort()
      );
      hasLoadedVacanciesRef.current = true;
    } catch {
      if (reqId !== requestIdRef.current) return;
      setVacanciesError('Unable to load active job openings.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoadingVacancies(false);
      }
    }
  }, []);

  useEffect(() => {
    loadInitialVacancies();
  }, [loadInitialVacancies]);

  useEffect(() => {
    if (!hasLoadedVacanciesRef.current) return;
    const timer = window.setTimeout(async () => {
      const reqId = ++requestIdRef.current;
      setFilteringVacancies(true);
      setVacanciesError(null);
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
          setVacanciesError('Unable to filter active job openings.');
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setFilteringVacancies(false);
        }
      }
    }, search.trim() ? 200 : 0);

    return () => window.clearTimeout(timer);
  }, [search, location, employmentType, specialisation]);

  const handleClearFilters = () => {
    setSearch('');
    setLocation('');
    setEmploymentType('');
    setSpecialisation('');
  };

  const handleToggleSave = async (vacancy: Vacancy) => {
    setTogglingId(vacancy.id);
    setActionMessage(null);
    try {
      const res = await toggleTherapistSavedJob(vacancy.id);
      if (res.saved && res.saved_job) {
        onSavedJobsChange([res.saved_job, ...savedJobs.filter((s) => s.vacancy !== vacancy.id)]);
        setActionMessage({ type: 'success', text: `Saved "${vacancy.title}" to your Saved Jobs.` });
      } else {
        onSavedJobsChange(savedJobs.filter((s) => s.vacancy !== vacancy.id));
        setActionMessage({ type: 'success', text: `Removed "${vacancy.title}" from Saved Jobs.` });
      }
    } catch (err: any) {
      setActionMessage({
        type: 'error',
        text: err?.detail || 'Could not update saved job.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  const openApplyDialog = (vacancy: Vacancy) => {
    setApplyTarget(vacancy);
    setCoverNote('');
    setApplyError(null);
  };

  const handleConfirmApply = async () => {
    if (!applyTarget) return;
    setSubmittingApply(true);
    setApplyError(null);
    try {
      const created = await applyToVacancy(applyTarget.id, coverNote);
      onApplicationsChange([created, ...applications]);
      setActionMessage({
        type: 'success',
        text: `Application submitted for "${applyTarget.title}".`,
      });
      setApplyTarget(null);
      setCoverNote('');
    } catch (err: any) {
      setApplyError(err?.detail || 'Unable to submit application.');
    } finally {
      setSubmittingApply(false);
    }
  };

  const renderVacancyCard = (vacancy: Vacancy) => {
    const isSaved = savedVacancyIds.has(vacancy.id);
    const isApplied = appliedVacancyIds.has(vacancy.id);
    const isToggling = togglingId === vacancy.id;

    return (
      <Card
        key={vacancy.id}
        className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
              {vacancy.title}
            </h3>
            {vacancy.isFeatured && (
              <Badge variant="orange" icon={<Star size={12} />} className="shrink-0">
                Featured
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {vacancy.location && (
              <Badge variant="blue" icon={<MapPin size={12} />}>
                {vacancy.location}
              </Badge>
            )}
            {vacancy.employmentType && (
              <Badge variant="purple" icon={<Briefcase size={12} />}>
                {getEmploymentTypeLabel(vacancy.employmentType)}
              </Badge>
            )}
            {vacancy.specialisation && (
              <Badge variant="teal" icon={<Stethoscope size={12} />}>
                {vacancy.specialisation}
              </Badge>
            )}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{vacancy.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <Button
            variant={isSaved ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => handleToggleSave(vacancy)}
            disabled={isToggling}
            icon={isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          >
            {isSaved ? 'Saved' : 'Save Job'}
          </Button>

          {isApplied ? (
            <Button
              variant="outline"
              size="sm"
              disabled
              icon={<CheckCircle2 size={15} />}
              className="ml-auto"
            >
              Applied
            </Button>
          ) : (
            <Button
              variant="purple"
              size="sm"
              onClick={() => openApplyDialog(vacancy)}
              icon={<Send size={15} />}
              className="ml-auto"
            >
              Apply
            </Button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {actionMessage && (
        <Alert
          variant={actionMessage.type === 'success' ? 'success' : 'error'}
          title={actionMessage.type === 'success' ? 'Updated' : 'Error'}
          description={actionMessage.text}
        />
      )}

      {listsError && (
        <Alert variant="error" title="Error" description={listsError} />
      )}

      {activeTab === 'find' && (
        <div className="flex flex-col gap-5">
          <Card className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div className="[&_.form-group]:mb-0">
                <Input
                  id="therapist-job-search"
                  label="Search Jobs"
                  placeholder="Title, role, keyword..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  icon={<Search size={16} />}
                />
              </div>

              <div className="[&_.form-group]:mb-0">
                <Select
                  id="therapist-job-location"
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
                  id="therapist-job-type"
                  label="Job Type"
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  options={EMPLOYMENT_TYPE_OPTIONS}
                />
              </div>

              <div className="[&_.form-group]:mb-0">
                <Select
                  id="therapist-job-specialisation"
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

            {(hasActiveFilters || filteringVacancies) && (
              <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  {filteringVacancies
                    ? 'Filtering openings...'
                    : `Showing ${vacancies.length} matching ${vacancies.length === 1 ? 'job' : 'jobs'}`}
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
          </Card>

          {loadingVacancies ? (
            <div className="flex items-center justify-center py-12 gap-3 text-sm text-slate-600">
              <RefreshCw className="animate-spin text-accent-purple" size={20} />
              <span>Loading open jobs...</span>
            </div>
          ) : vacanciesError ? (
            <Alert variant="error" title="Error" description={vacanciesError} />
          ) : vacancies.length === 0 ? (
            <Card className="bg-white border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-slate-600">
                No active vacancies match your current search or filters.
              </p>
              {hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={handleClearFilters}>
                  Reset Filters
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {vacancies.map(renderVacancyCard)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="flex flex-col gap-4">
          {isLoadingLists ? (
            <div className="flex items-center justify-center py-12 gap-3 text-sm text-slate-600">
              <RefreshCw className="animate-spin text-accent-purple" size={20} />
              <span>Loading saved jobs...</span>
            </div>
          ) : savedJobs.length === 0 ? (
            <Card className="bg-white border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-slate-600">
                You have not saved any jobs yet.
              </p>
              <Button variant="purple" size="sm" onClick={() => onSwitchTab('find')}>
                Find Jobs
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {savedJobs.map((item) => renderVacancyCard(item.vacancy_detail))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="flex flex-col gap-4">
          {isLoadingLists ? (
            <div className="flex items-center justify-center py-12 gap-3 text-sm text-slate-600">
              <RefreshCw className="animate-spin text-accent-purple" size={20} />
              <span>Loading your applications...</span>
            </div>
          ) : applications.length === 0 ? (
            <Card className="bg-white border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-slate-600">
                You have not applied to any vacancies yet.
              </p>
              <Button variant="purple" size="sm" onClick={() => onSwitchTab('find')}>
                Browse Open Jobs
              </Button>
            </Card>
          ) : (
            <div className="flex flex-col gap-4">
              {applications.map((app) => (
                <Card
                  key={app.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {app.vacancy_detail.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {app.vacancy_detail.location && (
                          <Badge variant="blue" icon={<MapPin size={12} />}>
                            {app.vacancy_detail.location}
                          </Badge>
                        )}
                        {app.vacancy_detail.employmentType && (
                          <Badge variant="purple" icon={<Briefcase size={12} />}>
                            {getEmploymentTypeLabel(app.vacancy_detail.employmentType)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Badge
                      variant={APPLICATION_STATUS_VARIANT[app.status]}
                      icon={<CheckCircle2 size={12} />}
                    >
                      {app.status_label}
                    </Badge>
                  </div>

                  {app.status === 'not_selected' ? (
                    <Alert
                      variant="warning"
                      title="Not Selected"
                      description="This application was not progressed. You can keep browsing other open roles."
                    />
                  ) : (
                    <ApplicationStageTimeline status={app.status} />
                  )}

                  {(app.interview_scheduled_at ||
                    app.interview_mode ||
                    app.interview_location ||
                    app.interview_instructions) && (
                    <div className="rounded-xl border border-accent-purple/30 bg-accent-purple/5 p-3.5 flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-accent-purple">
                          Interview
                        </span>
                        {app.interview_mode_label && (
                          <Badge variant="purple">{app.interview_mode_label}</Badge>
                        )}
                      </div>
                      {app.interview_scheduled_at && (
                        <div className="inline-flex items-center gap-1.5 text-sm text-slate-800">
                          <CalendarDays size={14} />
                          {formatInterviewDateTime(app.interview_scheduled_at)}
                        </div>
                      )}
                      {app.interview_location && (
                        <div className="inline-flex items-start gap-1.5 text-sm text-slate-700">
                          <MapPin size={14} className="mt-0.5" />
                          <span>{app.interview_location}</span>
                        </div>
                      )}
                      {app.interview_instructions && (
                        <p className="text-sm text-slate-700">{app.interview_instructions}</p>
                      )}
                    </div>
                  )}

                  {(app.offer_status !== 'not_issued' ||
                    app.joining_status !== 'not_confirmed' ||
                    app.joining_date) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        className={`rounded-xl border p-3.5 ${
                          app.offer_status === 'issued' || app.offer_status === 'accepted'
                            ? 'border-accent-teal/40 bg-accent-teal/5'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Offer Status
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {app.offer_status_label}
                        </div>
                      </div>
                      <div
                        className={`rounded-xl border p-3.5 ${
                          app.joining_status === 'confirmed' || app.joining_status === 'joined'
                            ? 'border-accent-teal/40 bg-accent-teal/5'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Joining Status
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {app.joining_status_label}
                        </div>
                        {app.joining_date && (
                          <div className="mt-1 text-xs text-slate-600">
                            Joining date: {new Date(`${app.joining_date}T00:00:00`).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {app.cover_note && (
                    <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      Cover note: {app.cover_note}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText size={13} />
                      {app.resume_name ? `Resume attached: ${app.resume_name}` : 'Profile submitted without resume file'}
                    </span>
                    <span>
                      Applied {new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <Dialog open={Boolean(applyTarget)} onOpenChange={(open) => !open && !submittingApply && setApplyTarget(null)}>
        <DialogContent className="sm:max-w-lg bg-white">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold text-slate-900">
              Confirm Application
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              {applyTarget ? `Apply to ${applyTarget.title} using your saved therapist profile.` : ''}
            </DialogDescription>
          </DialogHeader>

          {applyTarget && (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm flex flex-col gap-1.5">
                <div className="font-semibold text-slate-900">{therapist.name}</div>
                <div className="text-slate-600">{therapist.email} · {therapist.phone_number}</div>
                {profile?.qualifications && (
                  <div className="text-slate-600">Qualifications: {profile.qualifications}</div>
                )}
                <div className="inline-flex items-center gap-1.5 text-xs mt-1">
                  {profile?.resume_name ? (
                    <span className="text-accent-teal font-medium inline-flex items-center gap-1">
                      <FileText size={13} />
                      Resume attached: {profile.resume_name}
                    </span>
                  ) : (
                    <span className="text-amber-700 inline-flex items-center gap-1">
                      <AlertTriangle size={13} />
                      No resume uploaded yet (profile details will still be sent)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="apply-cover-note" className="text-sm font-medium text-slate-800">
                  Optional Cover Note
                </label>
                <textarea
                  id="apply-cover-note"
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share a brief note about your availability or relevant clinical experience..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent-purple/40"
                />
              </div>

              {applyError && (
                <Alert variant="error" title="Application Failed" description={applyError} />
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setApplyTarget(null)}
              disabled={submittingApply}
            >
              Cancel
            </Button>
            <Button
              variant="purple"
              size="sm"
              onClick={handleConfirmApply}
              disabled={submittingApply}
              icon={<Send size={14} />}
            >
              {submittingApply ? 'Submitting...' : 'Confirm Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export async function loadTherapistJobLists(): Promise<{
  savedJobs: SavedJobItem[];
  applications: JobApplicationItem[];
}> {
  const [savedJobs, applications] = await Promise.all([
    getTherapistSavedJobs(),
    getTherapistApplications(),
  ]);
  return { savedJobs, applications };
}
