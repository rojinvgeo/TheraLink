import { apiRequest } from './client';
import { mapBackendVacancy } from './vacancies';
import type { Vacancy } from '../features/vacancies/vacancyTypes';

export type TherapistVerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface TherapistUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  name: string;
  phone_number: string;
  is_verified: boolean;
  verification_status?: TherapistVerificationStatus;
  verified_at?: string | null;
}

export interface TherapistRegisterInput {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  confirm_password: string;
  otp_channel?: 'email' | 'phone';
  referral_code?: string;
}

export interface TherapistRegisterResponse {
  success: boolean;
  message: string;
  otp_channel: 'email' | 'phone';
  user: TherapistUser;
  debug_otp?: string;
}

export interface TherapistAuthResponse {
  success: boolean;
  message?: string;
  token: string;
  user: TherapistUser;
}

export interface TherapistCheckAuthResponse {
  success: boolean;
  is_verified: boolean;
  user: TherapistUser;
}

export interface TherapistDashboardResponse {
  therapist: TherapistUser;
  profile?: TherapistProfileData;
}

export interface TherapistCertificateItem {
  id: string;
  title: string;
  file_url: string | null;
  file_name: string | null;
  uploaded_at: string;
}

export interface TherapistProfileData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  location: string | null;
  bio: string | null;
  qualifications: string | null;
  specialisations: string | null;
  experience_years: number;
  experience_details: string | null;
  license_number: string | null;
  current_employment: string | null;
  expected_salary: string | null;
  preferred_location: string | null;
  preferred_job_type: '' | 'full_time' | 'part_time' | 'contract' | 'temporary' | 'other' | null;
  notice_period: string | null;
  photo_url: string | null;
  photo_name: string | null;
  resume_url: string | null;
  resume_name: string | null;
  certificates: TherapistCertificateItem[];
  completion_percentage: number;
  missing_fields: string[];
  verification_status: TherapistVerificationStatus;
  verification_notes?: string | null;
  is_verified: boolean;
  verified_at: string | null;
}

export type TherapistProfileUpdateInput = Partial<
  Pick<
    TherapistProfileData,
    | 'first_name'
    | 'last_name'
    | 'phone_number'
    | 'location'
    | 'bio'
    | 'qualifications'
    | 'specialisations'
    | 'experience_years'
    | 'experience_details'
    | 'license_number'
    | 'current_employment'
    | 'expected_salary'
    | 'preferred_location'
    | 'preferred_job_type'
    | 'notice_period'
  >
>;

export async function getTherapistProfile(): Promise<TherapistProfileData> {
  return apiRequest<TherapistProfileData>('/therapist/profile/', {
    method: 'GET',
  });
}

export async function updateTherapistProfile(
  updates: TherapistProfileUpdateInput
): Promise<TherapistProfileData> {
  return apiRequest<TherapistProfileData>('/therapist/profile/', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function uploadTherapistDocument(
  docType: 'photo' | 'resume' | 'certificate',
  file: File,
  options?: { title?: string; certificateId?: string }
): Promise<TherapistProfileData> {
  const formData = new FormData();
  formData.append('doc_type', docType);
  formData.append('file', file);
  if (options?.title) formData.append('title', options.title);
  if (options?.certificateId) formData.append('certificate_id', options.certificateId);

  return apiRequest<TherapistProfileData>('/therapist/documents/', {
    method: 'POST',
    body: formData,
  });
}

export async function deleteTherapistDocument(
  docType: 'photo' | 'resume' | 'certificate',
  id?: string
): Promise<TherapistProfileData> {
  const params = new URLSearchParams({ doc_type: docType });
  if (id) params.set('id', id);
  return apiRequest<TherapistProfileData>(`/therapist/documents/?${params.toString()}`, {
    method: 'DELETE',
  });
}

export interface TherapistAdminCertificate {
  id: string;
  title: string;
  file_url: string | null;
  uploaded_at: string | null;
}

export interface TherapistAdminItem {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  location?: string | null;
  qualifications: string | null;
  specialisations: string | null;
  experience_years?: number;
  license_number: string | null;
  completion_percentage: number;
  certificates_count: number;
  resume_url?: string | null;
  photo_url?: string | null;
  certificates?: TherapistAdminCertificate[];
  verification_status: TherapistVerificationStatus;
  verification_notes: string | null;
  is_verified: boolean;
  verified_at?: string | null;
  created_at: string;
}

export async function getAdminTherapists(): Promise<TherapistAdminItem[]> {
  return apiRequest<TherapistAdminItem[]>('/admin/therapists/', { method: 'GET' });
}

export async function updateAdminTherapistVerification(
  id: number,
  updates: { verification_status: TherapistVerificationStatus; verification_notes?: string }
): Promise<TherapistAdminItem> {
  return apiRequest<TherapistAdminItem>(`/admin/therapists/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function registerTherapist(
  input: TherapistRegisterInput
): Promise<TherapistRegisterResponse> {
  return apiRequest<TherapistRegisterResponse>('/therapist/register/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function verifyTherapistOtp(input: {
  email: string;
  otp: string;
}): Promise<TherapistAuthResponse> {
  return apiRequest<TherapistAuthResponse>('/therapist/verify-otp/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function resendTherapistOtp(input: {
  email: string;
  channel?: 'email' | 'phone';
}): Promise<{ success: boolean; message: string; already_verified?: boolean; debug_otp?: string }> {
  return apiRequest('/therapist/resend-otp/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginTherapist(input: {
  email: string;
  password: string;
}): Promise<TherapistAuthResponse> {
  return apiRequest<TherapistAuthResponse>('/therapist/login/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function logoutTherapist(): Promise<void> {
  try {
    await apiRequest('/therapist/logout/', { method: 'POST' });
  } finally {
    localStorage.removeItem('theralink_therapist_token');
    localStorage.removeItem('theralink_therapist_email');
  }
}

export async function checkTherapistAuth(): Promise<TherapistCheckAuthResponse> {
  return apiRequest<TherapistCheckAuthResponse>('/therapist/check-auth/', {
    method: 'GET',
  });
}

export async function getTherapistDashboard(): Promise<TherapistDashboardResponse> {
  return apiRequest<TherapistDashboardResponse>('/therapist/dashboard/', {
    method: 'GET',
  });
}

export interface SavedJobItem {
  id: string;
  vacancy: string;
  vacancy_detail: Vacancy;
  created_at: string;
}

export interface ToggleSavedJobResponse {
  saved: boolean;
  vacancy_id: string;
  saved_job?: SavedJobItem;
}

export type JobApplicationStatus =
  | 'submitted'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'selected'
  | 'offer_issued'
  | 'joined'
  | 'not_selected';

export type InterviewMode = 'in_person' | 'video' | 'phone';

export interface JobApplicationItem {
  id: string;
  vacancy: string;
  vacancy_detail: Vacancy;
  cover_note: string | null;
  resume_snapshot: string | null;
  resume_url: string | null;
  resume_name: string | null;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  status: JobApplicationStatus;
  status_label: string;
  interview_scheduled_at: string | null;
  interview_mode: InterviewMode | '';
  interview_mode_label: string | null;
  interview_location: string;
  interview_instructions: string;
  offer_status: 'not_issued' | 'issued' | 'accepted' | 'declined';
  offer_status_label: string;
  joining_status: 'not_confirmed' | 'confirmed' | 'joined' | 'did_not_join';
  joining_status_label: string;
  joining_date: string | null;
  created_at: string;
  updated_at: string;
}

export async function getTherapistSavedJobs(): Promise<SavedJobItem[]> {
  const data = await apiRequest<any[]>('/therapist/saved-jobs/', { method: 'GET' });
  return data.map((item) => ({
    ...item,
    vacancy_detail: mapBackendVacancy(item.vacancy_detail),
  }));
}

export async function toggleTherapistSavedJob(vacancyId: string): Promise<ToggleSavedJobResponse> {
  const res = await apiRequest<any>('/therapist/saved-jobs/toggle/', {
    method: 'POST',
    body: JSON.stringify({ vacancy_id: vacancyId }),
  });
  return {
    saved: Boolean(res.saved),
    vacancy_id: res.vacancy_id,
    saved_job: res.saved_job
      ? {
          ...res.saved_job,
          vacancy_detail: mapBackendVacancy(res.saved_job.vacancy_detail),
        }
      : undefined,
  };
}

export async function getTherapistApplications(): Promise<JobApplicationItem[]> {
  const data = await apiRequest<any[]>('/therapist/applications/', { method: 'GET' });
  return data.map((item) => ({
    ...item,
    vacancy_detail: mapBackendVacancy(item.vacancy_detail),
  }));
}

export async function applyToVacancy(
  vacancyId: string,
  coverNote?: string
): Promise<JobApplicationItem> {
  const res = await apiRequest<any>('/therapist/applications/', {
    method: 'POST',
    body: JSON.stringify({
      vacancy_id: vacancyId,
      cover_note: coverNote?.trim() || '',
    }),
  });
  return {
    ...res,
    vacancy_detail: mapBackendVacancy(res.vacancy_detail),
  };
}

export interface JobAlertPreferenceData {
  is_enabled: boolean;
  preferred_roles: string[];
  preferred_locations: string[];
  preferred_job_types: string[];
  email_alerts: boolean;
  whatsapp_alerts: boolean;
  matching_vacancies: Vacancy[];
  updated_at: string;
}

export interface JobAlertPreferenceUpdateInput {
  is_enabled?: boolean;
  preferred_roles?: string[];
  preferred_locations?: string[];
  preferred_job_types?: string[];
  email_alerts?: boolean;
  whatsapp_alerts?: boolean;
}

function mapJobAlertPreference(res: any): JobAlertPreferenceData {
  return {
    is_enabled: Boolean(res.is_enabled),
    preferred_roles: Array.isArray(res.preferred_roles) ? res.preferred_roles : [],
    preferred_locations: Array.isArray(res.preferred_locations) ? res.preferred_locations : [],
    preferred_job_types: Array.isArray(res.preferred_job_types) ? res.preferred_job_types : [],
    email_alerts: Boolean(res.email_alerts),
    whatsapp_alerts: Boolean(res.whatsapp_alerts),
    matching_vacancies: Array.isArray(res.matching_vacancies)
      ? res.matching_vacancies.map(mapBackendVacancy)
      : [],
    updated_at: res.updated_at || '',
  };
}

export async function getTherapistJobAlerts(): Promise<JobAlertPreferenceData> {
  const res = await apiRequest<any>('/therapist/job-alerts/', { method: 'GET' });
  return mapJobAlertPreference(res);
}

export async function updateTherapistJobAlerts(
  updates: JobAlertPreferenceUpdateInput
): Promise<JobAlertPreferenceData> {
  const res = await apiRequest<any>('/therapist/job-alerts/', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return mapJobAlertPreference(res);
}

export async function changeTherapistPassword(input: {
  current_password: string;
  new_password: string;
  confirm_password: string;
}): Promise<{ success: boolean; message: string }> {
  return apiRequest<{ success: boolean; message: string }>('/therapist/change-password/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

