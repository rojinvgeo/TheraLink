import type { FormEvent, ReactNode } from 'react';
import { useState, useEffect } from 'react';
import {
  Bell,
  Lock,
  MapPin,
  Briefcase,
  RefreshCw,
  CheckCircle2,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { Card, Button, Badge, Input, Alert } from '../../components/ui';
import {
  getTherapistJobAlerts,
  updateTherapistJobAlerts,
  changeTherapistPassword,
} from '../../api/therapists';
import type { JobAlertPreferenceData } from '../../api/therapists';

export type TherapistSettingsTab = 'alerts' | 'settings';

interface TherapistSettingsPanelProps {
  activeTab: TherapistSettingsTab;
  onSwitchToFindJobs: () => void;
}

const JOB_TYPE_OPTIONS = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
  { value: 'other', label: 'Other' },
];

const SUGGESTED_ROLES = [
  'Speech Therapy',
  'Occupational Therapy',
  'ABA / Behavioral Therapy',
  'Special Education',
  'Physiotherapy',
];

const SUGGESTED_LOCATIONS = [
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Remote',
];

function parseCommaList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      result.push(trimmed);
    }
  }
  return result;
}

function toggleCommaItem(raw: string, item: string): string {
  const list = parseCommaList(raw);
  const exists = list.some((entry) => entry.toLowerCase() === item.toLowerCase());
  const next = exists
    ? list.filter((entry) => entry.toLowerCase() !== item.toLowerCase())
    : [...list, item];
  return next.join(', ');
}

function extractApiError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const anyErr = err as { message?: string; data?: Record<string, unknown> };
    if (anyErr.data && typeof anyErr.data === 'object') {
      for (const value of Object.values(anyErr.data)) {
        if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
        if (typeof value === 'string') return value;
      }
    }
    if (typeof anyErr.message === 'string' && anyErr.message.trim()) {
      return anyErr.message;
    }
  }
  return fallback;
}

export function TherapistSettingsPanel({
  activeTab,
  onSwitchToFindJobs,
}: TherapistSettingsPanelProps): ReactNode {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [preference, setPreference] = useState<JobAlertPreferenceData | null>(null);

  // Job alerts form state
  const [isEnabled, setIsEnabled] = useState(false);
  const [rolesInput, setRolesInput] = useState('');
  const [locationsInput, setLocationsInput] = useState('');
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [alertsSaving, setAlertsSaving] = useState(false);
  const [alertsSuccess, setAlertsSuccess] = useState<string | null>(null);
  const [alertsError, setAlertsError] = useState<string | null>(null);

  // Notification channels state
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(false);
  const [notifSaving, setNotifSaving] = useState(false);
  const [notifSuccess, setNotifSuccess] = useState<string | null>(null);
  const [notifError, setNotifError] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    getTherapistJobAlerts()
      .then((data) => {
        if (cancelled) return;
        setPreference(data);
        setIsEnabled(data.is_enabled);
        setRolesInput(data.preferred_roles.join(', '));
        setLocationsInput(data.preferred_locations.join(', '));
        setSelectedJobTypes(data.preferred_job_types);
        setEmailAlerts(data.email_alerts);
        setWhatsappAlerts(data.whatsapp_alerts);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Unable to load your job alert and notification settings.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleJobType = (value: string) => {
    setSelectedJobTypes((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleSaveJobAlerts = async (e: FormEvent) => {
    e.preventDefault();
    setAlertsSaving(true);
    setAlertsSuccess(null);
    setAlertsError(null);
    try {
      const updated = await updateTherapistJobAlerts({
        is_enabled: isEnabled,
        preferred_roles: parseCommaList(rolesInput),
        preferred_locations: parseCommaList(locationsInput),
        preferred_job_types: selectedJobTypes,
      });
      setPreference(updated);
      setIsEnabled(updated.is_enabled);
      setRolesInput(updated.preferred_roles.join(', '));
      setLocationsInput(updated.preferred_locations.join(', '));
      setSelectedJobTypes(updated.preferred_job_types);
      setAlertsSuccess('Job alert preferences saved.');
    } catch (err) {
      setAlertsError(extractApiError(err, 'Failed to save job alert preferences.'));
    } finally {
      setAlertsSaving(false);
    }
  };

  const handleSaveNotifications = async (e: FormEvent) => {
    e.preventDefault();
    setNotifSaving(true);
    setNotifSuccess(null);
    setNotifError(null);
    try {
      const updated = await updateTherapistJobAlerts({
        email_alerts: emailAlerts,
        whatsapp_alerts: whatsappAlerts,
      });
      setPreference(updated);
      setEmailAlerts(updated.email_alerts);
      setWhatsappAlerts(updated.whatsapp_alerts);
      setNotifSuccess('Notification settings saved.');
    } catch (err) {
      setNotifError(extractApiError(err, 'Failed to save notification settings.'));
    } finally {
      setNotifSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(null);
    setPasswordError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in your current password and new password fields.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await changeTherapistPassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess(res.message || 'Password updated successfully.');
    } catch (err) {
      setPasswordError(extractApiError(err, 'Unable to update password.'));
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 gap-2 text-slate-600 text-sm">
        <RefreshCw size={18} className="animate-spin text-accent-purple" />
        <span>Loading settings...</span>
      </div>
    );
  }

  if (loadError) {
    return <Alert variant="error" title="Error" description={loadError} />;
  }

  if (activeTab === 'alerts') {
    const activeRoles = parseCommaList(rolesInput);
    const activeLocations = parseCommaList(locationsInput);
    const matches = preference?.matching_vacancies ?? [];

    return (
      <div className="flex flex-col gap-6">
        <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <Bell size={18} className="text-accent-purple" />
                <span>Job Alert Preferences</span>
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Choose preferred roles, locations, and job types to get matched with newly published vacancies.
              </p>
            </div>
            <Badge variant={isEnabled ? 'teal' : 'purple'}>
              {isEnabled ? 'Alerts Active' : 'Alerts Paused'}
            </Badge>
          </div>

          {alertsSuccess && (
            <Alert variant="success" title="Saved" description={alertsSuccess} />
          )}
          {alertsError && (
            <Alert variant="error" title="Error" description={alertsError} />
          )}

          <form onSubmit={handleSaveJobAlerts} className="flex flex-col gap-5">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-accent-purple focus:ring-accent-purple"
              />
              <span className="text-sm font-semibold text-slate-800">
                Enable job alerts for matching vacancies
              </span>
            </label>

            <div className="flex flex-col gap-2">
              <label htmlFor="alert-preferred-roles" className="text-sm font-semibold text-slate-800">
                Preferred Roles &amp; Specialisations
              </label>
              <Input
                id="alert-preferred-roles"
                placeholder="e.g. Speech Therapy, Occupational Therapy"
                value={rolesInput}
                onChange={(e) => setRolesInput(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_ROLES.map((role) => {
                  const selected = activeRoles.some((r) => r.toLowerCase() === role.toLowerCase());
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setRolesInput((prev) => toggleCommaItem(prev, role))}
                      className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                        selected
                          ? 'bg-accent-purple text-white border-accent-purple'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="alert-preferred-locations" className="text-sm font-semibold text-slate-800">
                Preferred Locations
              </label>
              <Input
                id="alert-preferred-locations"
                placeholder="e.g. Bengaluru, Remote"
                value={locationsInput}
                onChange={(e) => setLocationsInput(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_LOCATIONS.map((loc) => {
                  const selected = activeLocations.some((l) => l.toLowerCase() === loc.toLowerCase());
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setLocationsInput((prev) => toggleCommaItem(prev, loc))}
                      className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                        selected
                          ? 'bg-accent-teal text-white border-accent-teal'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {loc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-slate-800">Preferred Job Types</span>
              <div className="flex flex-wrap gap-3">
                {JOB_TYPE_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedJobTypes.includes(option.value)}
                      onChange={() => handleToggleJobType(option.value)}
                      className="h-4 w-4 rounded border-slate-300 text-accent-purple focus:ring-accent-purple"
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="purple" disabled={alertsSaving}>
                {alertsSaving ? 'Saving...' : 'Save Alert Preferences'}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Matching Active Vacancies
              </h3>
              <p className="text-xs text-slate-600">
                {preference?.is_enabled
                  ? 'Live openings that match your saved alert criteria.'
                  : 'Enable job alerts above to see matching active openings.'}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onSwitchToFindJobs}>
              Browse All Jobs
            </Button>
          </div>

          {!preference?.is_enabled ? (
            <p className="text-sm text-slate-500">Job alerts are currently paused.</p>
          ) : matches.length === 0 ? (
            <p className="text-sm text-slate-500">
              No active vacancies match your current filters yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {matches.map((vacancy) => (
                <div
                  key={vacancy.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-slate-900 text-sm">{vacancy.title}</span>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      {vacancy.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          {vacancy.location}
                        </span>
                      )}
                      {vacancy.employmentType && (
                        <span className="inline-flex items-center gap-1">
                          <Briefcase size={12} />
                          {vacancy.employmentType.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={onSwitchToFindJobs}>
                    View in Find Jobs
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bell size={18} className="text-accent-purple" />
            <span>Notification Channels</span>
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Control how TheraLink notifies you when matching jobs or updates are available.
          </p>
        </div>

        {notifSuccess && (
          <Alert variant="success" title="Saved" description={notifSuccess} />
        )}
        {notifError && (
          <Alert variant="error" title="Error" description={notifError} />
        )}

        <form onSubmit={handleSaveNotifications} className="flex flex-col gap-4">
          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-accent-purple focus:ring-accent-purple"
            />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <Mail size={14} />
                Email alerts
              </span>
              <span className="text-xs text-slate-600">
                Receive matching vacancy alerts and recruitment updates by email.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappAlerts}
              onChange={(e) => setWhatsappAlerts(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-accent-purple focus:ring-accent-purple"
            />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <MessageSquare size={14} />
                WhatsApp alerts
              </span>
              <span className="text-xs text-slate-600">
                Receive instant WhatsApp notifications for matching roles.
              </span>
            </div>
          </label>

          <div className="flex justify-end">
            <Button type="submit" variant="purple" disabled={notifSaving}>
              {notifSaving ? 'Saving...' : 'Save Notification Settings'}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lock size={18} className="text-accent-purple" />
            <span>Change Password</span>
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Update your account password to keep your therapist portal secure.
          </p>
        </div>

        {passwordSuccess && (
          <Alert variant="success" title="Password Updated" description={passwordSuccess} />
        )}
        {passwordError && (
          <Alert variant="error" title="Error" description={passwordError} />
        )}

        <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="current-password" className="text-sm font-semibold text-slate-800">
              Current Password
            </label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-password" className="text-sm font-semibold text-slate-800">
              New Password
            </label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm-new-password" className="text-sm font-semibold text-slate-800">
              Confirm New Password
            </label>
            <Input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500 inline-flex items-center gap-1">
              <CheckCircle2 size={13} />
              Minimum 6 characters
            </span>
            <Button type="submit" variant="purple" disabled={passwordSaving}>
              {passwordSaving ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
