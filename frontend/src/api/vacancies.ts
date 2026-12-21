import { apiRequest } from './client';
import type { Vacancy, VacancyQueryParams } from '../features/vacancies/vacancyTypes';

// Helper to convert snake_case backend vacancy to camelCase frontend vacancy
export function mapBackendVacancy(v: any): Vacancy {
  return {
    id: v.id,
    centreName: v.centre_name || undefined,
    title: v.title,
    slug: v.slug,
    location: v.location || undefined,
    employmentType: v.employment_type || undefined,
    specialisation: v.specialisation || undefined,
    salaryRange: v.salary_range || undefined,
    experienceRequired: v.experience_required || undefined,
    isFeatured: Boolean(v.is_featured),
    summary: v.summary,
    description: v.description || undefined,
    requirements: v.requirements || undefined,
    postedAt: v.posted_at || undefined,
    createdAt: v.created_at || undefined,
    status: v.status || undefined,
    approvalStatus: v.approval_status || undefined,
    approvalNotes: v.approval_notes || undefined,
  };
}

// Helper to convert camelCase frontend vacancy to snake_case backend vacancy
function mapFrontendToBackend(v: any): any {
  const mapped: any = {};
  if (v.title !== undefined) mapped.title = v.title;
  if (v.slug !== undefined) mapped.slug = v.slug;
  if (v.location !== undefined) mapped.location = v.location || null;
  if (v.specialisation !== undefined) mapped.specialisation = v.specialisation || null;
  if (v.salaryRange !== undefined) mapped.salary_range = v.salaryRange || null;
  if (v.experienceRequired !== undefined) mapped.experience_required = v.experienceRequired || null;
  if (v.isFeatured !== undefined) mapped.is_featured = Boolean(v.isFeatured);
  if (v.summary !== undefined) mapped.summary = v.summary;
  if (v.description !== undefined) mapped.description = v.description || null;
  if (v.requirements !== undefined) mapped.requirements = v.requirements || null;
  if (v.status !== undefined) mapped.status = v.status;
  if (v.employmentType !== undefined) mapped.employment_type = v.employmentType || null;
  if (v.postedAt !== undefined) mapped.posted_at = v.postedAt || null;
  return mapped;
}

export async function getVacancies(
  publicOnly = true,
  filters?: VacancyQueryParams
): Promise<Vacancy[]> {
  let endpoint = publicOnly ? '/vacancies/' : '/admin/vacancies/';
  if (publicOnly && filters) {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.location?.trim()) params.set('location', filters.location.trim());
    if (filters.employmentType?.trim()) params.set('employment_type', filters.employmentType.trim());
    if (filters.specialisation?.trim()) params.set('specialisation', filters.specialisation.trim());
    if (filters.featured !== undefined) params.set('featured', String(filters.featured));
    if (filters.sort && filters.sort !== 'default') params.set('sort', filters.sort);
    const qs = params.toString();
    if (qs) endpoint += `?${qs}`;
  }
  const data = await apiRequest<any[]>(endpoint);
  return data.map(mapBackendVacancy);
}

export async function createVacancy(input: Omit<Vacancy, 'id' | 'postedAt'>): Promise<Vacancy[]> {
  const backendInput = mapFrontendToBackend(input);
  await apiRequest<any>('/admin/vacancies/', {
    method: 'POST',
    body: JSON.stringify(backendInput),
  });
  return getVacancies(false);
}

export async function updateVacancy(id: string, updates: Partial<Vacancy>): Promise<Vacancy[]> {
  const backendInput = mapFrontendToBackend(updates);
  await apiRequest<any>(`/admin/vacancies/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(backendInput),
  });
  return getVacancies(false);
}

export async function reviewAdminVacancy(
  id: string,
  action: 'approve' | 'request_edits' | 'reject',
  notes = ''
): Promise<Vacancy[]> {
  await apiRequest<any>(`/admin/vacancies/${id}/review/`, {
    method: 'POST',
    body: JSON.stringify({ action, notes }),
  });
  return getVacancies(false);
}
