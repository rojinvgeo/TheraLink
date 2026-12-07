import type { ReactNode, FormEvent, ChangeEvent } from 'react';
import { useState, useEffect } from 'react';
import {
  User,
  Briefcase,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  FileText,
  ExternalLink,
  Award,
  Camera,
} from 'lucide-react';
import { Card, Button, Input, Select, Alert, Badge } from '../../components/ui';
import {
  updateTherapistProfile,
  uploadTherapistDocument,
  deleteTherapistDocument,
} from '../../api/therapists';
import type { TherapistProfileData } from '../../api/therapists';

interface TherapistProfileEditorProps {
  profile: TherapistProfileData;
  onProfileChange: (updated: TherapistProfileData) => void;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const JOB_TYPE_OPTIONS = [
  { value: '', label: 'Select preferred job type' },
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
  { value: 'other', label: 'Other' },
];

export function TherapistProfileEditor({
  profile,
  onProfileChange,
}: TherapistProfileEditorProps): ReactNode {
  const [activeTab, setActiveTab] = useState<'credentials' | 'preferences' | 'documents'>('credentials');

  // Personal & Credentials
  const [firstName, setFirstName] = useState(profile.first_name || '');
  const [lastName, setLastName] = useState(profile.last_name || '');
  const [phoneNumber, setPhoneNumber] = useState(profile.phone_number || '');
  const [location, setLocation] = useState(profile.location || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [qualifications, setQualifications] = useState(profile.qualifications || '');
  const [specialisations, setSpecialisations] = useState(profile.specialisations || '');
  const [experienceYears, setExperienceYears] = useState(String(profile.experience_years ?? 0));
  const [experienceDetails, setExperienceDetails] = useState(profile.experience_details || '');
  const [licenseNumber, setLicenseNumber] = useState(profile.license_number || '');

  // Employment & Preferences
  const [currentEmployment, setCurrentEmployment] = useState(profile.current_employment || '');
  const [expectedSalary, setExpectedSalary] = useState(profile.expected_salary || '');
  const [preferredLocation, setPreferredLocation] = useState(profile.preferred_location || '');
  const [preferredJobType, setPreferredJobType] = useState(profile.preferred_job_type || '');
  const [noticePeriod, setNoticePeriod] = useState(profile.notice_period || '');

  // Certificate upload state
  const [certTitle, setCertTitle] = useState('');
  const [certFile, setCertFile] = useState<File | null>(null);

  // Feedback
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setFirstName(profile.first_name || '');
    setLastName(profile.last_name || '');
    setPhoneNumber(profile.phone_number || '');
    setLocation(profile.location || '');
    setBio(profile.bio || '');
    setQualifications(profile.qualifications || '');
    setSpecialisations(profile.specialisations || '');
    setExperienceYears(String(profile.experience_years ?? 0));
    setExperienceDetails(profile.experience_details || '');
    setLicenseNumber(profile.license_number || '');
    setCurrentEmployment(profile.current_employment || '');
    setExpectedSalary(profile.expected_salary || '');
    setPreferredLocation(profile.preferred_location || '');
    setPreferredJobType(profile.preferred_job_type || '');
    setNoticePeriod(profile.notice_period || '');
  }, [profile]);

  const extractError = (err: any, fallback: string): string => {
    if (!err || typeof err !== 'object') return fallback;
    if (typeof err.detail === 'string') return err.detail;
    if (typeof err.message === 'string') return err.message;
    const firstKey = Object.keys(err)[0];
    if (firstKey && Array.isArray(err[firstKey])) {
      return `${firstKey}: ${err[firstKey].join(' ')}`;
    }
    return fallback;
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveSuccess(null);
    setErrorMessage(null);
    setIsSaving(true);

    try {
      const parsedYears = Math.max(0, Number.parseInt(experienceYears || '0', 10) || 0);
      const updated = await updateTherapistProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone_number: phoneNumber.trim(),
        location: location.trim() || null,
        bio: bio.trim() || null,
        qualifications: qualifications.trim() || null,
        specialisations: specialisations.trim() || null,
        experience_years: parsedYears,
        experience_details: experienceDetails.trim() || null,
        license_number: licenseNumber.trim() || null,
        current_employment: currentEmployment.trim() || null,
        expected_salary: expectedSalary.trim() || null,
        preferred_location: preferredLocation.trim() || null,
        preferred_job_type: (preferredJobType || null) as any,
        notice_period: noticePeriod.trim() || null,
      });
      onProfileChange(updated);
      setSaveSuccess('Profile details saved successfully.');
    } catch (err) {
      setErrorMessage(extractError(err, 'Unable to save profile details. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  const validateFile = (file: File, allowedExts: string[], label: string): string | null => {
    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!allowedExts.includes(ext)) {
      return `Invalid ${label} file format. Allowed: ${allowedExts.join(', ')}`;
    }
    if (file.size > MAX_FILE_BYTES) {
      return `${label} exceeds the 5 MB limit.`;
    }
    return null;
  };

  const handleSingleUpload = async (
    docType: 'photo' | 'resume',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowed = docType === 'photo' ? ['.jpg', '.jpeg', '.png', '.webp'] : ['.pdf', '.doc', '.docx'];
    const validationErr = validateFile(file, allowed, docType);
    if (validationErr) {
      setErrorMessage(validationErr);
      setSaveSuccess(null);
      return;
    }

    setErrorMessage(null);
    setSaveSuccess(null);
    setIsUploading(true);
    try {
      const updated = await uploadTherapistDocument(docType, file);
      onProfileChange(updated);
      setSaveSuccess(`${docType === 'photo' ? 'Profile photo' : 'Resume'} uploaded.`);
    } catch (err) {
      setErrorMessage(extractError(err, `Failed to upload ${docType}.`));
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddCertificate = async (e: FormEvent) => {
    e.preventDefault();
    if (!certFile) {
      setErrorMessage('Please choose a certificate file to upload.');
      return;
    }
    const validationErr = validateFile(certFile, ['.pdf', '.jpg', '.jpeg', '.png', '.docx'], 'certificate');
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }

    setErrorMessage(null);
    setSaveSuccess(null);
    setIsUploading(true);
    try {
      const updated = await uploadTherapistDocument('certificate', certFile, {
        title: certTitle.trim() || certFile.name,
      });
      onProfileChange(updated);
      setCertTitle('');
      setCertFile(null);
      setSaveSuccess('Qualification certificate uploaded.');
    } catch (err) {
      setErrorMessage(extractError(err, 'Failed to upload certificate.'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleReplaceCertificate = async (certId: string, title: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationErr = validateFile(file, ['.pdf', '.jpg', '.jpeg', '.png', '.docx'], 'certificate');
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }

    setErrorMessage(null);
    setSaveSuccess(null);
    setIsUploading(true);
    try {
      const updated = await uploadTherapistDocument('certificate', file, {
        title,
        certificateId: certId,
      });
      onProfileChange(updated);
      setSaveSuccess('Certificate replaced.');
    } catch (err) {
      setErrorMessage(extractError(err, 'Failed to replace certificate.'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveDocument = async (docType: 'photo' | 'resume' | 'certificate', id?: string) => {
    setErrorMessage(null);
    setSaveSuccess(null);
    setIsUploading(true);
    try {
      const updated = await deleteTherapistDocument(docType, id);
      onProfileChange(updated);
      setSaveSuccess('Document removed.');
    } catch (err) {
      setErrorMessage(extractError(err, 'Failed to remove document.'));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Therapist Profile &amp; Credentials
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Keep your clinical qualifications, work preferences, resume, and certificates up to date.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Profile sections">
          <Button
            type="button"
            role="tab"
            aria-selected={activeTab === 'credentials'}
            variant={activeTab === 'credentials' ? 'purple' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('credentials')}
            icon={<User size={15} />}
          >
            Personal &amp; Credentials
          </Button>
          <Button
            type="button"
            role="tab"
            aria-selected={activeTab === 'preferences'}
            variant={activeTab === 'preferences' ? 'purple' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('preferences')}
            icon={<Briefcase size={15} />}
          >
            Work Preferences
          </Button>
          <Button
            type="button"
            role="tab"
            aria-selected={activeTab === 'documents'}
            variant={activeTab === 'documents' ? 'purple' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('documents')}
            icon={<Upload size={15} />}
          >
            Photo, Resume &amp; Certificates
          </Button>
        </div>
      </div>

      {saveSuccess && (
        <Alert
          variant="success"
          title="Saved"
          icon={<CheckCircle2 size={18} />}
          description={saveSuccess}
        />
      )}

      {errorMessage && (
        <Alert
          variant="error"
          title="Action Failed"
          icon={<AlertTriangle size={18} />}
          description={errorMessage}
        />
      )}

      {activeTab !== 'documents' ? (
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-5">
          {activeTab === 'credentials' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  id="profile-first-name"
                  label="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <Input
                  id="profile-last-name"
                  label="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
                <Input
                  id="profile-phone"
                  label="Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
                <Input
                  id="profile-location"
                  label="Current City / Location"
                  placeholder="e.g. Bengaluru, India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <Input
                  id="profile-qualifications"
                  label="Qualifications"
                  placeholder="e.g. MASLP, MOT, BCBA"
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                />
                <Input
                  id="profile-specialisations"
                  label="Specialisations"
                  placeholder="e.g. Pediatric Speech Therapy, AAC"
                  value={specialisations}
                  onChange={(e) => setSpecialisations(e.target.value)}
                />
                <Input
                  id="profile-experience-years"
                  label="Years of Experience"
                  type="number"
                  min={0}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
                <Input
                  id="profile-license-number"
                  label="Professional Registration / License Number"
                  placeholder="e.g. RCI-A12345 (where applicable)"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                />
              </div>

              <Input
                id="profile-experience-details"
                label="Clinical Experience Details"
                textarea
                placeholder="Summarize populations served, clinical settings, and assessment tools..."
                value={experienceDetails}
                onChange={(e) => setExperienceDetails(e.target.value)}
              />

              <Input
                id="profile-bio"
                label="Professional Bio"
                textarea
                placeholder="Brief introduction for clinics and hiring managers..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </>
          )}

          {activeTab === 'preferences' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                id="profile-current-employment"
                label="Current Employment Details"
                placeholder="e.g. Senior SLP at BrightSteps Clinic"
                value={currentEmployment}
                onChange={(e) => setCurrentEmployment(e.target.value)}
              />
              <Input
                id="profile-expected-salary"
                label="Expected Salary"
                placeholder="e.g. 8 LPA or $65/hr"
                value={expectedSalary}
                onChange={(e) => setExpectedSalary(e.target.value)}
              />
              <Input
                id="profile-preferred-location"
                label="Preferred Location"
                placeholder="e.g. Bengaluru, Hybrid, or Remote"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
              />
              <Select
                id="profile-preferred-job-type"
                label="Preferred Job Type"
                value={preferredJobType}
                onChange={(e) => setPreferredJobType(e.target.value)}
                options={JOB_TYPE_OPTIONS}
              />
              <Input
                id="profile-notice-period"
                label="Notice Period"
                placeholder="e.g. Immediate, 15 days, 30 days"
                value={noticePeriod}
                onChange={(e) => setNoticePeriod(e.target.value)}
              />
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-slate-100">
            <Button type="submit" variant="purple" disabled={isSaving}>
              {isSaving ? 'Saving Profile...' : 'Save Profile Changes'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Profile Photo */}
          <div className="border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {profile.photo_url ? (
                <img
                  src={profile.photo_url}
                  alt="Therapist profile photo"
                  className="w-16 h-16 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                  <Camera size={24} />
                </div>
              )}
              <div>
                <h3 className="font-semibold text-slate-900">Profile Photo</h3>
                <p className="text-xs text-slate-500">
                  {profile.photo_name ? `Current: ${profile.photo_name}` : 'JPG, PNG, or WEBP up to 5 MB'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload size={14} />
                <span>{profile.photo_url ? 'Replace Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  aria-label="Upload profile photo"
                  disabled={isUploading}
                  onChange={(e) => handleSingleUpload('photo', e)}
                />
              </label>
              {profile.photo_url && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading}
                  onClick={() => handleRemoveDocument('photo')}
                  icon={<Trash2 size={14} />}
                >
                  Remove Photo
                </Button>
              )}
            </div>
          </div>

          {/* Resume */}
          <div className="border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent-purple-tint text-accent-purple flex items-center justify-center shrink-0">
                <FileText size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Resume / CV</h3>
                <p className="text-xs text-slate-500">
                  {profile.resume_name ? `Current: ${profile.resume_name}` : 'PDF, DOC, or DOCX up to 5 MB'}
                </p>
                {profile.resume_url && (
                  <a
                    href={profile.resume_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue mt-1 hover:underline"
                  >
                    <span>View Resume</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload size={14} />
                <span>{profile.resume_url ? 'Replace Resume' : 'Upload Resume'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  aria-label="Upload resume"
                  disabled={isUploading}
                  onChange={(e) => handleSingleUpload('resume', e)}
                />
              </label>
              {profile.resume_url && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading}
                  onClick={() => handleRemoveDocument('resume')}
                  icon={<Trash2 size={14} />}
                >
                  Remove Resume
                </Button>
              )}
            </div>
          </div>

          {/* Qualification Certificates */}
          <div className="border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Award size={18} className="text-accent-teal" />
                  <span>Qualification Certificates</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  PDF, JPG, PNG, or DOCX up to 5 MB per certificate.
                </p>
              </div>
              <Badge variant="teal">{profile.certificates.length} Uploaded</Badge>
            </div>

            <form onSubmit={handleAddCertificate} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end bg-slate-50 p-4 rounded-xl">
              <div className="[&_.form-group]:mb-0">
                <Input
                  id="cert-title-input"
                  label="Certificate Title"
                  placeholder="e.g. RCI Registration"
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cert-file-input" className="text-sm font-semibold text-slate-700">
                  Certificate File
                </label>
                <input
                  id="cert-file-input"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.docx"
                  onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                  className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-white file:text-slate-700 hover:file:bg-slate-100"
                />
              </div>
              <Button type="submit" variant="teal" size="sm" disabled={isUploading}>
                Upload Certificate
              </Button>
            </form>

            {profile.certificates.length > 0 && (
              <div className="flex flex-col gap-2">
                {profile.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-white"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-sm text-slate-900">{cert.title}</span>
                      <span className="text-xs text-slate-500">{cert.file_name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {cert.file_url && (
                        <a
                          href={cert.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-brand-blue hover:underline inline-flex items-center gap-1"
                        >
                          <span>View</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                      <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer">
                        <span>Replace</span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png,.docx"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => handleReplaceCertificate(cert.id, cert.title, e)}
                        />
                      </label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUploading}
                        onClick={() => handleRemoveDocument('certificate', cert.id)}
                        icon={<Trash2 size={13} />}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
export default TherapistProfileEditor;
