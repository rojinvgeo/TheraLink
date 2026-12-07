import { apiRequest } from './client';

export type FaqCategory = 'therapists' | 'centres' | 'partners';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  displayOrder: number;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  publishedAt?: string;
  createdAt?: string;
}

function mapFaq(raw: any): FaqItem {
  return {
    id: raw.id,
    category: raw.category,
    question: raw.question,
    answer: raw.answer,
    displayOrder: raw.display_order ?? 0,
  };
}

function mapArticle(raw: any): BlogArticle {
  return {
    id: raw.id,
    title: raw.title,
    slug: raw.slug,
    category: raw.category,
    summary: raw.summary,
    content: raw.content,
    publishedAt: raw.published_at || undefined,
    createdAt: raw.created_at || undefined,
  };
}

export async function getFaqs(category?: FaqCategory): Promise<FaqItem[]> {
  const endpoint = category ? `/faqs/?category=${encodeURIComponent(category)}` : '/faqs/';
  const data = await apiRequest<any[]>(endpoint);
  return data.map(mapFaq);
}

export async function getBlogArticles(category?: string): Promise<BlogArticle[]> {
  const endpoint = category
    ? `/blog/?category=${encodeURIComponent(category)}`
    : '/blog/';
  const data = await apiRequest<any[]>(endpoint);
  return data.map(mapArticle);
}

export async function getBlogArticle(slug: string): Promise<BlogArticle> {
  const data = await apiRequest<any>(`/blog/${encodeURIComponent(slug)}/`);
  return mapArticle(data);
}
