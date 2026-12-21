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

export type CRMStage =
  | 'submitted'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'selected'
  | 'offer_issued'
  | 'joined'
  | 'not_selected';

export interface CRMVacancySummary {
  id: string;
  title: string;
  centre_name: string;
  location: string;
  status: string;
  approval_status: string;
  application_count: number;
  stage_counts: Record<string, number>;
}

export interface CRMApplicationItem {
  id: string;
  vacancy: string;
  vacancy_title: string;
  centre_name: string;
  therapist: number;
  therapist_name: string;
  therapist_email: string;
  therapist_phone: string;
  therapist_qualifications: string | null;
  status: CRMStage;
  cover_note: string | null;
  interview_scheduled_at: string | null;
  interview_mode: string;
  interview_location: string;
  interview_instructions: string;
  latest_interview: {
    id: number;
    scheduled_at: string | null;
    mode: string;
    location_or_link: string;
    outcome: string;
    feedback: string;
  } | null;
  offer_status: 'not_issued' | 'issued' | 'accepted' | 'declined';
  offer_role: string;
  offer_compensation: string;
  offer_notes: string;
  joining_status: 'not_confirmed' | 'confirmed' | 'joined' | 'did_not_join';
  joining_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CRMPipelineResponse {
  vacancies: CRMVacancySummary[];
  applications: CRMApplicationItem[];
}

export async function getAdminCRMPipeline(vacancyId = '', stage = ''): Promise<CRMPipelineResponse> {
  const params = new URLSearchParams();
  if (vacancyId) params.set('vacancy_id', vacancyId);
  if (stage) params.set('stage', stage);
  const qs = params.toString();
  return apiRequest<CRMPipelineResponse>(`/admin/crm/pipeline/${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function updateAdminCRMApplication(
  id: string,
  updates: Partial<{
    status: CRMStage;
    interview_scheduled_at: string;
    interview_mode: string;
    interview_location: string;
    interview_instructions: string;
    interview_feedback: string;
    interview_outcome: string;
    offer_status: string;
    offer_role: string;
    offer_compensation: string;
    offer_notes: string;
    joining_status: string;
    joining_date: string | null;
  }>
): Promise<CRMApplicationItem> {
  return apiRequest<CRMApplicationItem>(`/admin/crm/applications/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export type CRMTargetType = 'candidate' | 'therapist' | 'centre' | 'inquiry';
export type CommunicationChannel = 'call' | 'email' | 'whatsapp' | 'meeting';

export interface CommunicationLogItem {
  id: string;
  author: number | null;
  author_name: string;
  target_type: CRMTargetType;
  target_id: string;
  target_label: string;
  channel: CommunicationChannel;
  summary: string;
  created_at: string;
}

export interface FollowUpReminderItem {
  id: string;
  owner: number | null;
  owner_name: string;
  target_type: CRMTargetType;
  target_id: string;
  target_label: string;
  due_at: string;
  note: string;
  is_completed: boolean;
  completed_at: string | null;
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
}

export async function getAdminCommunications(
  targetType?: CRMTargetType,
  targetId?: string
): Promise<CommunicationLogItem[]> {
  const params = new URLSearchParams();
  if (targetType) params.set('target_type', targetType);
  if (targetId) params.set('target_id', targetId);
  const qs = params.toString();
  return apiRequest<CommunicationLogItem[]>(`/admin/crm/communications/${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function createAdminCommunication(input: {
  target_type: CRMTargetType;
  target_id: string;
  target_label?: string;
  channel: CommunicationChannel;
  summary: string;
}): Promise<CommunicationLogItem> {
  return apiRequest<CommunicationLogItem>('/admin/crm/communications/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getAdminReminders(
  filter: 'due' | 'overdue' | 'upcoming' | 'completed' | 'pending' | 'all' = 'pending',
  targetType?: CRMTargetType,
  targetId?: string
): Promise<FollowUpReminderItem[]> {
  const params = new URLSearchParams();
  if (filter !== 'all') params.set('filter', filter);
  if (targetType) params.set('target_type', targetType);
  if (targetId) params.set('target_id', targetId);
  const qs = params.toString();
  return apiRequest<FollowUpReminderItem[]>(`/admin/crm/reminders/${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function createAdminReminder(input: {
  target_type: CRMTargetType;
  target_id: string;
  target_label?: string;
  due_at: string;
  note: string;
}): Promise<FollowUpReminderItem> {
  return apiRequest<FollowUpReminderItem>('/admin/crm/reminders/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminReminder(
  id: string,
  updates: Partial<{ is_completed: boolean; due_at: string; note: string }>
): Promise<FollowUpReminderItem> {
  return apiRequest<FollowUpReminderItem>(`/admin/crm/reminders/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}
