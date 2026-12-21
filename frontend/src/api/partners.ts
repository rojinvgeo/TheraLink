import { apiRequest } from './client';

export interface PartnerRegisterInput {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  confirm_password: string;
  company_name: string;
  website?: string;
  country: string;
}

export interface PartnerRegisterResponse {
  success: boolean;
  message: string;
  token?: string;
  user: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  };
  razorpay_order_id?: string | null;
  razorpay_key_id?: string;
  amount_paise?: number;
  currency?: string;
}

export async function registerPartner(input: PartnerRegisterInput): Promise<PartnerRegisterResponse> {
  return apiRequest<PartnerRegisterResponse>('/partner/register/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export type PartnerVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface PartnerDetail {
  id: number;
  partner_profile_id?: number;
  name: string;
  email: string;
  date_joined: string;
  phone_number: string;
  company_name: string;
  website?: string;
  country: string;
  referral_code?: string;
  verification_status?: PartnerVerificationStatus;
  verification_notes?: string;
  is_verified?: boolean;
  verified_at?: string | null;
}

export async function getAdminPartners(): Promise<PartnerDetail[]> {
  return apiRequest<PartnerDetail[]>('/admin/partners/', {
    method: 'GET',
  });
}

export async function updateAdminPartnerVerification(
  id: number,
  updates: { verification_status: PartnerVerificationStatus; verification_notes?: string }
): Promise<{
  id: number;
  verification_status: PartnerVerificationStatus;
  verification_notes: string;
  is_verified: boolean;
  verified_at: string | null;
}> {
  return apiRequest(`/admin/partners/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export interface PaymentVerifyInput {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface PaymentVerifyResponse {
  success: boolean;
  message: string;
}

export interface PaymentRetryInput {
  email: string;
}

export interface PaymentRetryResponse {
  success: boolean;
  message: string;
  already_active: boolean;
  token?: string;
  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    company_name: string;
  };
  razorpay_order_id?: string;
  razorpay_key_id?: string;
  amount_paise?: number;
  currency?: string;
}

export async function verifyPartnerPayment(input: PaymentVerifyInput): Promise<PaymentVerifyResponse> {
  return apiRequest<PaymentVerifyResponse>('/partner/payment/verify/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function retryPartnerPayment(input: PaymentRetryInput): Promise<PaymentRetryResponse> {
  return apiRequest<PaymentRetryResponse>('/partner/payment/retry/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}


export interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  job_role: string;
  location: string;
  experience_years: number;
  skills: string;
  bio: string;
  status: string;
  created_at: string;
}

export interface CandidateRequest {
  id: number;
  candidate: number;
  candidate_details: Candidate;
  status: 'pending' | 'approved' | 'rejected';
  request_notes?: string;
  created_at: string;
}

export interface PartnerProfileData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  company_name: string;
  website: string;
  country: string;
}

export interface PartnerDashboardOverview {
  partner: {
    company_name: string;
    name: string;
    email: string;
    referral_code?: string;
    referral_path?: string;
  };
  subscription: {
    plan_name: string;
    amount: string;
    is_active: boolean;
    start_date: string | null;
    expiry_date: string | null;
    days_remaining: number;
  };
  metrics: {
    total_requests: number;
    pending_requests: number;
    approved_requests: number;
  };
}

export async function checkPartnerAuth(): Promise<{ success: boolean; has_active_subscription: boolean; user?: any }> {
  return apiRequest<{ success: boolean; has_active_subscription: boolean; user?: any }>('/partner/check-auth/', {
    method: 'GET',
  });
}

export async function getPartnerDashboardOverview(): Promise<PartnerDashboardOverview> {
  return apiRequest<PartnerDashboardOverview>('/partner/dashboard/', {
    method: 'GET',
  });
}

export async function getCandidates(filters?: {
  job_role?: string;
  location?: string;
  experience_years?: number | string;
  skills?: string;
}): Promise<Candidate[]> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });
  }
  const queryStr = params.toString() ? `?${params.toString()}` : '';
  return apiRequest<Candidate[]>(`/partner/candidates/${queryStr}`, {
    method: 'GET',
  });
}

export async function getCandidateDetail(id: number): Promise<Candidate> {
  return apiRequest<Candidate>(`/partner/candidates/${id}/`, {
    method: 'GET',
  });
}

export async function getCandidateRequests(): Promise<CandidateRequest[]> {
  return apiRequest<CandidateRequest[]>('/partner/requests/', {
    method: 'GET',
  });
}

export async function createCandidateRequest(candidateId: number, notes?: string): Promise<CandidateRequest> {
  return apiRequest<CandidateRequest>('/partner/requests/', {
    method: 'POST',
    body: JSON.stringify({ candidate: candidateId, request_notes: notes }),
  });
}

export async function getPartnerProfile(): Promise<PartnerProfileData> {
  return apiRequest<PartnerProfileData>('/partner/profile/', {
    method: 'GET',
  });
}

export async function updatePartnerProfile(data: PartnerProfileData): Promise<PartnerProfileData> {
  return apiRequest<PartnerProfileData>('/partner/profile/', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export interface PartnerShareVacancy {
  id: string;
  title: string;
  slug: string;
  location: string;
  employment_type: string;
  salary_range: string;
  summary: string;
  share_path: string;
}

export interface TherapistReferralItem {
  id: string;
  vacancy: string | null;
  vacancy_title: string;
  candidate_name: string;
  candidate_email: string;
  candidate_phone: string;
  specialisation: string;
  experience_years: number;
  resume_url: string | null;
  notes: string;
  consent_confirmed: boolean;
  consent_proof: string;
  consent_timestamp: string | null;
  status: 'referred' | 'application_received' | 'shortlisted' | 'interviewing' | 'selected' | 'placed' | 'closed';
  status_label: string;
  created_at: string;
  updated_at: string;
}

export async function getPartnerVacancies(): Promise<PartnerShareVacancy[]> {
  return apiRequest<PartnerShareVacancy[]>('/partner/vacancies/', {
    method: 'GET',
  });
}

export async function getPartnerReferrals(filters?: { status?: string; search?: string }): Promise<TherapistReferralItem[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.search) params.set('search', filters.search);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return apiRequest<TherapistReferralItem[]>(`/partner/referrals/${qs}`, {
    method: 'GET',
  });
}

export async function createPartnerReferral(formData: FormData): Promise<TherapistReferralItem> {
  return apiRequest<TherapistReferralItem>('/partner/referrals/', {
    method: 'POST',
    body: formData,
  });
}

export interface PartnerEarningsSummary {
  total_earned: string;
  pending_verification: string;
  eligible_balance: string;
  paid_out: string;
  reserved_in_payouts: string;
  min_payout_threshold: string;
}

export interface ReferralCommissionItem {
  id: string;
  referral: string;
  candidate_name: string;
  vacancy_title: string;
  amount: string;
  status: 'pending' | 'eligible' | 'paid';
  status_label: string;
  notes: string;
  created_at: string;
}

export interface PayoutRequestItem {
  id: string;
  amount: string;
  payout_method: 'upi' | 'bank_transfer';
  method_label: string;
  payout_details: string;
  status: 'requested' | 'approved' | 'paid' | 'rejected';
  status_label: string;
  reference_number: string;
  created_at: string;
}

export interface PartnerEarningsResponse {
  summary: PartnerEarningsSummary;
  commissions: ReferralCommissionItem[];
  payouts: PayoutRequestItem[];
}

export async function getPartnerEarnings(): Promise<PartnerEarningsResponse> {
  return apiRequest<PartnerEarningsResponse>('/partner/earnings/', {
    method: 'GET',
  });
}

export async function createPartnerPayoutRequest(input: {
  amount: number;
  payout_method: 'upi' | 'bank_transfer';
  payout_details: string;
}): Promise<PayoutRequestItem> {
  return apiRequest<PayoutRequestItem>('/partner/payouts/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export interface LeaderboardEntry {
  rank: number;
  display_name: string;
  placements_count: number;
  tier: string;
  is_current_partner: boolean;
}

export interface PartnerLeaderboardResponse {
  current_partner: {
    rank: number;
    placements_count: number;
    tier: string;
    referral_code: string;
  };
  leaderboard: LeaderboardEntry[];
}

export interface PartnerSupportTicketItem {
  id: string;
  subject: string;
  category: 'referrals' | 'payouts' | 'account' | 'other';
  category_label: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  status_label: string;
  admin_reply: string;
  created_at: string;
}

export async function getPartnerLeaderboard(): Promise<PartnerLeaderboardResponse> {
  return apiRequest<PartnerLeaderboardResponse>('/partner/leaderboard/', {
    method: 'GET',
  });
}

export async function downloadPartnerCertificate(): Promise<Blob> {
  const token = localStorage.getItem('theralink_partner_token');
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
  const res = await fetch(`${baseUrl}/partner/certificate/`, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error('Failed to download partner certificate.');
  }
  return res.blob();
}

export async function getPartnerSupportTickets(): Promise<PartnerSupportTicketItem[]> {
  return apiRequest<PartnerSupportTicketItem[]>('/partner/support/', {
    method: 'GET',
  });
}

export async function createPartnerSupportTicket(input: {
  subject: string;
  category: 'referrals' | 'payouts' | 'account' | 'other';
  message: string;
}): Promise<PartnerSupportTicketItem> {
  return apiRequest<PartnerSupportTicketItem>('/partner/support/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}






