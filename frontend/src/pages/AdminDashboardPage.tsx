import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout';
import { InquiriesTriagePanel } from '../features/inquiries/InquiriesTriagePanel';
import { InquiryDetailDrawer } from '../features/inquiries/InquiryDetailDrawer';
import { VacanciesAdminPanel } from '../features/vacancies/VacanciesAdminPanel';
import { AdminCmsPanel } from '../features/admin/AdminCmsPanel';
import { AdminSupportPanel } from '../features/admin/AdminSupportPanel';
import { AdminPermissionsPanel } from '../features/admin/AdminPermissionsPanel';
import { AdminActivityLogsPanel } from '../features/admin/AdminActivityLogsPanel';
import { AdminReportsPanel } from '../features/admin/AdminReportsPanel';
import { AdminFinancePanel } from '../features/admin/AdminFinancePanel';
import type { Inquiry } from '../api/inquiries';
import { getInquiries } from '../api/inquiries';
import type { Vacancy } from '../features/vacancies/vacancyTypes';
import { getVacancies, createVacancy, updateVacancy, reviewAdminVacancy } from '../api/vacancies';
import type { PartnerDetail, PartnerVerificationStatus } from '../api/partners';
import { getAdminPartners, updateAdminPartnerVerification } from '../api/partners';
import type { TherapistAdminItem, TherapistVerificationStatus } from '../api/therapists';
import { getAdminTherapists, updateAdminTherapistVerification } from '../api/therapists';
import type { CentreAdminItem, CentreVerificationStatus } from '../api/centres';
import { getAdminCentres, updateAdminCentreVerification } from '../api/centres';
import type {
  AdminMe,
  InternalRecruiterItem,
  CandidateAdminItem,
  CandidateRequestAdminItem,
  CRMVacancySummary,
  CRMApplicationItem,
  CRMStage,
  CRMTargetType,
  CommunicationChannel,
  CommunicationLogItem,
  FollowUpReminderItem,
} from '../api/admin';
import {
  getAdminMe,
  getAdminRecruiters,
  createAdminRecruiter,
  updateAdminRecruiter,
  getAdminCandidates,
  createAdminCandidate,
  updateAdminCandidate,
  getAdminCandidateRequests,
  updateAdminCandidateRequest,
  getAdminCRMPipeline,
  updateAdminCRMApplication,
  getAdminCommunications,
  createAdminCommunication,
  getAdminReminders,
  createAdminReminder,
  updateAdminReminder,
} from '../api/admin';
import type { AdminTab } from '../components/layout/AdminLayout';
import { Search, Globe, Phone, Mail, Calendar, Building, ExternalLink, Users, FileText, X, UserPlus } from 'lucide-react';

export default function AdminDashboardPage(): ReactNode {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [partners, setPartners] = useState<PartnerDetail[]>([]);
  const [therapists, setTherapists] = useState<TherapistAdminItem[]>([]);
  const [centres, setCentres] = useState<CentreAdminItem[]>([]);
  const [adminMe, setAdminMe] = useState<AdminMe | null>(null);
  const [recruiters, setRecruiters] = useState<InternalRecruiterItem[]>([]);
  const [candidates, setCandidates] = useState<CandidateAdminItem[]>([]);
  const [candidateSearch, setCandidateSearch] = useState('');
  const [candidateStatusFilter, setCandidateStatusFilter] = useState('');
  const [candidateForm, setCandidateForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    job_role: '',
    location: '',
    experience_years: '1',
    skills: '',
  });
  const [candidateFeedback, setCandidateFeedback] = useState<string | null>(null);
  const [candidateRequests, setCandidateRequests] = useState<CandidateRequestAdminItem[]>([]);
  const [requestNotesMap, setRequestNotesMap] = useState<Record<number, string>>({});
  const [editingCentre, setEditingCentre] = useState<CentreAdminItem | null>(null);
  const [crmVacancies, setCrmVacancies] = useState<CRMVacancySummary[]>([]);
  const [crmApplications, setCrmApplications] = useState<CRMApplicationItem[]>([]);
  const [crmSubView, setCrmSubView] = useState<'applications' | 'vacancies'>('applications');
  const [crmVacancyFilter, setCrmVacancyFilter] = useState('');
  const [editingCrmApp, setEditingCrmApp] = useState<CRMApplicationItem | null>(null);
  const [crmModalForm, setCrmModalForm] = useState({
    status: 'submitted' as CRMStage,
    interview_scheduled_at: '',
    interview_mode: 'video',
    interview_location: '',
    interview_feedback: '',
    interview_outcome: 'pending',
    offer_status: 'not_issued',
    offer_role: '',
    offer_compensation: '',
    joining_status: 'not_confirmed',
    joining_date: '',
  });
  const [reminders, setReminders] = useState<FollowUpReminderItem[]>([]);
  const [reminderFilter, setReminderFilter] = useState<'due' | 'upcoming' | 'pending' | 'completed'>('pending');
  const [crmRecordDrawer, setCrmRecordDrawer] = useState<{
    target_type: CRMTargetType;
    target_id: string;
    target_label: string;
  } | null>(null);
  const [recordComms, setRecordComms] = useState<CommunicationLogItem[]>([]);
  const [recordReminders, setRecordReminders] = useState<FollowUpReminderItem[]>([]);
  const [commForm, setCommForm] = useState({ channel: 'call' as CommunicationChannel, summary: '' });
  const [reminderForm, setReminderForm] = useState({ due_at: '', note: '' });
  const [recruiterForm, setRecruiterForm] = useState({ name: '', email: '', phone_number: '', department: 'Recruitment Operations', password: '' });
  const [recruiterFeedback, setRecruiterFeedback] = useState<string | null>(null);
  const [inspectTarget, setInspectTarget] = useState<
    | { type: 'therapist'; item: TherapistAdminItem }
    | { type: 'centre'; item: CentreAdminItem }
    | null
  >(null);
  const [rejectModal, setRejectModal] = useState<{
    type: 'therapist' | 'centre' | 'partner';
    id: number;
    label: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);

  const loadInquiries = () => {
    getInquiries()
      .then(setInquiries)
      .catch(err => console.error('Failed to load inquiries:', err));
  };

  const loadVacancies = () => {
    getVacancies(false)
      .then(setVacancies)
      .catch(err => console.error('Failed to load vacancies:', err));
  };

  const loadPartners = () => {
    getAdminPartners()
      .then(setPartners)
      .catch(err => console.error('Failed to load partners:', err));
  };

  const loadTherapists = () => {
    getAdminTherapists()
      .then(setTherapists)
      .catch(err => console.error('Failed to load therapists:', err));
  };

  const loadCentres = () => {
    getAdminCentres()
      .then(setCentres)
      .catch(err => console.error('Failed to load centres:', err));
  };

  const loadRecruiters = () => {
    getAdminRecruiters()
      .then(setRecruiters)
      .catch(err => console.error('Failed to load recruiters:', err));
  };

  const loadCandidates = (q = candidateSearch, statusFilter = candidateStatusFilter) => {
    getAdminCandidates(q, statusFilter)
      .then(setCandidates)
      .catch(err => console.error('Failed to load candidates:', err));
  };

  const loadCandidateRequests = () => {
    getAdminCandidateRequests()
      .then(setCandidateRequests)
      .catch(err => console.error('Failed to load candidate requests:', err));
  };

  const loadCRMPipeline = (vacancyId = crmVacancyFilter) => {
    getAdminCRMPipeline(vacancyId)
      .then((res) => {
        setCrmVacancies(res.vacancies);
        setCrmApplications(res.applications);
      })
      .catch(err => console.error('Failed to load CRM pipeline:', err));
  };

  const loadReminders = (filter = reminderFilter) => {
    getAdminReminders(filter)
      .then(setReminders)
      .catch(err => console.error('Failed to load reminders:', err));
  };

  useEffect(() => {
    document.title = 'Dashboard | TheraLink Admin';

    // Simple Route Protection Guard check
    if (!localStorage.getItem('theralink_admin_token')) {
      navigate('/admin/login', { replace: true });
    } else {
      loadInquiries();
      loadVacancies();
      loadPartners();
      loadTherapists();
      loadCentres();
      loadCandidates('', '');
      loadCandidateRequests();
      loadCRMPipeline('');
      loadReminders('pending');
      getAdminMe()
        .then((me) => {
          setAdminMe(me);
          if (me.is_superuser) {
            loadRecruiters();
          }
        })
        .catch(() => {});
    }
  }, [navigate]);

  const handleTherapistStatusChange = (id: number, status: TherapistVerificationStatus, notes?: string) => {
    updateAdminTherapistVerification(id, { verification_status: status, verification_notes: notes })
      .then((updated) => {
        setTherapists((prev) => prev.map((t) => (t.id === id ? updated : t)));
      })
      .catch((err) => console.error('Failed to update therapist status:', err));
  };

  const handleCentreStatusChange = (id: number, status: CentreVerificationStatus, notes?: string) => {
    updateAdminCentreVerification(id, { verification_status: status, verification_notes: notes })
      .then((updated) => {
        setCentres((prev) => prev.map((c) => (c.id === id ? updated : c)));
      })
      .catch((err) => console.error('Failed to update centre status:', err));
  };

  const handlePartnerStatusChange = (id: number, status: PartnerVerificationStatus, notes?: string) => {
    updateAdminPartnerVerification(id, { verification_status: status, verification_notes: notes })
      .then((updated) => {
        setPartners((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  verification_status: updated.verification_status,
                  verification_notes: updated.verification_notes,
                  is_verified: updated.is_verified,
                  verified_at: updated.verified_at,
                }
              : p
          )
        );
      })
      .catch((err) => console.error('Failed to update partner status:', err));
  };

  const handleConfirmReject = () => {
    if (!rejectModal) return;
    const reason = rejectReason.trim();
    if (rejectModal.type === 'therapist') {
      handleTherapistStatusChange(rejectModal.id, 'rejected', reason);
    } else if (rejectModal.type === 'centre') {
      handleCentreStatusChange(rejectModal.id, 'rejected', reason);
    } else {
      handlePartnerStatusChange(rejectModal.id, 'rejected', reason);
    }
    setRejectModal(null);
    setRejectReason('');
  };

  const handleCreateRecruiter = (e: React.FormEvent) => {
    e.preventDefault();
    setRecruiterFeedback(null);
    createAdminRecruiter({
      name: recruiterForm.name.trim(),
      email: recruiterForm.email.trim(),
      phone_number: recruiterForm.phone_number.trim(),
      department: recruiterForm.department.trim() || 'Recruitment Operations',
      ...(recruiterForm.password ? { password: recruiterForm.password } : {}),
    })
      .then((created) => {
        setRecruiters((prev) => [created, ...prev]);
        setRecruiterForm({ name: '', email: '', phone_number: '', department: 'Recruitment Operations', password: '' });
        setRecruiterFeedback(`Recruiter ${created.full_name} added.`);
      })
      .catch((err: Error) => {
        setRecruiterFeedback(err.message || 'Failed to add internal recruiter.');
      });
  };

  const handleToggleRecruiterActive = (recruiter: InternalRecruiterItem) => {
    updateAdminRecruiter(recruiter.id, { is_active: !recruiter.is_active })
      .then((updated) => {
        setRecruiters((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      })
      .catch((err) => console.error('Failed to update recruiter:', err));
  };

  const handleSelectInquiry = (inquiry: Inquiry) => {
    setSelectedInquiryId(inquiry.id);
  };

  const handleCloseDrawer = () => {
    setSelectedInquiryId(null);
  };

  const handleUpdateInquiries = () => {
    loadInquiries();
  };

  // Vacancy Handlers
  const handleCreateVacancy = (input: Omit<Vacancy, 'id' | 'postedAt'>) => {
    createVacancy(input)
      .then(setVacancies)
      .catch(err => console.error('Failed to create vacancy:', err));
  };

  const handleUpdateVacancy = (id: string, updates: Partial<Vacancy>) => {
    updateVacancy(id, updates)
      .then(setVacancies)
      .catch(err => console.error('Failed to update vacancy:', err));
  };

  const handleReviewVacancy = (id: string, action: 'approve' | 'request_edits' | 'reject', notes?: string) => {
    reviewAdminVacancy(id, action, notes || '')
      .then(setVacancies)
      .catch(err => console.error('Failed to review vacancy:', err));
  };

  const handleCreateCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    setCandidateFeedback(null);
    createAdminCandidate({
      first_name: candidateForm.first_name.trim(),
      last_name: candidateForm.last_name.trim(),
      email: candidateForm.email.trim(),
      phone_number: candidateForm.phone_number.trim(),
      job_role: candidateForm.job_role.trim(),
      location: candidateForm.location.trim(),
      experience_years: Number(candidateForm.experience_years) || 0,
      skills: candidateForm.skills.trim(),
    })
      .then((created) => {
        setCandidates((prev) => [created, ...prev]);
        setCandidateForm({
          first_name: '',
          last_name: '',
          email: '',
          phone_number: '',
          job_role: '',
          location: '',
          experience_years: '1',
          skills: '',
        });
        setCandidateFeedback(`Candidate ${created.first_name} ${created.last_name} added.`);
      })
      .catch((err: Error) => setCandidateFeedback(err.message || 'Failed to add candidate.'));
  };

  const handleCandidateStatusChange = (id: number, status: 'available' | 'placed' | 'unavailable') => {
    updateAdminCandidate(id, { status })
      .then((updated) => {
        setCandidates((prev) => prev.map((c) => (c.id === id ? updated : c)));
      })
      .catch((err) => console.error('Failed to update candidate status:', err));
  };

  const handleCandidateRequestAction = (id: number, status: 'approved' | 'rejected') => {
    const notes = requestNotesMap[id];
    updateAdminCandidateRequest(id, {
      status,
      ...(notes !== undefined ? { request_notes: notes } : {}),
    })
      .then((updated) => {
        setCandidateRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
      })
      .catch((err) => console.error('Failed to update candidate request:', err));
  };

  const handleSaveCentreEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCentre) return;
    updateAdminCentreVerification(editingCentre.id, {
      centre_name: editingCentre.centre_name,
      location: editingCentre.location,
      contact_person: editingCentre.contact_person || '',
      phone_number: editingCentre.phone_number,
      specialties: editingCentre.specialties || '',
    })
      .then((updated) => {
        setCentres((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setEditingCentre(null);
      })
      .catch((err) => console.error('Failed to update centre:', err));
  };

  const openCrmModal = (app: CRMApplicationItem) => {
    setEditingCrmApp(app);
    setCrmModalForm({
      status: app.status,
      interview_scheduled_at: app.interview_scheduled_at ? app.interview_scheduled_at.slice(0, 16) : '',
      interview_mode: app.interview_mode || 'video',
      interview_location: app.interview_location || '',
      interview_feedback: app.latest_interview?.feedback || '',
      interview_outcome: app.latest_interview?.outcome || 'pending',
      offer_status: app.offer_status || 'not_issued',
      offer_role: app.offer_role || app.vacancy_title,
      offer_compensation: app.offer_compensation || '',
      joining_status: app.joining_status || 'not_confirmed',
      joining_date: app.joining_date || '',
    });
  };

  const handleSaveCrmUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCrmApp) return;
    updateAdminCRMApplication(editingCrmApp.id, {
      status: crmModalForm.status,
      ...(crmModalForm.interview_scheduled_at ? { interview_scheduled_at: crmModalForm.interview_scheduled_at } : {}),
      interview_mode: crmModalForm.interview_mode,
      interview_location: crmModalForm.interview_location,
      interview_feedback: crmModalForm.interview_feedback,
      interview_outcome: crmModalForm.interview_outcome,
      offer_status: crmModalForm.offer_status,
      offer_role: crmModalForm.offer_role,
      offer_compensation: crmModalForm.offer_compensation,
      joining_status: crmModalForm.joining_status,
      joining_date: crmModalForm.joining_date || null,
    })
      .then((updated) => {
        setCrmApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        setEditingCrmApp(null);
        loadCRMPipeline(crmVacancyFilter);
      })
      .catch((err) => console.error('Failed to update CRM application:', err));
  };

  const openCrmRecordDrawer = (target_type: CRMTargetType, target_id: string, target_label: string) => {
    setCrmRecordDrawer({ target_type, target_id, target_label });
    getAdminCommunications(target_type, target_id)
      .then(setRecordComms)
      .catch((err) => console.error('Failed to load communications:', err));
    getAdminReminders('all', target_type, target_id)
      .then(setRecordReminders)
      .catch((err) => console.error('Failed to load record reminders:', err));
  };

  const handleAddComm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crmRecordDrawer || !commForm.summary.trim()) return;
    createAdminCommunication({
      target_type: crmRecordDrawer.target_type,
      target_id: crmRecordDrawer.target_id,
      target_label: crmRecordDrawer.target_label,
      channel: commForm.channel,
      summary: commForm.summary.trim(),
    })
      .then((created) => {
        setRecordComms((prev) => [created, ...prev]);
        setCommForm({ channel: 'call', summary: '' });
      })
      .catch((err) => console.error('Failed to log communication:', err));
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crmRecordDrawer || !reminderForm.due_at || !reminderForm.note.trim()) return;
    createAdminReminder({
      target_type: crmRecordDrawer.target_type,
      target_id: crmRecordDrawer.target_id,
      target_label: crmRecordDrawer.target_label,
      due_at: new Date(reminderForm.due_at).toISOString(),
      note: reminderForm.note.trim(),
    })
      .then((created) => {
        setRecordReminders((prev) => [created, ...prev]);
        setReminderForm({ due_at: '', note: '' });
        loadReminders(reminderFilter);
      })
      .catch((err) => console.error('Failed to create reminder:', err));
  };

  const handleToggleReminderComplete = (rem: FollowUpReminderItem) => {
    updateAdminReminder(rem.id, { is_completed: !rem.is_completed })
      .then((updated) => {
        setRecordReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        loadReminders(reminderFilter);
      })
      .catch((err) => console.error('Failed to update reminder:', err));
  };

  const activeInquiry = inquiries.find(iq => iq.id === selectedInquiryId) || null;

  const filteredPartners = partners.filter(p => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      p.company_name?.toLowerCase().includes(query) ||
      p.name?.toLowerCase().includes(query) ||
      p.email?.toLowerCase().includes(query) ||
      p.country?.toLowerCase().includes(query)
    );
  });

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab} isSuperUser={Boolean(adminMe?.is_superuser)}>
      {activeTab === 'inquiries' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Header Panel */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-1)'
          }}>
            <h2 style={{
              fontSize: '1.75rem',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              color: 'var(--color-text-primary, #0f172a)'
            }}>
              Inquiries Triage
            </h2>
            <p style={{
              color: 'var(--color-text-secondary, #64748b)',
              fontSize: '0.95rem'
            }}>
              Monitor, triage, and manage incoming therapist and client inquiries.
            </p>
          </div>

          {/* Interactive Inquiries Panel */}
          <InquiriesTriagePanel
            inquiries={inquiries}
            selectedInquiryId={selectedInquiryId}
            onSelectInquiry={handleSelectInquiry}
          />

          {/* Inquiry Slide-over Detail Drawer */}
          <InquiryDetailDrawer
            inquiry={activeInquiry}
            isOpen={selectedInquiryId !== null}
            onClose={handleCloseDrawer}
            onUpdateInquiry={handleUpdateInquiries}
          />
        </div>
      ) : activeTab === 'vacancies' ? (
        <VacanciesAdminPanel
          vacancies={vacancies}
          onCreateVacancy={handleCreateVacancy}
          onUpdateVacancy={handleUpdateVacancy}
          onReviewVacancy={handleReviewVacancy}
        />
      ) : activeTab === 'partners' ? (
        /* PARTNERS DASHBOARD PANEL */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Header Panel */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-1)'
          }}>
            <h2 style={{
              fontSize: '1.75rem',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              color: 'var(--color-text-primary, #0f172a)'
            }}>
              Registered Partners
            </h2>
            <p style={{
              color: 'var(--color-text-secondary, #64748b)',
              fontSize: '0.95rem'
            }}>
              View and manage registered Recruitment Partner agencies.
            </p>
          </div>

          {/* Search Controls */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--color-canvas-base, #ffffff)',
            borderRadius: '12px',
            padding: 'var(--space-3) var(--space-4)',
            border: '1px solid var(--color-border-base, #e2e8f0)',
            boxShadow: 'var(--shadow-sm)',
            gap: 'var(--space-2)'
          }}>
            <Search size={18} style={{ color: 'var(--color-text-muted, #94a3b8)' }} />
            <input 
              type="text"
              placeholder="Search by company name, contact name, email, or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                width: '100%',
                fontSize: '0.95rem',
                fontFamily: 'var(--font-sans)',
                color: 'var(--color-text-primary, #0f172a)'
              }}
            />
          </div>

          {/* Partners Table Card */}
          <div style={{
            backgroundColor: 'var(--color-canvas-base, #ffffff)',
            borderRadius: '16px',
            border: '1px solid var(--color-border-base, #e2e8f0)',
            boxShadow: 'var(--shadow-md)',
            overflow: 'hidden'
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '0.9rem'
              }}>
                <thead>
                  <tr style={{
                    borderBottom: '1px solid var(--color-border-base, #e2e8f0)',
                    backgroundColor: 'var(--color-canvas-alt, #f8fafc)',
                    color: 'var(--color-text-secondary, #475569)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    fontSize: '0.75rem',
                    letterSpacing: '0.05em'
                  }}>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Company</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Contact Person</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Country</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Contact Details</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Website</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Joined Date</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Status</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody style={{ color: 'var(--color-text-primary, #0f172a)' }}>
                  {filteredPartners.length > 0 ? (
                    filteredPartners.map((partner) => (
                      <tr 
                        key={partner.id}
                        style={{
                          borderBottom: '1px solid var(--color-border-base, #f1f5f9)',
                          transition: 'background-color 0.2s ease',
                          cursor: 'default'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-canvas-alt, #f8fafc)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <td style={{ padding: 'var(--space-4) var(--space-6)', fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <Building size={16} style={{ color: 'var(--color-accent-purple, #8b5cf6)' }} />
                            {partner.company_name}
                          </div>
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          {partner.name}
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          <span style={{
                            padding: 'var(--space-1) var(--space-2.5)',
                            borderRadius: '20px',
                            backgroundColor: 'var(--color-accent-purple-tint, #f5f3ff)',
                            color: 'var(--color-accent-purple, #8b5cf6)',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}>
                            {partner.country}
                          </span>
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <a 
                              href={`mailto:${partner.email}`} 
                              style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '6px', 
                                color: 'var(--color-accent-purple, #8b5cf6)', 
                                textDecoration: 'none' 
                              }}
                            >
                              <Mail size={12} />
                              {partner.email}
                            </a>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary, #64748b)' }}>
                              <Phone size={12} />
                              {partner.phone_number}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          {partner.website ? (
                            <a 
                              href={partner.website.startsWith('http') ? partner.website : `https://${partner.website}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: 'var(--color-accent-purple, #8b5cf6)',
                                textDecoration: 'none'
                              }}
                            >
                              <Globe size={14} />
                              {partner.website.replace(/(^\w+:|^)\/\//, '')}
                              <ExternalLink size={10} />
                            </a>
                          ) : (
                            <span style={{ color: 'var(--color-text-muted, #94a3b8)', fontStyle: 'italic' }}>None</span>
                          )}
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)', color: 'var(--color-text-secondary, #64748b)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Calendar size={14} />
                            {new Date(partner.date_joined).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </div>
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)', textTransform: 'capitalize', fontWeight: 600 }}>
                          {partner.verification_status || 'pending'}
                          {partner.verification_notes ? (
                            <div style={{ fontSize: '0.75rem', fontWeight: 400, color: '#64748b' }}>
                              {partner.verification_notes}
                            </div>
                          ) : null}
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => handlePartnerStatusChange(partner.id, 'verified', '')}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0d9488', backgroundColor: '#f0fdfa', color: '#0f766e', cursor: 'pointer' }}
                            >
                              Approve / Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectReason(partner.verification_notes || '');
                                setRejectModal({ type: 'partner', id: partner.id, label: partner.company_name });
                              }}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #dc2626', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} style={{
                        padding: 'var(--space-12) var(--space-6)',
                        textAlign: 'center',
                        color: 'var(--color-text-muted, #94a3b8)'
                      }}>
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 'var(--space-2)'
                        }}>
                          <Users size={32} style={{ color: 'var(--color-border-base, #cbd5e1)' }} />
                          <p style={{ fontWeight: 600 }}>No partners found</p>
                          <p style={{ fontSize: '0.85rem' }}>
                            {searchQuery ? 'Try clearing or changing your search term.' : 'Registered partner profiles will show up here.'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'therapists' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
              Registered Therapists
            </h2>
            <p style={{ color: 'var(--color-text-secondary, #64748b)', fontSize: '0.95rem' }}>
              Review therapist profile completion and verify clinical credentials.
            </p>
          </div>

          <div style={{ backgroundColor: 'var(--color-canvas-base, #ffffff)', borderRadius: '16px', border: '1px solid var(--color-border-base, #e2e8f0)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border-base, #e2e8f0)', backgroundColor: 'var(--color-canvas-alt, #f8fafc)', color: 'var(--color-text-secondary, #475569)', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Therapist</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Credentials</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Completion</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Status</th>
                    <th style={{ padding: 'var(--space-4) var(--space-6)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {therapists.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: 'var(--space-10)', textAlign: 'center', color: 'var(--color-text-muted, #94a3b8)' }}>
                        No registered therapists found.
                      </td>
                    </tr>
                  ) : (
                    therapists.map((t) => (
                      <tr key={t.id} style={{ borderBottom: '1px solid var(--color-border-base, #f1f5f9)' }}>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          <div style={{ fontWeight: 600 }}>{t.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{t.email}</div>
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)', fontSize: '0.85rem', color: '#475569' }}>
                          <div>{t.qualifications || '—'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>License: {t.license_number || '—'}</div>
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)', fontWeight: 600 }}>
                          {t.completion_percentage}%
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)', textTransform: 'capitalize', fontWeight: 600 }}>
                          {t.verification_status}
                          {t.verification_notes ? (
                            <div style={{ fontSize: '0.75rem', fontWeight: 400, color: '#64748b' }}>{t.verification_notes}</div>
                          ) : null}
                        </td>
                        <td style={{ padding: 'var(--space-4) var(--space-6)' }}>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => setInspectTarget({ type: 'therapist', item: t })}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#334155', cursor: 'pointer' }}
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTherapistStatusChange(t.id, 'verified', '')}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0d9488', backgroundColor: '#f0fdfa', color: '#0f766e', cursor: 'pointer' }}
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectReason(t.verification_notes || '');
                                setRejectModal({ type: 'therapist', id: t.id, label: t.name });
                              }}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #dc2626', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'centres' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
              Registered Centres
            </h2>
            <p style={{ color: 'var(--color-text-secondary, #64748b)', fontSize: '0.95rem' }}>
              Verify Child Development Centres to unlock direct vacancy posting.
            </p>
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid var(--color-border-base, #e2e8f0)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Centre</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Location</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Contact</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {centres.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '40px 16px', textAlign: 'center', color: '#64748b' }}>
                        No registered centres found.
                      </td>
                    </tr>
                  ) : (
                    centres.map((c) => (
                      <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{c.centre_name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.email}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{c.location}</td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>
                          <div>{c.contact_person || '—'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.phone_number}</div>
                        </td>
                        <td style={{ padding: '14px 16px', textTransform: 'capitalize' }}>
                          {c.verification_status}
                          {c.verification_notes ? (
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.verification_notes}</div>
                          ) : null}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => setInspectTarget({ type: 'centre', item: c })}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#334155', cursor: 'pointer' }}
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCentre(c)}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #7c3aed', backgroundColor: '#f5f3ff', color: '#6d28d9', cursor: 'pointer' }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openCrmRecordDrawer('centre', String(c.id), c.centre_name)}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0284c7', backgroundColor: '#f0f9ff', color: '#0369a1', cursor: 'pointer' }}
                            >
                              Comms
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCentreStatusChange(c.id, 'verified', '')}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0d9488', backgroundColor: '#f0fdfa', color: '#0f766e', cursor: 'pointer' }}
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectReason(c.verification_notes || '');
                                setRejectModal({ type: 'centre', id: c.id, label: c.centre_name });
                              }}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #dc2626', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'candidates' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
              Candidate Database
            </h2>
            <p style={{ color: 'var(--color-text-secondary, #64748b)', fontSize: '0.95rem' }}>
              Manage curated therapist/candidate profiles for partner matching and placements.
            </p>
          </div>

          <form
            onSubmit={handleCreateCandidate}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid var(--color-border-base, #e2e8f0)',
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '10px',
              alignItems: 'end',
            }}
          >
            <input type="text" required placeholder="First name" value={candidateForm.first_name} onChange={(e) => setCandidateForm((f) => ({ ...f, first_name: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="text" required placeholder="Last name" value={candidateForm.last_name} onChange={(e) => setCandidateForm((f) => ({ ...f, last_name: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="email" required placeholder="Email" value={candidateForm.email} onChange={(e) => setCandidateForm((f) => ({ ...f, email: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="text" required placeholder="Phone" value={candidateForm.phone_number} onChange={(e) => setCandidateForm((f) => ({ ...f, phone_number: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="text" required placeholder="Job role (e.g. Speech Therapist)" value={candidateForm.job_role} onChange={(e) => setCandidateForm((f) => ({ ...f, job_role: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="text" required placeholder="Location" value={candidateForm.location} onChange={(e) => setCandidateForm((f) => ({ ...f, location: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="number" min={0} placeholder="Years exp" value={candidateForm.experience_years} onChange={(e) => setCandidateForm((f) => ({ ...f, experience_years: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <input type="text" required placeholder="Skills (comma separated)" value={candidateForm.skills} onChange={(e) => setCandidateForm((f) => ({ ...f, skills: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
            <button type="submit" style={{ padding: '9px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
              Add Candidate
            </button>
          </form>

          {candidateFeedback ? (
            <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: '#f5f3ff', color: '#5b21b6', fontSize: '0.875rem', fontWeight: 500 }}>
              {candidateFeedback}
            </div>
          ) : null}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search candidates by name, role, location, skills..."
              value={candidateSearch}
              onChange={(e) => {
                setCandidateSearch(e.target.value);
                loadCandidates(e.target.value, candidateStatusFilter);
              }}
              style={{ flex: 1, minWidth: '220px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
            />
            <select
              value={candidateStatusFilter}
              onChange={(e) => {
                setCandidateStatusFilter(e.target.value);
                loadCandidates(candidateSearch, e.target.value);
              }}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem', backgroundColor: '#ffffff' }}
            >
              <option value="">All Statuses</option>
              <option value="available">Available</option>
              <option value="placed">Placed</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>

          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid var(--color-border-base, #e2e8f0)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Candidate</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Role &amp; Skills</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Location</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '32px 16px', textAlign: 'center', color: '#64748b' }}>
                        No candidates found.
                      </td>
                    </tr>
                  ) : (
                    candidates.map((cand) => (
                      <tr key={cand.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{cand.first_name} {cand.last_name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{cand.email} • {cand.phone_number}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>
                          <div style={{ fontWeight: 500 }}>{cand.job_role} ({cand.experience_years}y)</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{cand.skills}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{cand.location}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <select
                              value={cand.status}
                              onChange={(e) => handleCandidateStatusChange(cand.id, e.target.value as 'available' | 'placed' | 'unavailable')}
                              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem', backgroundColor: '#ffffff' }}
                            >
                              <option value="available">Available</option>
                              <option value="placed">Placed</option>
                              <option value="unavailable">Unavailable</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => openCrmRecordDrawer('candidate', String(cand.id), `${cand.first_name} ${cand.last_name}`)}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0284c7', backgroundColor: '#f0f9ff', color: '#0369a1', cursor: 'pointer' }}
                            >
                              Comms
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'requests' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
              Partner Candidate Requests
            </h2>
            <p style={{ color: 'var(--color-text-secondary, #64748b)', fontSize: '0.95rem' }}>
              Review and process partner match requests with coordination notes.
            </p>
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid var(--color-border-base, #e2e8f0)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Partner</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Candidate</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Coordination Notes</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {candidateRequests.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '32px 16px', textAlign: 'center', color: '#64748b' }}>
                        No partner candidate requests found.
                      </td>
                    </tr>
                  ) : (
                    candidateRequests.map((reqItem) => (
                      <tr key={reqItem.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{reqItem.partner_company}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{reqItem.partner_email}</div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>
                            {reqItem.candidate_details.first_name} {reqItem.candidate_details.last_name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{reqItem.candidate_details.job_role}</div>
                        </td>
                        <td style={{ padding: '14px 16px', textTransform: 'capitalize', fontWeight: 600 }}>{reqItem.status}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <input
                            type="text"
                            placeholder="Add coordination notes..."
                            value={requestNotesMap[reqItem.id] ?? reqItem.request_notes ?? ''}
                            onChange={(e) => setRequestNotesMap((m) => ({ ...m, [reqItem.id]: e.target.value }))}
                            style={{ width: '100%', minWidth: '180px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
                          />
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => handleCandidateRequestAction(reqItem.id, 'approved')}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0d9488', backgroundColor: '#f0fdfa', color: '#0f766e', cursor: 'pointer' }}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCandidateRequestAction(reqItem.id, 'rejected')}
                              style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #dc2626', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'crm' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
                Recruitment CRM Pipeline
              </h2>
              <p style={{ color: 'var(--color-text-secondary, #64748b)', fontSize: '0.95rem' }}>
                Track applications across stages, schedule interviews, issue offers, and confirm joining.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setCrmSubView('applications')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: crmSubView === 'applications' ? '1px solid #7c3aed' : '1px solid #cbd5e1',
                  backgroundColor: crmSubView === 'applications' ? '#f5f3ff' : '#ffffff',
                  color: crmSubView === 'applications' ? '#6d28d9' : '#475569',
                }}
              >
                Application Pipeline
              </button>
              <button
                type="button"
                onClick={() => setCrmSubView('vacancies')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: crmSubView === 'vacancies' ? '1px solid #7c3aed' : '1px solid #cbd5e1',
                  backgroundColor: crmSubView === 'vacancies' ? '#f5f3ff' : '#ffffff',
                  color: crmSubView === 'vacancies' ? '#6d28d9' : '#475569',
                }}
              >
                Vacancy Pipeline
              </button>
            </div>
          </div>

          {/* Follow-Ups Due Widget */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Follow-Ups Due</h3>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {(
                  [
                    { id: 'pending', label: 'All Pending' },
                    { id: 'due', label: 'Due / Overdue' },
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'completed', label: 'Completed' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setReminderFilter(tab.id);
                      loadReminders(tab.id);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: reminderFilter === tab.id ? '1px solid #7c3aed' : '1px solid #cbd5e1',
                      backgroundColor: reminderFilter === tab.id ? '#f5f3ff' : '#ffffff',
                      color: reminderFilter === tab.id ? '#6d28d9' : '#475569',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            {reminders.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>No follow-up reminders in this view.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                {reminders.map((rem) => (
                  <div
                    key={rem.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: rem.is_overdue ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                      backgroundColor: rem.is_overdue ? '#fef2f2' : '#f8fafc',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f172a' }}>
                        {rem.target_label || `${rem.target_type} #${rem.target_id}`}
                        {rem.is_overdue ? <span style={{ marginLeft: '6px', fontSize: '0.7rem', color: '#b91c1c' }}>OVERDUE</span> : null}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#334155' }}>{rem.note}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        Due: {new Date(rem.due_at).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleReminderComplete(rem)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        border: '1px solid #0d9488',
                        backgroundColor: '#f0fdfa',
                        color: '#0f766e',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {rem.is_completed ? 'Reopen' : 'Mark Complete'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {crmSubView === 'vacancies' ? (
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid var(--color-border-base, #e2e8f0)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                      <th style={{ padding: '14px 16px', fontWeight: 600 }}>Vacancy</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600 }}>Centre</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600 }}>Applicants</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600 }}>Stage Breakdown</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crmVacancies.map((v) => (
                      <tr key={v.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>{v.title}</td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{v.centre_name}</td>
                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{v.application_count}</td>
                        <td style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#475569' }}>
                          New: {v.stage_counts.submitted || 0} • Shortlisted: {v.stage_counts.shortlisted || 0} • Interview: {v.stage_counts.interview_scheduled || 0} • Offer: {v.stage_counts.offer_issued || 0} • Joined: {v.stage_counts.joined || 0}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setCrmVacancyFilter(v.id);
                              loadCRMPipeline(v.id);
                              setCrmSubView('applications');
                            }}
                            style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #7c3aed', backgroundColor: '#f5f3ff', color: '#6d28d9', cursor: 'pointer' }}
                          >
                            View Applicants
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <select
                  value={crmVacancyFilter}
                  onChange={(e) => {
                    setCrmVacancyFilter(e.target.value);
                    loadCRMPipeline(e.target.value);
                  }}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem', backgroundColor: '#ffffff' }}
                >
                  <option value="">All Vacancies</option>
                  {crmVacancies.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title} ({v.centre_name})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                {(
                  [
                    { key: 'submitted', label: 'New / Applied' },
                    { key: 'shortlisted', label: 'Shortlisted' },
                    { key: 'interview_scheduled', label: 'Interview' },
                    { key: 'selected', label: 'Selected / Offer' },
                    { key: 'joined', label: 'Joining Confirmed' },
                    { key: 'not_selected', label: 'Closed' },
                  ] as const
                ).map((col) => {
                  const colApps = crmApplications.filter((a) =>
                    col.key === 'selected' ? a.status === 'selected' || a.status === 'offer_issued' : a.status === col.key
                  );
                  return (
                    <div
                      key={col.key}
                      style={{
                        backgroundColor: '#f8fafc',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{col.label}</span>
                        <span>{colApps.length}</span>
                      </div>
                      {colApps.length === 0 ? (
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', padding: '12px 0' }}>No candidates</div>
                      ) : (
                        colApps.map((app) => (
                          <div
                            key={app.id}
                            style={{
                              backgroundColor: '#ffffff',
                              borderRadius: '10px',
                              border: '1px solid #e2e8f0',
                              padding: '10px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px',
                            }}
                          >
                            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>{app.therapist_name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{app.vacancy_title}</div>
                            <div style={{ fontSize: '0.72rem', color: '#475569' }}>{app.centre_name}</div>
                            {app.joining_date ? (
                              <div style={{ fontSize: '0.72rem', color: '#0f766e', fontWeight: 600 }}>Joining: {app.joining_date}</div>
                            ) : null}
                            <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => openCrmModal(app)}
                                style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #7c3aed', backgroundColor: '#f5f3ff', color: '#6d28d9', cursor: 'pointer' }}
                              >
                                Manage Stage
                              </button>
                              <button
                                type="button"
                                onClick={() => openCrmRecordDrawer('therapist', String(app.therapist), app.therapist_name)}
                                style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #0284c7', backgroundColor: '#f0f9ff', color: '#0369a1', cursor: 'pointer' }}
                              >
                                Comms
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'cms' ? (
        <AdminCmsPanel />
      ) : activeTab === 'support' ? (
        <AdminSupportPanel />
      ) : activeTab === 'permissions' ? (
        <AdminPermissionsPanel />
      ) : activeTab === 'reports' ? (
        <AdminReportsPanel />
      ) : activeTab === 'finance' ? (
        <AdminFinancePanel />
      ) : activeTab === 'logs' ? (
        <AdminActivityLogsPanel />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
              Internal Recruiters
            </h2>
            <p style={{ color: 'var(--color-text-secondary, #64748b)', fontSize: '0.95rem' }}>
              Create and manage internal recruiter staff accounts scoped to recruitment operations.
            </p>
          </div>

          <form
            onSubmit={handleCreateRecruiter}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid var(--color-border-base, #e2e8f0)',
              padding: '20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              alignItems: 'end',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Full Name</label>
              <input
                type="text"
                required
                value={recruiterForm.name}
                onChange={(e) => setRecruiterForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Priya Nair"
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Work Email</label>
              <input
                type="email"
                required
                value={recruiterForm.email}
                onChange={(e) => setRecruiterForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="recruiter@theralink.in"
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Phone</label>
              <input
                type="text"
                value={recruiterForm.phone_number}
                onChange={(e) => setRecruiterForm((f) => ({ ...f, phone_number: e.target.value }))}
                placeholder="+91 9876543210"
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Department</label>
              <input
                type="text"
                value={recruiterForm.department}
                onChange={(e) => setRecruiterForm((f) => ({ ...f, department: e.target.value }))}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Initial Password</label>
              <input
                type="password"
                minLength={6}
                value={recruiterForm.password}
                onChange={(e) => setRecruiterForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Min 6 chars (optional)"
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
              />
            </div>
            <button
              type="submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '9px 14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#7c3aed',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <UserPlus size={16} />
              Invite Recruiter
            </button>
          </form>

          {recruiterFeedback ? (
            <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: '#f5f3ff', color: '#5b21b6', fontSize: '0.875rem', fontWeight: 500 }}>
              {recruiterFeedback}
            </div>
          ) : null}

          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid var(--color-border-base, #e2e8f0)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Recruiter</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Department</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Phone</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '14px 16px', fontWeight: 600 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recruiters.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '32px 16px', textAlign: 'center', color: '#64748b' }}>
                        No internal recruiters added yet.
                      </td>
                    </tr>
                  ) : (
                    recruiters.map((r) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{r.full_name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.email}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{r.department}</td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{r.phone_number || '—'}</td>
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: r.is_active ? '#0f766e' : '#b91c1c' }}>
                          {r.is_active ? 'Active' : 'Inactive'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleRecruiterActive(r)}
                            style={{
                              padding: '4px 10px',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              backgroundColor: '#f8fafc',
                              color: '#334155',
                              cursor: 'pointer',
                            }}
                          >
                            {r.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {inspectTarget ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', maxWidth: '560px', width: '100%', padding: '24px', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                {inspectTarget.type === 'therapist' ? `Therapist: ${inspectTarget.item.name}` : `Centre: ${inspectTarget.item.centre_name}`}
              </h3>
              <button type="button" onClick={() => setInspectTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            {inspectTarget.type === 'therapist' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem', color: '#334155' }}>
                <div><strong>Email:</strong> {inspectTarget.item.email}</div>
                <div><strong>Phone:</strong> {inspectTarget.item.phone_number}</div>
                <div><strong>Location:</strong> {inspectTarget.item.location || '—'}</div>
                <div><strong>Qualifications:</strong> {inspectTarget.item.qualifications || '—'}</div>
                <div><strong>Specialisations:</strong> {inspectTarget.item.specialisations || '—'}</div>
                <div><strong>License No:</strong> {inspectTarget.item.license_number || '—'}</div>
                <div><strong>Experience:</strong> {inspectTarget.item.experience_years ?? 0} years</div>
                <div style={{ marginTop: '8px', fontWeight: 600 }}>Uploaded Documents</div>
                {inspectTarget.item.resume_url ? (
                  <a href={inspectTarget.item.resume_url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#7c3aed' }}>
                    <FileText size={14} /> View Resume
                  </a>
                ) : (
                  <div style={{ color: '#94a3b8' }}>No resume uploaded</div>
                )}
                {(inspectTarget.item.certificates || []).length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: '18px' }}>
                    {inspectTarget.item.certificates!.map((cert) => (
                      <li key={cert.id}>
                        {cert.file_url ? (
                          <a href={cert.file_url} target="_blank" rel="noreferrer" style={{ color: '#7c3aed' }}>
                            {cert.title}
                          </a>
                        ) : (
                          cert.title
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div style={{ color: '#94a3b8' }}>No certificates uploaded</div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem', color: '#334155' }}>
                <div><strong>Email:</strong> {inspectTarget.item.email}</div>
                <div><strong>Contact Person:</strong> {inspectTarget.item.contact_person || '—'}</div>
                <div><strong>Phone:</strong> {inspectTarget.item.phone_number}</div>
                <div><strong>Location:</strong> {inspectTarget.item.location}</div>
                <div><strong>Specialties:</strong> {inspectTarget.item.specialties || '—'}</div>
                {inspectTarget.item.logo_url ? (
                  <a href={inspectTarget.item.logo_url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#7c3aed' }}>
                    <ExternalLink size={14} /> View Centre Logo
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {crmRecordDrawer ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', justifyContent: 'flex-end', zIndex: 55 }}>
          <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '480px', height: '100%', padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                  {crmRecordDrawer.target_label}
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'capitalize' }}>
                  {crmRecordDrawer.target_type} • Communication &amp; Reminders
                </div>
              </div>
              <button type="button" aria-label="Close CRM drawer" onClick={() => setCrmRecordDrawer(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddComm} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#334155' }}>Log Communication</div>
              <select value={commForm.channel} onChange={(e) => setCommForm((f) => ({ ...f, channel: e.target.value as CommunicationChannel }))} style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', backgroundColor: '#ffffff' }}>
                <option value="call">Call</option>
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="meeting">Meeting</option>
              </select>
              <textarea required rows={2} placeholder="Summary of conversation..." value={commForm.summary} onChange={(e) => setCommForm((f) => ({ ...f, summary: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
              <button type="submit" style={{ alignSelf: 'flex-start', padding: '7px 12px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: '#ffffff', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                Save Note
              </button>
            </form>

            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', marginBottom: '8px' }}>Communication History</div>
              {recordComms.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>No communications logged yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recordComms.map((c) => (
                    <div key={c.id} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.82rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        <span style={{ textTransform: 'uppercase' }}>{c.channel}</span>
                        <span style={{ fontWeight: 400, color: '#64748b' }}>{c.author_name} • {new Date(c.created_at).toLocaleString()}</span>
                      </div>
                      <div style={{ color: '#0f172a' }}>{c.summary}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddReminder} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#334155' }}>Set Follow-Up Reminder</div>
              <input required type="datetime-local" value={reminderForm.due_at} onChange={(e) => setReminderForm((f) => ({ ...f, due_at: e.target.value }))} style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', backgroundColor: '#ffffff' }} />
              <input required type="text" placeholder="Reminder note..." value={reminderForm.note} onChange={(e) => setReminderForm((f) => ({ ...f, note: e.target.value }))} style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', backgroundColor: '#ffffff' }} />
              <button type="submit" style={{ alignSelf: 'flex-start', padding: '7px 12px', borderRadius: '8px', border: 'none', backgroundColor: '#0284c7', color: '#ffffff', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                Add Reminder
              </button>
            </form>

            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', marginBottom: '8px' }}>Record Reminders</div>
              {recordReminders.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>No reminders for this record.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recordReminders.map((rem) => (
                    <div key={rem.id} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{rem.note}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Due: {new Date(rem.due_at).toLocaleString()}</div>
                      </div>
                      <button type="button" onClick={() => handleToggleReminderComplete(rem)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #0d9488', backgroundColor: '#f0fdfa', color: '#0f766e', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}>
                        {rem.is_completed ? 'Reopen' : 'Complete'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {editingCrmApp ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <form
            onSubmit={handleSaveCrmUpdate}
            style={{ backgroundColor: '#ffffff', borderRadius: '14px', maxWidth: '520px', width: '100%', padding: '24px', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
              CRM Update: {editingCrmApp.therapist_name}
            </h3>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{editingCrmApp.vacancy_title} • {editingCrmApp.centre_name}</div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Pipeline Stage</label>
            <select value={crmModalForm.status} onChange={(e) => setCrmModalForm((f) => ({ ...f, status: e.target.value as CRMStage }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}>
              <option value="submitted">New / Applied</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interview_scheduled">Interview Scheduled</option>
              <option value="selected">Selected</option>
              <option value="offer_issued">Offer Issued</option>
              <option value="joined">Joined</option>
              <option value="not_selected">Closed / Not Selected</option>
            </select>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Schedule Interview</label>
            <input type="datetime-local" value={crmModalForm.interview_scheduled_at} onChange={(e) => setCrmModalForm((f) => ({ ...f, interview_scheduled_at: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <select value={crmModalForm.interview_mode} onChange={(e) => setCrmModalForm((f) => ({ ...f, interview_mode: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}>
                <option value="video">Video Call</option>
                <option value="in_person">In Person</option>
                <option value="phone">Phone Call</option>
              </select>
              <input type="text" placeholder="Meeting link / address" value={crmModalForm.interview_location} onChange={(e) => setCrmModalForm((f) => ({ ...f, interview_location: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            </div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Interview Feedback &amp; Outcome</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <select value={crmModalForm.interview_outcome} onChange={(e) => setCrmModalForm((f) => ({ ...f, interview_outcome: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}>
                <option value="pending">Pending Feedback</option>
                <option value="recommended">Recommended</option>
                <option value="hold">On Hold</option>
                <option value="not_recommended">Not Recommended</option>
              </select>
              <input type="text" placeholder="Interview notes" value={crmModalForm.interview_feedback} onChange={(e) => setCrmModalForm((f) => ({ ...f, interview_feedback: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            </div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Offer &amp; Joining Confirmation</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <select value={crmModalForm.offer_status} onChange={(e) => setCrmModalForm((f) => ({ ...f, offer_status: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}>
                <option value="not_issued">Offer Not Issued</option>
                <option value="issued">Offer Issued</option>
                <option value="accepted">Offer Accepted</option>
                <option value="declined">Offer Declined</option>
              </select>
              <input type="text" placeholder="Compensation" value={crmModalForm.offer_compensation} onChange={(e) => setCrmModalForm((f) => ({ ...f, offer_compensation: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <select value={crmModalForm.joining_status} onChange={(e) => setCrmModalForm((f) => ({ ...f, joining_status: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}>
                <option value="not_confirmed">Joining Not Confirmed</option>
                <option value="confirmed">Joining Confirmed</option>
                <option value="joined">Joined</option>
                <option value="did_not_join">Did Not Join</option>
              </select>
              <input type="date" value={crmModalForm.joining_date} onChange={(e) => setCrmModalForm((f) => ({ ...f, joining_date: e.target.value }))} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <button type="button" onClick={() => setEditingCrmApp(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#334155', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}>
                Save Pipeline Update
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {editingCentre ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <form
            onSubmit={handleSaveCentreEdit}
            style={{ backgroundColor: '#ffffff', borderRadius: '14px', maxWidth: '480px', width: '100%', padding: '24px', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
              Edit Centre: {editingCentre.centre_name}
            </h3>
            <input type="text" required value={editingCentre.centre_name} onChange={(e) => setEditingCentre((c) => c ? { ...c, centre_name: e.target.value } : null)} placeholder="Centre Name" style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            <input type="text" required value={editingCentre.location} onChange={(e) => setEditingCentre((c) => c ? { ...c, location: e.target.value } : null)} placeholder="Location" style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            <input type="text" value={editingCentre.contact_person || ''} onChange={(e) => setEditingCentre((c) => c ? { ...c, contact_person: e.target.value } : null)} placeholder="Contact Person" style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            <input type="text" required value={editingCentre.phone_number} onChange={(e) => setEditingCentre((c) => c ? { ...c, phone_number: e.target.value } : null)} placeholder="Phone" style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            <input type="text" value={editingCentre.specialties || ''} onChange={(e) => setEditingCentre((c) => c ? { ...c, specialties: e.target.value } : null)} placeholder="Specialties" style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <button type="button" onClick={() => setEditingCentre(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#334155', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {rejectModal ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', maxWidth: '440px', width: '100%', padding: '24px', boxShadow: 'var(--shadow-lg)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Reject {rejectModal.label}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '12px' }}>
              Provide a reason for rejection (saved in verification notes and activity log).
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., License certificate is illegible or expired"
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.875rem', marginBottom: '16px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setRejectModal(null);
                  setRejectReason('');
                }}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#334155', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#dc2626', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
              >
                Confirm Reject
              </button>
            </div>
          </div>

          {/* Follow-Ups Due Widget */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Follow-Ups Due</h3>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {(
                  [
                    { id: 'pending', label: 'All Pending' },
                    { id: 'due', label: 'Due / Overdue' },
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'completed', label: 'Completed' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setReminderFilter(tab.id);
                      loadReminders(tab.id);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: reminderFilter === tab.id ? '1px solid #7c3aed' : '1px solid #cbd5e1',
                      backgroundColor: reminderFilter === tab.id ? '#f5f3ff' : '#ffffff',
                      color: reminderFilter === tab.id ? '#6d28d9' : '#475569',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            {reminders.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>No follow-up reminders in this view.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                {reminders.map((rem) => (
                  <div
                    key={rem.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: rem.is_overdue ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                      backgroundColor: rem.is_overdue ? '#fef2f2' : '#f8fafc',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f172a' }}>
                        {rem.target_label || `${rem.target_type} #${rem.target_id}`}
                        {rem.is_overdue ? <span style={{ marginLeft: '6px', fontSize: '0.7rem', color: '#b91c1c' }}>OVERDUE</span> : null}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#334155' }}>{rem.note}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        Due: {new Date(rem.due_at).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleReminderComplete(rem)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        border: '1px solid #0d9488',
                        backgroundColor: '#f0fdfa',
                        color: '#0f766e',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {rem.is_completed ? 'Reopen' : 'Mark Complete'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
}
