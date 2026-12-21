import { apiRequest } from './client';

export interface AdminMe {
  id: number;
  username: string;
  email: string;
  name: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface InternalRecruiterItem {
  id: string;
  user_id: number;
  full_name: string;
  email: string;
  phone_number: string;
  department: string;
  is_active: boolean;
  invited_by_email: string;
  created_at: string;
  updated_at: string;
}

export interface CreateInternalRecruiterInput {
  name: string;
  email: string;
  phone_number?: string;
  department?: string;
  password?: string;
}

export interface AdminActivityLogItem {
  id: string;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string;
  target_label: string;
  details: string;
  created_at: string;
}

export async function getAdminMe(): Promise<AdminMe> {
  return apiRequest<AdminMe>('/admin/me/', { method: 'GET' });
}

export async function getAdminRecruiters(): Promise<InternalRecruiterItem[]> {
  return apiRequest<InternalRecruiterItem[]>('/admin/recruiters/', { method: 'GET' });
}

export async function createAdminRecruiter(
  input: CreateInternalRecruiterInput
): Promise<InternalRecruiterItem> {
  return apiRequest<InternalRecruiterItem>('/admin/recruiters/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminRecruiter(
  id: string,
  updates: Partial<{ name: string; phone_number: string; department: string; is_active: boolean }>
): Promise<InternalRecruiterItem> {
  return apiRequest<InternalRecruiterItem>(`/admin/recruiters/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function getAdminActivityLogs(): Promise<AdminActivityLogItem[]> {
  return apiRequest<AdminActivityLogItem[]>('/admin/activity-logs/', { method: 'GET' });
}

export type CandidateStatus = 'available' | 'placed' | 'unavailable';

export interface CandidateAdminItem {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  job_role: string;
  location: string;
  experience_years: number;
  skills: string;
  bio: string | null;
  status: CandidateStatus;
  created_at: string;
  updated_at: string;
}

export interface CandidateCreateInput {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  job_role: string;
  location: string;
  experience_years: number;
  skills: string;
  bio?: string;
  status?: CandidateStatus;
}

export interface CandidateRequestAdminItem {
  id: number;
  partner: number;
  partner_company: string;
  partner_email: string;
  candidate: number;
  candidate_details: CandidateAdminItem;
  status: 'pending' | 'approved' | 'rejected';
  request_notes: string | null;
  created_at: string;
  updated_at: string;
}

export async function getAdminCandidates(q = '', statusFilter = ''): Promise<CandidateAdminItem[]> {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (statusFilter.trim()) params.set('status', statusFilter.trim());
  const qs = params.toString();
  return apiRequest<CandidateAdminItem[]>(`/admin/candidates/${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function createAdminCandidate(input: CandidateCreateInput): Promise<CandidateAdminItem> {
  return apiRequest<CandidateAdminItem>('/admin/candidates/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminCandidate(
  id: number,
  updates: Partial<CandidateCreateInput>
): Promise<CandidateAdminItem> {
  return apiRequest<CandidateAdminItem>(`/admin/candidates/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function getAdminCandidateRequests(): Promise<CandidateRequestAdminItem[]> {
  return apiRequest<CandidateRequestAdminItem[]>('/admin/candidate-requests/', { method: 'GET' });
}

export async function updateAdminCandidateRequest(
  id: number,
  updates: { status: 'pending' | 'approved' | 'rejected'; request_notes?: string }
): Promise<CandidateRequestAdminItem> {
  return apiRequest<CandidateRequestAdminItem>(`/admin/candidate-requests/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}
