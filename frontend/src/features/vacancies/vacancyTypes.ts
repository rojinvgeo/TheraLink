export interface Vacancy {
  id: string;
  title: string;
  slug: string;
  location?: string;
  employmentType?: 'full_time' | 'part_time' | 'contract' | 'temporary' | 'other';
  specialisation?: string;
  isFeatured?: boolean;
  summary: string;
  description?: string;
  postedAt?: string;
  createdAt?: string;
  status?: 'draft' | 'active' | 'closed' | 'archived';
}

export interface VacancyQueryParams {
  search?: string;
  location?: string;
  employmentType?: string;
  specialisation?: string;
  featured?: boolean;
  sort?: 'latest' | 'default';
}
