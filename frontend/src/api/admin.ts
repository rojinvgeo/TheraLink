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
