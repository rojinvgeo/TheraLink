import { API_BASE_URL, apiRequest } from './client';
import { mapBackendVacancy } from './vacancies';
import type { Vacancy } from '../features/vacancies/vacancyTypes';

export type CentreVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface CentreUserSummary {
  id: number;
  centre_id: number;
  email: string;
  centre_name: string;
  contact_person: string;
  phone_number: string;
  location: string;
  logo_url: string | null;
  verification_status: CentreVerificationStatus;
  is_verified: boolean;
}

export interface CentreProfileData {
  id: number;
  email: string;
  centre_name: string;
  contact_person: string;
  phone_number: string;
  location: string;
  address: string;
  website: string;
  description: string;
  specialties: string;
  logo_url: string | null;
  logo_name: string | null;
  verification_status: CentreVerificationStatus;
  verification_notes: string;
  is_verified: boolean;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CentreRegisterInput {
  centre_name: string;
  contact_person?: string;
  email: string;
  phone_number: string;
  location: string;
  password: string;
  confirm_password: string;
}

export interface CentreAuthResponse {
  success: boolean;
  token: string;
  centre: CentreUserSummary;
  profile: CentreProfileData;
}

export interface CentreCheckAuthResponse {
  success: boolean;
  is_verified: boolean;
  centre: CentreUserSummary;
}

export interface CentreProfileUpdateInput {
  centre_name?: string;
  contact_person?: string;
  phone_number?: string;
  location?: string;
  address?: string;
  website?: string;
  description?: string;
  specialties?: string;
  logo?: File | null;
}

export interface CentreAdminItem {
  id: number;
  centre_name: string;
  contact_person: string;
  email: string;
  phone_number: string;
  location: string;
  specialties: string;
  logo_url: string | null;
  verification_status: CentreVerificationStatus;
  verification_notes: string;
  is_verified: boolean;
  verified_at: string | null;
  created_at: string;
}

export async function registerCentre(input: CentreRegisterInput): Promise<CentreAuthResponse> {
  return apiRequest<CentreAuthResponse>('/centre/register/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginCentre(input: {
  email: string;
  password: string;
}): Promise<CentreAuthResponse> {
  return apiRequest<CentreAuthResponse>('/centre/login/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function logoutCentre(): Promise<void> {
  try {
    await apiRequest('/centre/logout/', { method: 'POST' });
  } finally {
    localStorage.removeItem('theralink_centre_token');
    localStorage.removeItem('theralink_centre_email');
  }
}

export async function checkCentreAuth(): Promise<CentreCheckAuthResponse> {
  return apiRequest<CentreCheckAuthResponse>('/centre/check-auth/', { method: 'GET' });
}

export async function getCentreProfile(): Promise<CentreProfileData> {
  return apiRequest<CentreProfileData>('/centre/profile/', { method: 'GET' });
}

export async function updateCentreProfile(
  updates: CentreProfileUpdateInput
): Promise<CentreProfileData> {
  if (updates.logo instanceof File) {
    const formData = new FormData();
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    return apiRequest<CentreProfileData>('/centre/profile/', {
      method: 'PATCH',
      body: formData,
    });
  }

  const { logo: _logo, ...jsonFields } = updates;
  return apiRequest<CentreProfileData>('/centre/profile/', {
    method: 'PATCH',
    body: JSON.stringify(jsonFields),
  });
}

export async function getAdminCentres(): Promise<CentreAdminItem[]> {
  return apiRequest<CentreAdminItem[]>('/admin/centres/', { method: 'GET' });
}

export async function updateAdminCentreVerification(
  id: number,
  updates: Partial<{
    verification_status: CentreVerificationStatus;
    verification_notes: string;
    centre_name: string;
    contact_person: string;
    phone_number: string;
    location: string;
    specialties: string;
  }>
): Promise<CentreAdminItem> {
  return apiRequest<CentreAdminItem>(`/admin/centres/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export interface CentreVacancyInput {
  title: string;
  slug?: string;
  status: 'draft' | 'active' | 'closed' | 'archived';
  location?: string;
  employment_type?: 'full_time' | 'part_time' | 'contract' | 'temporary' | 'other';
  specialisation?: string;
  salary_range?: string;
  experience_required?: string;
  summary: string;
  requirements?: string;
  description?: string;
}

export async function getCentreVacancies(): Promise<Vacancy[]> {
  const data = await apiRequest<unknown[]>('/centre/vacancies/', { method: 'GET' });
  return data.map(mapBackendVacancy);
}

export async function createCentreVacancy(input: CentreVacancyInput): Promise<Vacancy> {
  const data = await apiRequest<unknown>('/centre/vacancies/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return mapBackendVacancy(data);
}

export async function updateCentreVacancy(
  id: string,
  updates: Partial<CentreVacancyInput>
): Promise<Vacancy> {
  const data = await apiRequest<unknown>(`/centre/vacancies/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return mapBackendVacancy(data);
}

export async function deleteCentreVacancy(id: string): Promise<void> {
  await apiRequest<void>(`/centre/vacancies/${id}/`, {
    method: 'DELETE',
  });
}

export interface CentreTherapistItem {
  id: number;
  full_name: string;
  location: string | null;
  preferred_location: string | null;
  qualifications: string | null;
  specialisations: string | null;
  experience_years: number;
  experience_details: string | null;
  bio: string | null;
  preferred_job_type: string | null;
  notice_period: string | null;
  expected_salary: string | null;
  is_verified: boolean;
  is_shortlisted: boolean;
  has_resume: boolean;
  resume_authorised: boolean;
}

export interface CentreTherapistFilters {
  search?: string;
  specialisation?: string;
  location?: string;
  experience_years?: string;
  preferred_job_type?: string;
  shortlisted?: boolean;
}

export async function searchCentreTherapists(
  filters?: CentreTherapistFilters
): Promise<CentreTherapistItem[]> {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set('search', filters.search.trim());
  if (filters?.specialisation?.trim()) params.set('specialisation', filters.specialisation.trim());
  if (filters?.location?.trim()) params.set('location', filters.location.trim());
  if (filters?.experience_years?.trim()) params.set('experience_years', filters.experience_years.trim());
  if (filters?.preferred_job_type?.trim()) params.set('preferred_job_type', filters.preferred_job_type.trim());
  if (filters?.shortlisted) params.set('shortlisted', 'true');
  const qs = params.toString();
  return apiRequest<CentreTherapistItem[]>(`/centre/therapists/${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  });
}

export async function getCentreTherapistDetail(id: number): Promise<CentreTherapistItem> {
  return apiRequest<CentreTherapistItem>(`/centre/therapists/${id}/`, {
    method: 'GET',
  });
}

export async function toggleCentreShortlist(
  id: number
): Promise<{ shortlisted: boolean; therapist_id: number }> {
  return apiRequest<{ shortlisted: boolean; therapist_id: number }>(
    `/centre/therapists/${id}/shortlist/`,
    { method: 'POST' }
  );
}

export async function downloadCentreTherapistResume(
  id: number,
  fallbackName = 'therapist-resume.pdf'
): Promise<void> {
  const token = localStorage.getItem('theralink_centre_token');
  const response = await fetch(`${API_BASE_URL}/centre/therapists/${id}/resume/`, {
    method: 'GET',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });

  if (!response.ok) {
    let message = 'Unable to download resume.';
    try {
      const err = await response.json();
      if (err?.detail) message = err.detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fallbackName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export type InterviewMode = 'video' | 'in_person' | 'phone';
export type InterviewOutcome = 'pending' | 'recommended' | 'hold' | 'not_recommended';
export type OfferStatus = 'not_issued' | 'issued' | 'accepted' | 'declined';
export type JoiningStatus = 'not_confirmed' | 'confirmed' | 'joined' | 'did_not_join';

export interface CentreInterviewItem {
  id: number;
  application: string;
  vacancy: string;
  vacancy_title: string;
  therapist: number;
  therapist_name: string;
  scheduled_at: string;
  mode: InterviewMode;
  mode_label: string;
  location_or_link: string;
  instructions: string;
  feedback: string;
  rating: number | null;
  outcome: InterviewOutcome;
  outcome_label: string;
  feedback_submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CentreVacancyApplicationItem {
  id: string;
  vacancy: string;
  vacancy_title: string;
  therapist: number;
  therapist_name: string;
  therapist_specialisations: string | null;
  therapist_location: string | null;
  therapist_experience_years: number;
  therapist_qualifications: string | null;
  cover_note: string | null;
  status: string;
  status_label: string;
  interview_scheduled_at: string | null;
  interview_mode: InterviewMode | '';
  interview_mode_label: string | null;
  interview_location: string;
  interview_instructions: string;
  interviews: CentreInterviewItem[];
  offer_status: OfferStatus;
  offer_status_label: string;
  offer_role: string;
  offer_compensation: string;
  offer_notes: string;
  offer_issued_at: string | null;
  offer_responded_at: string | null;
  joining_status: JoiningStatus;
  joining_status_label: string;
  joining_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CentreRecruitmentStageCounts {
  submitted: number;
  shortlisted: number;
  interview_scheduled: number;
  selected: number;
  offer_issued: number;
  offer_accepted: number;
  offer_declined: number;
  joined: number;
  not_selected: number;
  total_applicants: number;
}

export interface CentreRecruitmentTrackingVacancy {
  id: string;
  title: string;
  location: string;
  employment_type: string;
  status: string;
  status_label: string;
  counts: CentreRecruitmentStageCounts;
}

export interface CentreRecruitmentTrackingResponse {
  totals: CentreRecruitmentStageCounts;
  vacancies: CentreRecruitmentTrackingVacancy[];
}

export interface CentreHiredCandidateSummary {
  application_id: string;
  therapist_name: string;
  offer_role: string;
  offer_compensation: string;
  joining_date: string | null;
  joining_status: JoiningStatus;
  joining_status_label: string;
}

export interface CentreRecruitmentHistoryItem {
  id: string;
  title: string;
  location: string;
  employment_type: string;
  status: string;
  status_label: string;
  posted_at: string | null;
  closes_at: string | null;
  updated_at: string;
  total_applicants: number;
  shortlisted_count: number;
  interviewed_count: number;
  offered_count: number;
  hired_count: number;
  hired_candidates: CentreHiredCandidateSummary[];
}

export async function getCentreVacancyApplications(
  vacancyId: string,
  tab?: 'all' | 'shortlisted'
): Promise<CentreVacancyApplicationItem[]> {
  const qs = tab === 'shortlisted' ? '?tab=shortlisted' : '';
  return apiRequest<CentreVacancyApplicationItem[]>(
    `/centre/vacancies/${vacancyId}/applications/${qs}`,
    { method: 'GET' }
  );
}

export async function shortlistCentreApplication(
  applicationId: string
): Promise<CentreVacancyApplicationItem> {
  return apiRequest<CentreVacancyApplicationItem>(
    `/centre/applications/${applicationId}/shortlist/`,
    { method: 'POST' }
  );
}

export async function shortlistTherapistForVacancy(
  vacancyId: string,
  therapistId: number
): Promise<CentreVacancyApplicationItem> {
  return apiRequest<CentreVacancyApplicationItem>(
    `/centre/vacancies/${vacancyId}/shortlist-therapist/`,
    {
      method: 'POST',
      body: JSON.stringify({ therapist_id: therapistId }),
    }
  );
}

export async function scheduleCentreInterview(
  applicationId: string,
  input: {
    scheduled_at: string;
    mode: InterviewMode;
    location_or_link?: string;
    instructions?: string;
  }
): Promise<{ interview: CentreInterviewItem; application: CentreVacancyApplicationItem }> {
  return apiRequest<{ interview: CentreInterviewItem; application: CentreVacancyApplicationItem }>(
    `/centre/applications/${applicationId}/interviews/`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

export async function submitCentreInterviewFeedback(
  interviewId: number,
  input: {
    feedback: string;
    rating?: number | null;
    outcome: Exclude<InterviewOutcome, 'pending'>;
  }
): Promise<CentreInterviewItem> {
  return apiRequest<CentreInterviewItem>(`/centre/interviews/${interviewId}/feedback/`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function selectCentreApplication(
  applicationId: string,
  input: {
    selected?: boolean;
    issue_offer?: boolean;
    offer_role?: string;
    offer_compensation?: string;
    joining_date?: string | null;
    offer_notes?: string;
  } = { selected: true }
): Promise<CentreVacancyApplicationItem> {
  return apiRequest<CentreVacancyApplicationItem>(
    `/centre/applications/${applicationId}/select/`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

export async function issueCentreOffer(
  applicationId: string,
  input: {
    offer_role?: string;
    offer_compensation: string;
    joining_date?: string | null;
    offer_notes?: string;
  }
): Promise<CentreVacancyApplicationItem> {
  return apiRequest<CentreVacancyApplicationItem>(
    `/centre/applications/${applicationId}/offer/`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

export async function updateCentreOfferStatus(
  applicationId: string,
  input: {
    offer_status?: 'accepted' | 'declined';
    joining_status?: 'confirmed' | 'joined' | 'did_not_join';
    joining_date?: string | null;
    offer_notes?: string;
  }
): Promise<CentreVacancyApplicationItem> {
  return apiRequest<CentreVacancyApplicationItem>(
    `/centre/applications/${applicationId}/offer/`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
}

export async function getCentreRecruitmentTracking(): Promise<CentreRecruitmentTrackingResponse> {
  return apiRequest<CentreRecruitmentTrackingResponse>('/centre/recruitment/tracking/', {
    method: 'GET',
  });
}

export async function getCentreRecruitmentHistory(): Promise<CentreRecruitmentHistoryItem[]> {
  return apiRequest<CentreRecruitmentHistoryItem[]>('/centre/recruitment/history/', {
    method: 'GET',
  });
}

export interface CentreSubscriptionPlan {
  plan_code: 'annual' | 'quarterly';
  plan_name: string;
  amount: string;
  gst_amount: string;
  total_amount: string;
  duration_days: number;
}

export interface CentreSubscriptionInfo {
  id: number;
  plan_name: string;
  amount: string;
  is_active: boolean;
  start_date: string | null;
  expiry_date: string | null;
  days_remaining: number | null;
  is_expired: boolean;
  renewal_reminder: boolean;
}

export interface CentrePaymentRecord {
  id: number;
  invoice_number: string;
  plan_name: string;
  order_id: string;
  payment_id: string | null;
  amount: string;
  gst_rate: string;
  gst_amount: string;
  total_amount: string;
  status: 'created' | 'captured' | 'failed' | 'refunded';
  status_label: string;
  paid_at: string | null;
  created_at: string;
}

export interface CentreBillingOverview {
  subscription: CentreSubscriptionInfo;
  available_plans: CentreSubscriptionPlan[];
  payments: CentrePaymentRecord[];
}

export interface CentreRenewOrderResponse {
  order_id: string;
  invoice_number: string;
  plan_code: 'annual' | 'quarterly';
  plan_name: string;
  amount: string;
  gst_amount: string;
  total_amount: string;
  amount_paise: number;
  currency: string;
  key_id: string;
  test_mode: boolean;
}

export type RecruitmentUrgency = 'standard' | 'urgent' | 'critical';

export interface CentreRecruitmentRequestItem {
  id: string;
  centre: number;
  centre_name: string;
  centre_email: string;
  role: string;
  urgency: RecruitmentUrgency;
  urgency_label: string;
  headcount: number;
  notes: string;
  status: string;
  status_label: string;
  is_paid: boolean;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export async function getCentreBillingOverview(): Promise<CentreBillingOverview> {
  return apiRequest<CentreBillingOverview>('/centre/billing/', { method: 'GET' });
}

export async function initiateCentreSubscriptionRenewal(
  planCode: 'annual' | 'quarterly'
): Promise<CentreRenewOrderResponse> {
  return apiRequest<CentreRenewOrderResponse>('/centre/billing/renew/', {
    method: 'POST',
    body: JSON.stringify({ plan_code: planCode }),
  });
}

export async function verifyCentrePayment(input: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature?: string;
  billing_address?: string;
  customer_gstin?: string;
}): Promise<{ subscription: CentreSubscriptionInfo; payment: CentrePaymentRecord }> {
  return apiRequest<{ subscription: CentreSubscriptionInfo; payment: CentrePaymentRecord }>(
    '/centre/billing/verify/',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

export async function downloadCentreInvoice(paymentId: number, invoiceNumber: string): Promise<void> {
  const token = window.localStorage.getItem('theralink_centre_token');
  const response = await fetch(`${API_BASE_URL}/centre/billing/invoices/${paymentId}/download/`, {
    method: 'GET',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  if (!response.ok) {
    throw new Error('Unable to download GST invoice.');
  }
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `invoice-${invoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export async function getCentreRecruitmentRequests(): Promise<CentreRecruitmentRequestItem[]> {
  return apiRequest<CentreRecruitmentRequestItem[]>('/centre/recruitment-requests/', {
    method: 'GET',
  });
}

export async function createCentreRecruitmentRequest(input: {
  role: string;
  urgency: RecruitmentUrgency;
  headcount: number;
  notes?: string;
}): Promise<CentreRecruitmentRequestItem> {
  return apiRequest<CentreRecruitmentRequestItem>('/centre/recruitment-requests/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export type PlatformPaymentType =
  | 'centre_subscription'
  | 'featured_job'
  | 'recruitment_service'
  | 'partner_subscription';

export interface PlatformCheckoutOrder {
  id: string;
  order_id: string;
  payment_type: PlatformPaymentType;
  description: string;
  amount: string;
  gst_amount: string;
  total_amount: string;
  amount_paise: number;
  currency: string;
  key_id: string;
  test_mode: boolean;
}

export interface PlatformPaymentRecord {
  id: string;
  payment_type: PlatformPaymentType;
  payment_type_label: string;
  description: string;
  order_id: string;
  payment_id: string | null;
  amount: string;
  gst_rate: string;
  gst_amount: string;
  total_amount: string;
  status: string;
  status_label: string;
  vacancy: string | null;
  vacancy_title: string;
  recruitment_request: string | null;
  recruitment_role: string;
  paid_at: string | null;
  created_at: string;
}

function getCentreAuthHeader(): Record<string, string> {
  const token = window.localStorage.getItem('theralink_centre_token');
  return token ? { Authorization: `Token ${token}` } : {};
}

export async function initiatePlatformCheckout(input: {
  payment_type: PlatformPaymentType;
  vacancy_id?: string;
  recruitment_request_id?: string;
  plan_code?: 'annual' | 'quarterly';
}): Promise<PlatformCheckoutOrder> {
  return apiRequest<PlatformCheckoutOrder>('/payments/checkout/', {
    method: 'POST',
    headers: getCentreAuthHeader(),
    body: JSON.stringify(input),
  });
}

export async function verifyPlatformPayment(input: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature?: string;
  billing_address?: string;
  customer_gstin?: string;
}): Promise<{ success: boolean; payment: PlatformPaymentRecord }> {
  return apiRequest<{ success: boolean; payment: PlatformPaymentRecord }>('/payments/verify/', {
    method: 'POST',
    headers: getCentreAuthHeader(),
    body: JSON.stringify(input),
  });
}
