import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, ShieldCheck, LogOut, Briefcase, Users, Mail, Phone, RefreshCw, Clock, AlertTriangle, CheckCircle2, Search, Bookmark, Send, Bell, Settings } from 'lucide-react';
import { Card, Button, Badge, Alert } from '../components/ui';
import { getTherapistDashboard, logoutTherapist, getTherapistSavedJobs, getTherapistApplications } from '../api/therapists';
import type { TherapistUser, TherapistProfileData, TherapistVerificationStatus, SavedJobItem, JobApplicationItem } from '../api/therapists';
import { TherapistProfileEditor } from '../features/therapist/TherapistProfileEditor';
import { TherapistJobsPanel } from '../features/therapist/TherapistJobsPanel';
import type { TherapistJobsTab } from '../features/therapist/TherapistJobsPanel';
import { TherapistSettingsPanel } from '../features/therapist/TherapistSettingsPanel';
import type { TherapistSettingsTab } from '../features/therapist/TherapistSettingsPanel';

function getVerificationBadgeMeta(status: TherapistVerificationStatus) {
  switch (status) {
    case 'verified':
      return { label: 'Verified', variant: 'teal' as const, icon: <ShieldCheck size={12} /> };
    case 'rejected':
      return { label: 'Rejected', variant: 'orange' as const, icon: <AlertTriangle size={12} /> };
    case 'unverified':
      return { label: 'Unverified', variant: 'purple' as const, icon: <Clock size={12} /> };
    case 'pending':
    default:
      return { label: 'Pending Verification', variant: 'orange' as const, icon: <Clock size={12} /> };
  }
}

export default function TherapistDashboardPage(): ReactNode {
  const navigate = useNavigate();
  const [therapist, setTherapist] = useState<TherapistUser | null>(null);
  const [profile, setProfile] = useState<TherapistProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardTab, setDashboardTab] = useState<'profile' | TherapistJobsTab | TherapistSettingsTab>('profile');
  const [savedJobs, setSavedJobs] = useState<SavedJobItem[]>([]);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [hasLoadedJobLists, setHasLoadedJobLists] = useState(false);
  const [isLoadingJobLists, setIsLoadingJobLists] = useState(false);
  const [jobListsError, setJobListsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getTherapistDashboard()
      .then((dashRes) => {
        if (!cancelled) {
          setTherapist(dashRes.therapist);
          if (dashRes.profile) setProfile(dashRes.profile);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load your therapist profile summary.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (
      (dashboardTab !== 'find' && dashboardTab !== 'saved' && dashboardTab !== 'applications') ||
      hasLoadedJobLists ||
      !therapist
    ) {
      return;
    }
    let cancelled = false;
    setIsLoadingJobLists(true);
    setJobListsError(null);
    Promise.all([getTherapistSavedJobs(), getTherapistApplications()])
      .then(([saved, apps]) => {
        if (!cancelled) {
          setSavedJobs(saved);
          setApplications(apps);
          setHasLoadedJobLists(true);
        }
      })
      .catch(() => {
        if (!cancelled) setJobListsError('Unable to load your saved jobs and applications.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingJobLists(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dashboardTab, hasLoadedJobLists, therapist]);

  const handleProfileUpdate = (updated: TherapistProfileData) => {
    setProfile(updated);
    setTherapist((prev) =>
      prev
        ? {
            ...prev,
            first_name: updated.first_name,
            last_name: updated.last_name,
            name: `${updated.first_name} ${updated.last_name}`.trim() || prev.email,
            phone_number: updated.phone_number,
          }
        : prev
    );
  };

  const handleLogout = async () => {
    await logoutTherapist();
    navigate('/therapist/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display font-bold text-xl text-slate-900 cursor-pointer"
          >
            Thera<span className="text-brand-blue">Link</span>
          </button>
          <Badge variant="purple" icon={<UserCheck size={12} />}>
            Therapist Dashboard
          </Badge>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          icon={<LogOut size={16} />}
        >
          Log Out
        </Button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 flex flex-col gap-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <RefreshCw className="animate-spin text-accent-purple" size={28} />
            <p className="text-sm text-slate-600">Loading your dashboard...</p>
          </div>
        ) : error ? (
          <Alert variant="error" title="Error" description={error} />
        ) : therapist ? (
          <>
            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-900">
                    Welcome, {therapist.name}
                  </h1>
                  <Badge variant="teal" icon={<ShieldCheck size={12} />}>
                    Verified Account
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={14} />
                    {therapist.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone size={14} />
                    {therapist.phone_number}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  variant="purple"
                  onClick={() => setDashboardTab('find')}
                  icon={<Briefcase size={16} />}
                >
                  Find Jobs
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/career-network')}
                  icon={<Users size={16} />}
                >
                  Career Network
                </Button>
              </div>
            </Card>

            <nav
              aria-label="Therapist dashboard sections"
              className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
            >
              <Button
                variant={dashboardTab === 'profile' ? 'purple' : 'outline'}
                size="sm"
                onClick={() => setDashboardTab('profile')}
                icon={<UserCheck size={15} />}
              >
                Profile &amp; Verification
              </Button>
              <Button
                variant={dashboardTab === 'find' ? 'purple' : 'outline'}
                size="sm"
                onClick={() => setDashboardTab('find')}
                icon={<Search size={15} />}
              >
                Find Jobs
              </Button>
              <Button
                variant={dashboardTab === 'saved' ? 'purple' : 'outline'}
                size="sm"
                onClick={() => setDashboardTab('saved')}
                icon={<Bookmark size={15} />}
              >
                {savedJobs.length > 0 ? `Saved Jobs (${savedJobs.length})` : 'Saved Jobs'}
              </Button>
              <Button
                variant={dashboardTab === 'applications' ? 'purple' : 'outline'}
                size="sm"
                onClick={() => setDashboardTab('applications')}
                icon={<Send size={15} />}
              >
                {applications.length > 0 ? `My Applications (${applications.length})` : 'My Applications'}
              </Button>
              <Button
                variant={dashboardTab === 'alerts' ? 'purple' : 'outline'}
                size="sm"
                onClick={() => setDashboardTab('alerts')}
                icon={<Bell size={15} />}
              >
                Job Alerts
              </Button>
              <Button
                variant={dashboardTab === 'settings' ? 'purple' : 'outline'}
                size="sm"
                onClick={() => setDashboardTab('settings')}
                icon={<Settings size={15} />}
              >
                Account Settings
              </Button>
            </nav>

            {dashboardTab === 'profile' ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Account Status
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Your therapist account has completed OTP verification. You are ready to explore active placement openings and manage future profile updates.
                    </p>
                  </Card>

                  <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Placement Support
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Explore open clinical, school, and home-health roles on the Vacancies board or connect with coordinators directly.
                    </p>
                  </Card>
                </div>

                {profile && (
                  <>
                    <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-lg font-bold text-slate-900">
                            Profile Completion &amp; Credential Verification
                          </h2>
                          <p className="text-sm text-slate-600">
                            Complete all sections so partner centres can review your full clinical profile.
                          </p>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          {(() => {
                            const meta = getVerificationBadgeMeta(profile.verification_status || 'pending');
                            return (
                              <Badge variant={meta.variant} icon={meta.icon}>
                                {meta.label}
                              </Badge>
                            );
                          })()}
                          <span className="text-sm font-bold text-slate-900">
                            {profile.completion_percentage ?? 0}% Complete
                          </span>
                        </div>
                      </div>

                      <div
                        className="w-full h-3 bg-slate-100 rounded-full overflow-hidden"
                        role="progressbar"
                        aria-label="Profile completion"
                        aria-valuenow={profile.completion_percentage ?? 0}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full bg-accent-purple transition-all duration-300 rounded-full"
                          style={{ width: `${profile.completion_percentage ?? 0}%` }}
                        />
                      </div>

                      {profile.verification_notes && (
                        <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                          Reviewer Note: {profile.verification_notes}
                        </p>
                      )}

                      {profile.missing_fields && profile.missing_fields.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Missing Items ({profile.missing_fields.length})
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {profile.missing_fields.map((item) => (
                              <span
                                key={item}
                                className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs font-semibold text-accent-teal inline-flex items-center gap-1.5">
                          <CheckCircle2 size={15} />
                          <span>All profile sections and documents are complete.</span>
                        </div>
                      )}
                    </Card>

                    <TherapistProfileEditor
                      profile={profile}
                      onProfileChange={handleProfileUpdate}
                    />
                  </>
                )}
              </>
            ) : dashboardTab === 'alerts' || dashboardTab === 'settings' ? (
              <TherapistSettingsPanel
                activeTab={dashboardTab}
                onSwitchToFindJobs={() => setDashboardTab('find')}
              />
            ) : (
              <TherapistJobsPanel
                activeTab={dashboardTab}
                therapist={therapist}
                profile={profile}
                savedJobs={savedJobs}
                applications={applications}
                isLoadingLists={isLoadingJobLists}
                listsError={jobListsError}
                onSavedJobsChange={setSavedJobs}
                onApplicationsChange={setApplications}
                onSwitchTab={setDashboardTab}
              />
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
