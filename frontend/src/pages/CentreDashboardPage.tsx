import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Clock,
  AlertTriangle,
  LogOut,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Upload,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { Card, Button, Badge, Input, Alert } from '../components/ui';
import { getCentreProfile, updateCentreProfile, logoutCentre } from '../api/centres';
import type { CentreProfileData, CentreVerificationStatus } from '../api/centres';

function getCentreBadgeMeta(status: CentreVerificationStatus) {
  switch (status) {
    case 'verified':
      return { label: 'Verified Centre', variant: 'teal' as const, icon: <ShieldCheck size={13} /> };
    case 'rejected':
      return { label: 'Verification Rejected', variant: 'orange' as const, icon: <AlertTriangle size={13} /> };
    case 'pending':
    default:
      return { label: 'Pending Verification', variant: 'orange' as const, icon: <Clock size={13} /> };
  }
}

export default function CentreDashboardPage(): ReactNode {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CentreProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Editable profile fields
  const [centreName, setCentreName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [specialties, setSpecialties] = useState('');
  const [description, setDescription] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const syncForm = (data: CentreProfileData) => {
    setProfile(data);
    setCentreName(data.centre_name || '');
    setContactPerson(data.contact_person || '');
    setPhoneNumber(data.phone_number || '');
    setLocation(data.location || '');
    setAddress(data.address || '');
    setWebsite(data.website || '');
    setSpecialties(data.specialties || '');
    setDescription(data.description || '');
    setLogoFile(null);
    setLogoPreview(data.logo_url || null);
  };

  useEffect(() => {
    let cancelled = false;
    getCentreProfile()
      .then((data) => {
        if (!cancelled) syncForm(data);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load your centre profile.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(null);
    setSaveError(null);
    try {
      const updated = await updateCentreProfile({
        centre_name: centreName.trim(),
        contact_person: contactPerson.trim(),
        phone_number: phoneNumber.trim(),
        location: location.trim(),
        address: address.trim(),
        website: website.trim(),
        specialties: specialties.trim(),
        description: description.trim(),
        logo: logoFile,
      });
      syncForm(updated);
      setSaveSuccess('Centre profile saved.');
    } catch {
      setSaveError('Unable to save centre profile. Please check your inputs.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutCentre();
    navigate('/centre/login');
  };

  const badgeMeta = getCentreBadgeMeta(profile?.verification_status || 'pending');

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
          <Badge variant="teal" icon={<Building2 size={12} />}>
            Centre Portal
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
            <RefreshCw className="animate-spin text-accent-teal" size={28} />
            <p className="text-sm text-slate-600">Loading your centre dashboard...</p>
          </div>
        ) : error ? (
          <Alert variant="error" title="Error" description={error} />
        ) : profile ? (
          <>
            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt={`${profile.centre_name} logo`}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-slate-50"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400">
                    <Building2 size={26} />
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="font-display text-2xl font-bold text-slate-900">
                      {profile.centre_name}
                    </h1>
                    <Badge variant={badgeMeta.variant} icon={badgeMeta.icon}>
                      {badgeMeta.label}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Mail size={13} />
                      {profile.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone size={13} />
                      {profile.phone_number}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} />
                      {profile.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start md:items-end gap-1.5">
                {profile.is_verified ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-teal">
                    <CheckCircle2 size={15} />
                    <span>Vacancy posting unlocked</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Briefcase size={14} />
                    <span>Vacancy posting unlocks after verification</span>
                  </span>
                )}
                {profile.verification_notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
                    Reviewer Note: {profile.verification_notes}
                  </p>
                )}
              </div>
            </Card>

            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Centre Profile &amp; Branding
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Keep your organisation details, location, and centre logo up to date for therapist verification.
                </p>
              </div>

              {saveSuccess && <Alert variant="success" title="Saved" description={saveSuccess} />}
              {saveError && <Alert variant="error" title="Error" description={saveError} />}

              <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-centre-name" className="text-sm font-semibold text-slate-800">
                      Centre Name
                    </label>
                    <Input
                      id="profile-centre-name"
                      value={centreName}
                      onChange={(e) => setCentreName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-contact-person" className="text-sm font-semibold text-slate-800">
                      Contact Person
                    </label>
                    <Input
                      id="profile-contact-person"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-phone" className="text-sm font-semibold text-slate-800">
                      Phone Number
                    </label>
                    <Input
                      id="profile-phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-location" className="text-sm font-semibold text-slate-800">
                      City / Location
                    </label>
                    <Input
                      id="profile-location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-website" className="text-sm font-semibold text-slate-800">
                      Website
                    </label>
                    <Input
                      id="profile-website"
                      type="url"
                      placeholder="https://yourcentre.in"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-specialties" className="text-sm font-semibold text-slate-800">
                      Clinical Specialties
                    </label>
                    <Input
                      id="profile-specialties"
                      placeholder="Speech Therapy, Occupational Therapy, ABA"
                      value={specialties}
                      onChange={(e) => setSpecialties(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-address" className="text-sm font-semibold text-slate-800">
                    Full Address
                  </label>
                  <Input
                    id="profile-address"
                    placeholder="Street address, landmark, PIN code"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-description" className="text-sm font-semibold text-slate-800">
                    About Your Centre
                  </label>
                  <textarea
                    id="profile-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your centre, multidisciplinary team, and care philosophy..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="profile-logo" className="text-sm font-semibold text-slate-800">
                    Centre Logo (PNG, JPG, WEBP)
                  </label>
                  <div className="flex items-center gap-3 flex-wrap">
                    <label
                      htmlFor="profile-logo"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Upload size={15} />
                      <span>{logoFile ? logoFile.name : profile.logo_name || 'Upload Centre Logo'}</span>
                    </label>
                    <input
                      id="profile-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoChange}
                      className="sr-only"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="teal" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Centre Profile'}
                  </Button>
                </div>
              </form>
            </Card>
          </>
        ) : null}
      </main>
    </div>
  );
}
