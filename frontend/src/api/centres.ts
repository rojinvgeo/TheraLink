import { apiRequest } from './client';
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
  updates: { verification_status: CentreVerificationStatus; verification_notes?: string }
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
