import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, ShieldCheck, LogOut, Briefcase, Users, Mail, Phone, RefreshCw } from 'lucide-react';
import { Card, Button, Badge, Alert } from '../components/ui';
import { getTherapistDashboard, logoutTherapist } from '../api/therapists';
import type { TherapistUser, TherapistProfileData } from '../api/therapists';
import { TherapistProfileEditor } from '../features/therapist/TherapistProfileEditor';

export default function TherapistDashboardPage(): ReactNode {
  const navigate = useNavigate();
  const [therapist, setTherapist] = useState<TherapistUser | null>(null);
  const [profile, setProfile] = useState<TherapistProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
                  onClick={() => navigate('/vacancies')}
                  icon={<Briefcase size={16} />}
                >
                  Browse Vacancies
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
              <TherapistProfileEditor
                profile={profile}
                onProfileChange={handleProfileUpdate}
              />
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
