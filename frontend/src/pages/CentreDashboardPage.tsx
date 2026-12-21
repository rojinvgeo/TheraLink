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
  Plus,
  Edit3,
  Trash2,
  XCircle,
  X,
} from 'lucide-react';
import { Card, Button, Badge, Input, Alert } from '../components/ui';
import {
  getCentreProfile,
  updateCentreProfile,
  logoutCentre,
  getCentreVacancies,
  createCentreVacancy,
  updateCentreVacancy,
  deleteCentreVacancy,
} from '../api/centres';
import type {
  CentreProfileData,
  CentreVerificationStatus,
  CentreVacancyInput,
} from '../api/centres';
import type { Vacancy } from '../features/vacancies/vacancyTypes';

function getVacancyStatusBadge(status?: Vacancy['status']) {
  switch (status) {
    case 'active':
      return { label: 'Active', variant: 'teal' as const };
    case 'closed':
      return { label: 'Closed', variant: 'orange' as const };
    case 'archived':
      return { label: 'Archived', variant: 'purple' as const };
    case 'draft':
    default:
      return { label: 'Draft', variant: 'blue' as const };
  }
}

function getEmploymentTypeLabel(type?: Vacancy['employmentType']) {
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
      return 'Not specified';
  }
}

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

  // Centre vacancies state
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [vacanciesLoading, setVacanciesLoading] = useState(false);
  const [vacancyError, setVacancyError] = useState<string | null>(null);
  const [vacancySuccess, setVacancySuccess] = useState<string | null>(null);
  const [vacancyModalOpen, setVacancyModalOpen] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | null>(null);
  const [vacancySaving, setVacancySaving] = useState(false);

  // Vacancy modal form state
  const [vacTitle, setVacTitle] = useState('');
  const [vacSlug, setVacSlug] = useState('');
  const [vacStatus, setVacStatus] = useState<CentreVacancyInput['status']>('active');
  const [vacLocation, setVacLocation] = useState('');
  const [vacEmploymentType, setVacEmploymentType] = useState<NonNullable<Vacancy['employmentType']>>('full_time');
  const [vacSpecialisation, setVacSpecialisation] = useState('');
  const [vacSalaryRange, setVacSalaryRange] = useState('');
  const [vacExperienceRequired, setVacExperienceRequired] = useState('');
  const [vacSummary, setVacSummary] = useState('');
  const [vacRequirements, setVacRequirements] = useState('');
  const [vacDescription, setVacDescription] = useState('');
  const [vacFormError, setVacFormError] = useState<string | null>(null);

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

  useEffect(() => {
    if (!profile?.is_verified) {
      setVacancies([]);
      return;
    }
    let cancelled = false;
    setVacanciesLoading(true);
    setVacancyError(null);
    getCentreVacancies()
      .then((list) => {
        if (!cancelled) setVacancies(list);
      })
      .catch(() => {
        if (!cancelled) setVacancyError('Unable to load your centre vacancies.');
      })
      .finally(() => {
        if (!cancelled) setVacanciesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile?.is_verified]);

  useEffect(() => {
    if (!editingVacancy && vacTitle) {
      const generated = vacTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setVacSlug(generated);
    }
  }, [vacTitle, editingVacancy]);

  const openCreateVacancyModal = () => {
    setEditingVacancy(null);
    setVacTitle('');
    setVacSlug('');
    setVacStatus('active');
    setVacLocation(profile?.location || '');
    setVacEmploymentType('full_time');
    setVacSpecialisation('');
    setVacSalaryRange('');
    setVacExperienceRequired('');
    setVacSummary('');
    setVacRequirements('');
    setVacDescription('');
    setVacFormError(null);
    setVacancyModalOpen(true);
  };

  const openEditVacancyModal = (vacancy: Vacancy) => {
    setEditingVacancy(vacancy);
    setVacTitle(vacancy.title);
    setVacSlug(vacancy.slug);
    setVacStatus(vacancy.status || 'active');
    setVacLocation(vacancy.location || '');
    setVacEmploymentType(vacancy.employmentType || 'full_time');
    setVacSpecialisation(vacancy.specialisation || '');
    setVacSalaryRange(vacancy.salaryRange || '');
    setVacExperienceRequired(vacancy.experienceRequired || '');
    setVacSummary(vacancy.summary || '');
    setVacRequirements(vacancy.requirements || '');
    setVacDescription(vacancy.description || '');
    setVacFormError(null);
    setVacancyModalOpen(true);
  };

  const handleVacancySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setVacFormError(null);
    if (!vacTitle.trim() || !vacSummary.trim()) {
      setVacFormError('Title and summary are required.');
      return;
    }

    const payload: CentreVacancyInput = {
      title: vacTitle.trim(),
      slug: vacSlug.trim() || undefined,
      status: vacStatus,
      location: vacLocation.trim() || undefined,
      employment_type: vacEmploymentType,
      specialisation: vacSpecialisation.trim() || undefined,
      salary_range: vacSalaryRange.trim() || undefined,
      experience_required: vacExperienceRequired.trim() || undefined,
      summary: vacSummary.trim(),
      requirements: vacRequirements.trim() || undefined,
      description: vacDescription.trim() || undefined,
    };

    setVacancySaving(true);
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      if (editingVacancy) {
        const updated = await updateCentreVacancy(editingVacancy.id, payload);
        setVacancies((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
        setVacancySuccess(`Updated "${updated.title}".`);
      } else {
        const created = await createCentreVacancy(payload);
        setVacancies((prev) => [created, ...prev]);
        setVacancySuccess(`Posted "${created.title}".`);
      }
      setVacancyModalOpen(false);
    } catch {
      setVacFormError('Unable to save vacancy. Check that the slug is unique and required fields are valid.');
    } finally {
      setVacancySaving(false);
    }
  };

  const handleToggleCloseVacancy = async (vacancy: Vacancy) => {
    const nextStatus: CentreVacancyInput['status'] = vacancy.status === 'closed' ? 'active' : 'closed';
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      const updated = await updateCentreVacancy(vacancy.id, { status: nextStatus });
      setVacancies((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setVacancySuccess(
        nextStatus === 'closed' ? `Closed "${updated.title}".` : `Reopened "${updated.title}".`
      );
    } catch {
      setVacancyError('Unable to update vacancy status.');
    }
  };

  const handleDeleteVacancy = async (vacancy: Vacancy) => {
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      await deleteCentreVacancy(vacancy.id);
      setVacancies((prev) => prev.filter((v) => v.id !== vacancy.id));
      setVacancySuccess(`Deleted "${vacancy.title}".`);
    } catch {
      setVacancyError('Unable to delete vacancy.');
    }
  };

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

            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Manage Vacancies
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Post open therapy roles with salary range, experience, and requirements, or edit and close existing listings.
                  </p>
                </div>
                {profile.is_verified && (
                  <Button
                    type="button"
                    variant="teal"
                    size="sm"
                    icon={<Plus size={16} />}
                    onClick={openCreateVacancyModal}
                  >
                    Post Vacancy
                  </Button>
                )}
              </div>

              {!profile.is_verified ? (
                <Alert
                  variant="info"
                  title="Verification Required"
                  description="Your centre must be verified by TheraLink staff before you can post or manage vacancies."
                />
              ) : (
                <>
                  {vacancySuccess && <Alert variant="success" title="Updated" description={vacancySuccess} />}
                  {vacancyError && <Alert variant="error" title="Error" description={vacancyError} />}

                  {vacanciesLoading ? (
                    <div className="flex items-center gap-2 text-sm text-slate-600 py-4">
                      <RefreshCw className="animate-spin text-accent-teal" size={16} />
                      <span>Loading centre vacancies...</span>
                    </div>
                  ) : vacancies.length === 0 ? (
                    <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                      No vacancies posted yet. Click &ldquo;Post Vacancy&rdquo; to publish your first role.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {vacancies.map((vacancy) => {
                        const statusMeta = getVacancyStatusBadge(vacancy.status);
                        return (
                          <div
                            key={vacancy.id}
                            className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                          >
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-slate-900">{vacancy.title}</h3>
                                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                {vacancy.location && <span>{vacancy.location}</span>}
                                <span>{getEmploymentTypeLabel(vacancy.employmentType)}</span>
                                {vacancy.salaryRange && <span>Salary: {vacancy.salaryRange}</span>}
                                {vacancy.experienceRequired && <span>Experience: {vacancy.experienceRequired}</span>}
                              </div>
                              <p className="text-sm text-slate-600 line-clamp-2">{vacancy.summary}</p>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap shrink-0">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<Edit3 size={14} />}
                                onClick={() => openEditVacancyModal(vacancy)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<XCircle size={14} />}
                                onClick={() => handleToggleCloseVacancy(vacancy)}
                              >
                                {vacancy.status === 'closed' ? 'Reopen' : 'Close'}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<Trash2 size={14} />}
                                onClick={() => handleDeleteVacancy(vacancy)}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </Card>
          </>
        ) : null}
      </main>

      {vacancyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="centre-vacancy-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <h2 id="centre-vacancy-modal-title" className="font-display text-lg font-bold text-slate-900">
                {editingVacancy ? 'Edit Vacancy' : 'Post New Vacancy'}
              </h2>
              <button
                type="button"
                aria-label="Close vacancy modal"
                onClick={() => setVacancyModalOpen(false)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {vacFormError && <Alert variant="error" title="Error" description={vacFormError} />}

            <form onSubmit={handleVacancySubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-title" className="text-sm font-semibold text-slate-800">
                    Job Title
                  </label>
                  <Input
                    id="vacancy-title"
                    value={vacTitle}
                    onChange={(e) => setVacTitle(e.target.value)}
                    placeholder="Senior Speech Therapist"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-slug" className="text-sm font-semibold text-slate-800">
                    URL Slug
                  </label>
                  <Input
                    id="vacancy-slug"
                    value={vacSlug}
                    onChange={(e) => setVacSlug(e.target.value)}
                    placeholder="senior-speech-therapist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-location" className="text-sm font-semibold text-slate-800">
                    Location
                  </label>
                  <Input
                    id="vacancy-location"
                    value={vacLocation}
                    onChange={(e) => setVacLocation(e.target.value)}
                    placeholder="Bengaluru"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-employment-type" className="text-sm font-semibold text-slate-800">
                    Employment Type
                  </label>
                  <select
                    id="vacancy-employment-type"
                    value={vacEmploymentType}
                    onChange={(e) =>
                      setVacEmploymentType(e.target.value as NonNullable<Vacancy['employmentType']>)
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  >
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="temporary">Temporary</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-status" className="text-sm font-semibold text-slate-800">
                    Status
                  </label>
                  <select
                    id="vacancy-status"
                    value={vacStatus}
                    onChange={(e) => setVacStatus(e.target.value as CentreVacancyInput['status'])}
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-specialisation" className="text-sm font-semibold text-slate-800">
                    Specialisation
                  </label>
                  <Input
                    id="vacancy-specialisation"
                    value={vacSpecialisation}
                    onChange={(e) => setVacSpecialisation(e.target.value)}
                    placeholder="Speech Therapy"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-salary-range" className="text-sm font-semibold text-slate-800">
                    Salary Range
                  </label>
                  <Input
                    id="vacancy-salary-range"
                    value={vacSalaryRange}
                    onChange={(e) => setVacSalaryRange(e.target.value)}
                    placeholder="₹45,000 - ₹65,000 / month"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-experience" className="text-sm font-semibold text-slate-800">
                    Experience Required
                  </label>
                  <Input
                    id="vacancy-experience"
                    value={vacExperienceRequired}
                    onChange={(e) => setVacExperienceRequired(e.target.value)}
                    placeholder="2+ years"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancy-summary" className="text-sm font-semibold text-slate-800">
                  Summary
                </label>
                <textarea
                  id="vacancy-summary"
                  rows={2}
                  value={vacSummary}
                  onChange={(e) => setVacSummary(e.target.value)}
                  placeholder="Brief overview of the role..."
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancy-requirements" className="text-sm font-semibold text-slate-800">
                  Job Requirements
                </label>
                <textarea
                  id="vacancy-requirements"
                  rows={3}
                  value={vacRequirements}
                  onChange={(e) => setVacRequirements(e.target.value)}
                  placeholder="Qualifications, RCI registration, clinical skills..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancy-description" className="text-sm font-semibold text-slate-800">
                  Full Description
                </label>
                <textarea
                  id="vacancy-description"
                  rows={3}
                  value={vacDescription}
                  onChange={(e) => setVacDescription(e.target.value)}
                  placeholder="Detailed responsibilities and centre environment..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setVacancyModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal" disabled={vacancySaving}>
                  {vacancySaving ? 'Saving...' : editingVacancy ? 'Save Changes' : 'Publish Vacancy'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
