import { apiRequest } from './client';

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  display_order: number;
  created_at: string;
}

export interface PartnerCentre {
  id: string;
  name: string;
  location: string;
  logo_url?: string | null;
  description?: string | null;
  display_order: number;
  created_at: string;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return apiRequest<Testimonial[]>('/testimonials/');
}

export async function getPartnerCentres(): Promise<PartnerCentre[]> {
  return apiRequest<PartnerCentre[]>('/partner-centres/');
}
