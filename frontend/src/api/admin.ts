import { API_BASE_URL, apiRequest } from './client';

export interface AdminPermissions {
  can_manage_cms: boolean;
  can_manage_support: boolean;
  can_manage_crm: boolean;
  can_manage_vacancies: boolean;
  can_verify_users: boolean;
  can_view_logs: boolean;
}

export interface AdminMe {
  id: number;
  username: string;
  email: string;
  name: string;
  is_staff: boolean;
  is_superuser: boolean;
  permissions?: AdminPermissions;
}

export interface InternalRecruiterItem {
  id: string;
  user_id: number;
  full_name: string;
  email: string;
  phone_number: string;
  department: string;
  is_active: boolean;
  can_manage_cms: boolean;
  can_manage_support: boolean;
  can_manage_crm: boolean;
  can_manage_vacancies: boolean;
  can_verify_users: boolean;
  can_view_logs: boolean;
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
  updates: Partial<
    { name: string; phone_number: string; department: string; is_active: boolean } & AdminPermissions
  >
): Promise<InternalRecruiterItem> {
  return apiRequest<InternalRecruiterItem>(`/admin/recruiters/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function getAdminActivityLogs(filters?: {
  target_type?: string;
  action?: string;
  q?: string;
}): Promise<AdminActivityLogItem[]> {
  const params = new URLSearchParams();
  if (filters?.target_type) params.set('target_type', filters.target_type);
  if (filters?.action) params.set('action', filters.action);
  if (filters?.q) params.set('q', filters.q);
  const qs = params.toString();
  return apiRequest<AdminActivityLogItem[]>(`/admin/activity-logs/${qs ? `?${qs}` : ''}`, { method: 'GET' });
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

// Story 12.5: CMS, Support, Permissions & Staff

export interface AdminBlogArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminFAQ {
  id: string;
  category: 'therapists' | 'centres' | 'partners';
  question: string;
  answer: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
}

export interface AdminTestimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  is_approved: boolean;
  display_order: number;
  created_at: string;
}

export interface AdminAnnouncement {
  id: string;
  title: string;
  message: string;
  badge: string;
  link_url: string;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export async function getAdminBlogs(): Promise<AdminBlogArticle[]> {
  return apiRequest<AdminBlogArticle[]>('/admin/cms/blogs/', { method: 'GET' });
}

export async function createAdminBlog(
  input: Omit<AdminBlogArticle, 'id' | 'slug' | 'published_at' | 'created_at' | 'updated_at'> & { slug?: string }
): Promise<AdminBlogArticle> {
  return apiRequest<AdminBlogArticle>('/admin/cms/blogs/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminBlog(
  id: string,
  updates: Partial<Omit<AdminBlogArticle, 'id' | 'created_at' | 'updated_at'>>
): Promise<AdminBlogArticle> {
  return apiRequest<AdminBlogArticle>(`/admin/cms/blogs/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteAdminBlog(id: string): Promise<void> {
  return apiRequest<void>(`/admin/cms/blogs/${id}/`, { method: 'DELETE' });
}

export async function getAdminFAQs(): Promise<AdminFAQ[]> {
  return apiRequest<AdminFAQ[]>('/admin/cms/faqs/', { method: 'GET' });
}

export async function createAdminFAQ(
  input: Omit<AdminFAQ, 'id' | 'created_at'>
): Promise<AdminFAQ> {
  return apiRequest<AdminFAQ>('/admin/cms/faqs/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminFAQ(
  id: string,
  updates: Partial<Omit<AdminFAQ, 'id' | 'created_at'>>
): Promise<AdminFAQ> {
  return apiRequest<AdminFAQ>(`/admin/cms/faqs/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteAdminFAQ(id: string): Promise<void> {
  return apiRequest<void>(`/admin/cms/faqs/${id}/`, { method: 'DELETE' });
}

export async function getAdminTestimonials(): Promise<AdminTestimonial[]> {
  return apiRequest<AdminTestimonial[]>('/admin/cms/testimonials/', { method: 'GET' });
}

export async function createAdminTestimonial(
  input: Omit<AdminTestimonial, 'id' | 'created_at'>
): Promise<AdminTestimonial> {
  return apiRequest<AdminTestimonial>('/admin/cms/testimonials/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminTestimonial(
  id: string,
  updates: Partial<Omit<AdminTestimonial, 'id' | 'created_at'>>
): Promise<AdminTestimonial> {
  return apiRequest<AdminTestimonial>(`/admin/cms/testimonials/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteAdminTestimonial(id: string): Promise<void> {
  return apiRequest<void>(`/admin/cms/testimonials/${id}/`, { method: 'DELETE' });
}

export async function getAdminAnnouncements(): Promise<AdminAnnouncement[]> {
  return apiRequest<AdminAnnouncement[]>('/admin/cms/announcements/', { method: 'GET' });
}

export async function createAdminAnnouncement(
  input: Omit<AdminAnnouncement, 'id' | 'created_at' | 'updated_at'>
): Promise<AdminAnnouncement> {
  return apiRequest<AdminAnnouncement>('/admin/cms/announcements/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminAnnouncement(
  id: string,
  updates: Partial<Omit<AdminAnnouncement, 'id' | 'created_at' | 'updated_at'>>
): Promise<AdminAnnouncement> {
  return apiRequest<AdminAnnouncement>(`/admin/cms/announcements/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteAdminAnnouncement(id: string): Promise<void> {
  return apiRequest<void>(`/admin/cms/announcements/${id}/`, { method: 'DELETE' });
}

export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved';

export interface AdminSupportTicket {
  id: string;
  user: number | null;
  requester_name: string;
  requester_email: string;
  requester_role: string;
  subject: string;
  category: string;
  category_label: string;
  message: string;
  status: SupportTicketStatus;
  status_label: string;
  assigned_to: number | null;
  assigned_to_email: string;
  assigned_to_name: string;
  admin_reply: string;
  created_at: string;
  updated_at: string;
}

export interface AdminPartnerSupportTicket {
  id: string;
  partner: number;
  partner_company: string;
  partner_email: string;
  subject: string;
  category: string;
  category_label: string;
  message: string;
  status: SupportTicketStatus;
  status_label: string;
  assigned_to: number | null;
  assigned_to_email: string;
  assigned_to_name: string;
  admin_reply: string;
  created_at: string;
  updated_at: string;
}

export interface AdminStaffMember {
  id: number;
  email: string;
  name: string;
  is_superuser: boolean;
}

export async function getAdminSupportTickets(statusFilter = ''): Promise<AdminSupportTicket[]> {
  const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
  return apiRequest<AdminSupportTicket[]>(`/admin/support-tickets/${qs}`, { method: 'GET' });
}

export async function updateAdminSupportTicket(
  id: string,
  updates: Partial<{ status: SupportTicketStatus; assigned_to: number | null; admin_reply: string }>
): Promise<AdminSupportTicket> {
  return apiRequest<AdminSupportTicket>(`/admin/support-tickets/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function getAdminPartnerSupportTickets(statusFilter = ''): Promise<AdminPartnerSupportTicket[]> {
  const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
  return apiRequest<AdminPartnerSupportTicket[]>(`/admin/partner-support-tickets/${qs}`, { method: 'GET' });
}

export async function updateAdminPartnerSupportTicket(
  id: string,
  updates: Partial<{ status: SupportTicketStatus; assigned_to: number | null; admin_reply: string }>
): Promise<AdminPartnerSupportTicket> {
  return apiRequest<AdminPartnerSupportTicket>(`/admin/partner-support-tickets/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function getAdminStaff(): Promise<AdminStaffMember[]> {
  return apiRequest<AdminStaffMember[]>('/admin/staff/', { method: 'GET' });
}

export type AdminReportType =
  | 'conversion_funnel'
  | 'time_to_hire'
  | 'referral_summary'
  | 'operations_overview';

export type AdminReportFormat = 'csv' | 'pdf';

export interface ConversionFunnelStage {
  stage: string;
  count: number;
  conversion_from_applied: number;
  step_conversion: number;
}

export interface TimeToHireVacancyRow {
  vacancy_title: string;
  centre_name: string;
  hires: number;
  avg_days_to_hire: number;
  min_days: number;
  max_days: number;
}

export interface ReferralStageRow {
  stage: string;
  code: string;
  count: number;
}

export interface ReferralPartnerRow {
  partner_name: string;
  referrals: number;
  placed: number;
  conversion_rate: number;
  commission_amount: number;
}

export interface OperationsMetricRow {
  metric: string;
  value: number;
}

export interface AdminReportData {
  report_type: AdminReportType;
  title: string;
  start_date: string | null;
  end_date: string | null;
  generated_at: string;
  summary: Record<string, number>;
  stages?: ConversionFunnelStage[];
  vacancy_breakdown?: TimeToHireVacancyRow[];
  stage_counts?: ReferralStageRow[];
  partner_breakdown?: ReferralPartnerRow[];
  metrics?: OperationsMetricRow[];
}

export async function getAdminReport(params: {
  report_type: AdminReportType;
  start_date?: string;
  end_date?: string;
}): Promise<AdminReportData> {
  const qs = new URLSearchParams({ report_type: params.report_type });
  if (params.start_date) qs.set('start_date', params.start_date);
  if (params.end_date) qs.set('end_date', params.end_date);
  return apiRequest<AdminReportData>(`/admin/reports/?${qs.toString()}`, { method: 'GET' });
}

export async function downloadAdminReport(params: {
  report_type: AdminReportType;
  export_format: AdminReportFormat;
  start_date?: string;
  end_date?: string;
}): Promise<void> {
  const qs = new URLSearchParams({
    report_type: params.report_type,
    export_format: params.export_format,
  });
  if (params.start_date) qs.set('start_date', params.start_date);
  if (params.end_date) qs.set('end_date', params.end_date);

  const token = localStorage.getItem('theralink_admin_token');
  const response = await fetch(`${API_BASE_URL}/admin/reports/export/?${qs.toString()}`, {
    method: 'GET',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  if (!response.ok) {
    throw new Error(`Failed to download report (${response.status})`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `theralink-${params.report_type}-report.${params.export_format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export interface AdminFinanceSummary {
  total_revenue: number;
  subscriptions_revenue: number;
  featured_jobs_revenue: number;
  recruitment_services_revenue: number;
  total_refunded: number;
  total_expenses: number;
  pending_payouts: number;
  paid_payouts: number;
  net_balance: number;
}

export interface AdminFinancePaymentItem {
  source: 'platform' | 'centre' | 'partner';
  id: string;
  order_id: string;
  payment_id: string;
  customer_name: string;
  stream: string;
  total_amount: number;
  status: string;
  created_at: string;
}

export interface AdminPayoutItem {
  id: string;
  partner: number;
  partner_company: string;
  partner_email: string;
  amount: string;
  payout_method: string;
  method_label: string;
  payout_details: string;
  status: 'requested' | 'approved' | 'paid' | 'rejected';
  status_label: string;
  reference_number: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AdminExpenseItem {
  id: string;
  title: string;
  category: string;
  category_label: string;
  amount: string;
  expense_date: string;
  reference: string;
  notes: string;
  recorded_by_email: string;
  created_at: string;
}

export interface AdminFinanceOverview {
  summary: AdminFinanceSummary;
  payments: AdminFinancePaymentItem[];
  payouts: AdminPayoutItem[];
  expenses: AdminExpenseItem[];
}

export async function getAdminFinanceOverview(): Promise<AdminFinanceOverview> {
  return apiRequest<AdminFinanceOverview>('/admin/finance/overview/', { method: 'GET' });
}

export async function refundAdminPayment(input: {
  source: 'platform' | 'centre' | 'partner';
  id: string;
  reason?: string;
}): Promise<{ success: boolean; status: string; refund_id: string }> {
  return apiRequest<{ success: boolean; status: string; refund_id: string }>('/admin/finance/refund/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminPayout(
  id: string,
  input: {
    action: 'approve' | 'mark_paid' | 'reject';
    reference_number?: string;
    admin_notes?: string;
  }
): Promise<AdminPayoutItem> {
  return apiRequest<AdminPayoutItem>(`/admin/finance/payouts/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function downloadAdminPayoutStatement(id: string): Promise<void> {
  const token = localStorage.getItem('theralink_admin_token');
  const response = await fetch(`${API_BASE_URL}/admin/finance/payouts/${id}/statement/`, {
    method: 'GET',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  if (!response.ok) {
    throw new Error('Failed to download commission statement.');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `commission-statement-${id.slice(0, 8)}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function createAdminExpense(input: {
  title: string;
  category: string;
  amount: string;
  expense_date: string;
  reference?: string;
  notes?: string;
}): Promise<AdminExpenseItem> {
  return apiRequest<AdminExpenseItem>('/admin/finance/expenses/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
