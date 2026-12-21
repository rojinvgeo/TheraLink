export interface Vacancy {
  id: string;
  centreName?: string;
  title: string;
  slug: string;
  location?: string;
  employmentType?: 'full_time' | 'part_time' | 'contract' | 'temporary' | 'other';
  specialisation?: string;
  salaryRange?: string;
  experienceRequired?: string;
  isFeatured?: boolean;
  summary: string;
  description?: string;
  requirements?: string;
  postedAt?: string;
  createdAt?: string;
  status?: 'draft' | 'active' | 'closed' | 'archived';
  approvalStatus?: 'pending' | 'approved' | 'changes_requested' | 'rejected';
  approvalNotes?: string;
}

export interface VacancyQueryParams {
  search?: string;
  location?: string;
  employmentType?: string;
  specialisation?: string;
  featured?: boolean;
  sort?: 'latest' | 'default';
}
