import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Search, 
  Users, 
  Settings, 
  CreditCard, 
  LogOut, 
  MapPin, 
  Briefcase, 
  UserCheck, 
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
  ChevronRight,
  Copy,
  Check,
  Link2,
  BookOpen,
  ShieldCheck,
  UserPlus,
  Share2,
  ClipboardList,
  RefreshCw,
  Wallet,
  Award,
  LifeBuoy,
  Download
} from 'lucide-react';
import { Card, Button, Input, Alert } from '../components/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getPartnerDashboardOverview, 
  getCandidates, 
  getCandidateRequests, 
  createCandidateRequest, 
  getPartnerProfile, 
  updatePartnerProfile,
  getPartnerVacancies,
  getPartnerReferrals,
  createPartnerReferral,
  getPartnerEarnings,
  createPartnerPayoutRequest,
  getPartnerLeaderboard,
  downloadPartnerCertificate,
  getPartnerSupportTickets,
  createPartnerSupportTicket
} from '../api/partners';
import {
  getUserInvoices,
  downloadUserInvoice,
  renewPartnerSubscription,
  verifyPartnerPlatformPayment,
  type InvoiceItem,
} from '../api/invoices';
import type {
  Candidate,
  CandidateRequest,
  PartnerProfileData,
  PartnerDashboardOverview,
  PartnerShareVacancy,
  TherapistReferralItem,
  PartnerEarningsResponse,
  PartnerLeaderboardResponse,
  PartnerSupportTicketItem
} from '../api/partners';

export default function PartnerDashboardPage(): ReactNode {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'candidates' | 'requests' | 'referrals' | 'tracker' | 'vacancies' | 'earnings' | 'recognition' | 'support' | 'guidelines' | 'subscription' | 'profile'>('overview');
  const [referralSearch, setReferralSearch] = useState('');
  const [referralStageFilter, setReferralStageFilter] = useState('');
  const [isRefreshingReferrals, setIsRefreshingReferrals] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [copiedVacancyId, setCopiedVacancyId] = useState<string | null>(null);
  const [sharedVacancyUrl, setSharedVacancyUrl] = useState<{ id: string; url: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [overview, setOverview] = useState<PartnerDashboardOverview | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [requests, setRequests] = useState<CandidateRequest[]>([]);
  const [profile, setProfile] = useState<PartnerProfileData | null>(null);
  const [vacancies, setVacancies] = useState<PartnerShareVacancy[]>([]);
  const [referrals, setReferrals] = useState<TherapistReferralItem[]>([]);
  const [earnings, setEarnings] = useState<PartnerEarningsResponse | null>(null);
  const [leaderboard, setLeaderboard] = useState<PartnerLeaderboardResponse | null>(null);
  const [supportTickets, setSupportTickets] = useState<PartnerSupportTicketItem[]>([]);
  const [isDownloadingCert, setIsDownloadingCert] = useState(false);

  // Support ticket form state
  const [supportSubject, setSupportSubject] = useState('');
  const [supportCategory, setSupportCategory] = useState<'referrals' | 'payouts' | 'account' | 'other'>('referrals');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportError, setSupportError] = useState<string | null>(null);
  const [supportSuccess, setSupportSuccess] = useState<string | null>(null);
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);
  const [partnerInvoices, setPartnerInvoices] = useState<InvoiceItem[]>([]);
  const [renewingSubscription, setRenewingSubscription] = useState(false);
  const [renewalSuccess, setRenewalSuccess] = useState<string | null>(null);
  const [renewalError, setRenewalError] = useState<string | null>(null);
  const [partnerGstin, setPartnerGstin] = useState('');
  const [partnerBillingAddress, setPartnerBillingAddress] = useState('');

  // Payout Request form state
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank_transfer'>('upi');
  const [payoutDetails, setPayoutDetails] = useState('');
  const [payoutError, setPayoutError] = useState<string | null>(null);
  const [payoutSuccess, setPayoutSuccess] = useState<string | null>(null);
  const [isSubmittingPayout, setIsSubmittingPayout] = useState(false);

  // Refer a Therapist form state
  const [refName, setRefName] = useState('');
  const [refEmail, setRefEmail] = useState('');
  const [refPhone, setRefPhone] = useState('');
  const [refSpecialisation, setRefSpecialisation] = useState('');
  const [refExperience, setRefExperience] = useState('0');
  const [refVacancyId, setRefVacancyId] = useState('');
  const [refResume, setRefResume] = useState<File | null>(null);
  const [refNotes, setRefNotes] = useState('');
  const [refConsent, setRefConsent] = useState(false);
  const [refError, setRefError] = useState<string | null>(null);
  const [refSuccess, setRefSuccess] = useState<string | null>(null);
  const [isSubmittingReferral, setIsSubmittingReferral] = useState(false);

  // Candidates Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [jobRoleFilter, setJobRoleFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');

  // UI States
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [requestNotes, setRequestNotes] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  
  // Profile update UI states
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewData, candidatesData, requestsData, profileData, vacanciesData, referralsData, earningsData, leaderboardData, supportData] = await Promise.all([
        getPartnerDashboardOverview(),
        getCandidates(),
        getCandidateRequests(),
        getPartnerProfile(),
        getPartnerVacancies().catch(() => []),
        getPartnerReferrals().catch(() => []),
        getPartnerEarnings().catch(() => null),
        getPartnerLeaderboard().catch(() => null),
        getPartnerSupportTickets().catch(() => [])
      ]);
      setOverview(overviewData);
      getUserInvoices('partner').then(setPartnerInvoices).catch(() => {});
      setCandidates(candidatesData);
      setRequests(requestsData);
      setProfile(profileData);
      setVacancies(vacanciesData);
      setReferrals(referralsData);
      setEarnings(earningsData);
      setLeaderboard(leaderboardData);
      setSupportTickets(supportData);
    } catch (err: any) {
      setError(err?.detail || err?.message || 'Failed to load dashboard data. Are you logged in?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    document.title = 'Partner Dashboard | TheraLink';
  }, []);

  // Filter candidates on the client to combine search term and backend properties
  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = 
      candidate.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.skills.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.bio?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = jobRoleFilter ? candidate.job_role === jobRoleFilter : true;
    const matchesLocation = locationFilter ? candidate.location === locationFilter : true;
    const matchesExp = experienceFilter ? candidate.experience_years >= parseInt(experienceFilter) : true;

    return matchesSearch && matchesRole && matchesLocation && matchesExp;
  });

  // Unique lists for filters
  const jobRoles = Array.from(new Set(candidates.map(c => c.job_role)));
  const locations = Array.from(new Set(candidates.map(c => c.location)));

  const handleCopyReferralLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Fallback ignored in restricted contexts
    }
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2500);
  };

  const handleCopyVacancyLink = async (vacancy: PartnerShareVacancy) => {
    const url = `${window.location.origin}${vacancy.share_path}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback ignored in restricted contexts
    }
    setSharedVacancyUrl({ id: vacancy.id, url });
    setCopiedVacancyId(vacancy.id);
    setTimeout(() => setCopiedVacancyId(null), 2500);
  };

  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefError(null);
    setRefSuccess(null);

    if (!refName.trim() || !refEmail.trim() || !refPhone.trim()) {
      setRefError('Candidate name, email, and phone number are required.');
      return;
    }
    if (!refConsent) {
      setRefError('Explicit candidate consent is required before submitting a referral.');
      return;
    }

    setIsSubmittingReferral(true);
    try {
      const formData = new FormData();
      formData.append('candidate_name', refName.trim());
      formData.append('candidate_email', refEmail.trim());
      formData.append('candidate_phone', refPhone.trim());
      formData.append('specialisation', refSpecialisation.trim());
      formData.append('experience_years', String(Math.max(0, parseInt(refExperience || '0', 10) || 0)));
      if (refVacancyId) formData.append('vacancy', refVacancyId);
      if (refResume) formData.append('resume', refResume);
      if (refNotes.trim()) formData.append('notes', refNotes.trim());
      formData.append('consent_confirmed', 'true');
      formData.append('consent_proof', 'Partner confirmed explicit candidate consent in portal');

      const created = await createPartnerReferral(formData);
      setReferrals(prev => [created, ...prev]);
      setRefSuccess(`Referral submitted for ${created.candidate_name}.`);
      setRefName('');
      setRefEmail('');
      setRefPhone('');
      setRefSpecialisation('');
      setRefExperience('0');
      setRefVacancyId('');
      setRefResume(null);
      setRefNotes('');
      setRefConsent(false);
    } catch (err: any) {
      const msg =
        err?.consent_confirmed?.[0] ||
        err?.candidate_email?.[0] ||
        err?.detail ||
        err?.message ||
        'Failed to submit referral.';
      setRefError(msg);
    } finally {
      setIsSubmittingReferral(false);
    }
  };

  const handleRefreshReferrals = async () => {
    setIsRefreshingReferrals(true);
    try {
      const data = await getPartnerReferrals();
      setReferrals(data);
    } finally {
      setIsRefreshingReferrals(false);
    }
  };

  const filteredReferrals = referrals.filter(item => {
    const matchesStage = referralStageFilter ? item.status === referralStageFilter : true;
    const q = referralSearch.trim().toLowerCase();
    const matchesSearch = !q || (
      item.candidate_name.toLowerCase().includes(q) ||
      item.candidate_email.toLowerCase().includes(q) ||
      (item.vacancy_title || '').toLowerCase().includes(q) ||
      (item.specialisation || '').toLowerCase().includes(q)
    );
    return matchesStage && matchesSearch;
  });

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutError(null);
    setPayoutSuccess(null);
    const amt = parseFloat(payoutAmount);
    if (isNaN(amt) || amt <= 0) {
      setPayoutError('Please enter a valid payout amount.');
      return;
    }
    if (!payoutDetails.trim()) {
      setPayoutError('Please enter your UPI ID or bank account details.');
      return;
    }
    setIsSubmittingPayout(true);
    try {
      await createPartnerPayoutRequest({
        amount: amt,
        payout_method: payoutMethod,
        payout_details: payoutDetails.trim(),
      });
      const updated = await getPartnerEarnings();
      setEarnings(updated);
      setPayoutSuccess('Payout request submitted successfully.');
      setPayoutAmount('');
      setPayoutDetails('');
      setShowPayoutModal(false);
    } catch (err: any) {
      setPayoutError(err?.amount?.[0] || err?.payout_details?.[0] || err?.detail || 'Failed to submit payout request.');
    } finally {
      setIsSubmittingPayout(false);
    }
  };

  const handleDownloadCertificate = async () => {
    setIsDownloadingCert(true);
    try {
      const blob = await downloadPartnerCertificate();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `TheraLink-Partner-Certificate-${overview?.partner.referral_code || 'Partner'}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloadingCert(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSupportError(null);
    setSupportSuccess(null);
    if (!supportSubject.trim() || !supportMessage.trim()) {
      setSupportError('Subject and message are required.');
      return;
    }
    setIsSubmittingSupport(true);
    try {
      const created = await createPartnerSupportTicket({
        subject: supportSubject.trim(),
        category: supportCategory,
        message: supportMessage.trim(),
      });
      setSupportTickets(prev => [created, ...prev]);
      setSupportSuccess('Support ticket submitted. Our team will respond shortly.');
      setSupportSubject('');
      setSupportMessage('');
    } catch (err: any) {
      setSupportError(err?.detail || err?.message || 'Failed to submit support ticket.');
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  // Log out
  const handleLogout = () => {
    localStorage.removeItem('theralink_partner_token');
    localStorage.removeItem('theralink_partner_email');
    navigate('/partner/login', { replace: true });
  };

  // Submit candidate request
  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate) return;

    setIsSubmittingRequest(true);
    setRequestSuccess(false);
    try {
      await createCandidateRequest(selectedCandidate.id, requestNotes);
      setRequestSuccess(true);
      setRequestNotes('');
      // Reload requests
      const requestsData = await getCandidateRequests();
      setRequests(requestsData);
      // Reload metrics
      const overviewData = await getPartnerDashboardOverview();
      setOverview(overviewData);
      setTimeout(() => {
        setSelectedCandidate(null);
        setRequestSuccess(false);
      }, 2000);
    } catch (err: any) {
      alert(err?.non_field_errors?.[0] || err?.message || 'Failed to request candidate.');
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  // Profile update submit
  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsUpdatingProfile(true);
    setProfileSuccess(false);
    setProfileErrors({});
    try {
      const updated = await updatePartnerProfile(profile);
      setProfile(updated);
      setProfileSuccess(true);
      // Reload overview for welcome name
      const overviewData = await getPartnerDashboardOverview();
      setOverview(overviewData);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      if (err && typeof err === 'object') {
        setProfileErrors(err);
      } else {
        alert('Failed to update profile details.');
      }
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--color-bg-base, #f8fafc)'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '3px solid var(--color-slate-100, #e2e8f0)',
          borderTopColor: 'var(--color-accent-teal, #0d9488)',
          animation: 'spin 1s linear infinite'
        }} />
        <style dangerouslySetInnerHTML={{__html: `@keyframes spin { to { transform: rotate(360deg); } }`}} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md p-6 border border-red-100 text-center">
          <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 font-display">Dashboard Error</h3>
          <p className="text-sm text-slate-600 mt-2 mb-6">{error}</p>
          <Button variant="teal" onClick={fetchData} className="mr-2">Retry</Button>
          <Button variant="outline" onClick={handleLogout}>Log In Again</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-100 flex flex-col shrink-0">
        {/* Branding header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <span className="font-display font-black text-xl text-slate-900">
              Thera<span className="text-brand-blue" style={{ color: 'var(--color-accent-teal, #0d9488)' }}>Link</span>
            </span>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-0.5">
              Partner Console
            </div>
          </div>
        </div>

        {/* User Card */}
        {overview && (
          <div className="p-5 border-b border-slate-50 bg-slate-50/50">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Recruitment Partner</div>
            <div className="font-bold text-slate-800 text-sm mt-1 truncate">{overview.partner.company_name}</div>
            <div className="text-xs text-slate-500 truncate mt-0.5">{overview.partner.name}</div>
          </div>
        )}

        {/* Tab Items */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'overview' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'overview' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>

          <button
            onClick={() => setActiveTab('candidates')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'candidates'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'candidates' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'candidates' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <Users size={18} />
            Browse Candidates
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'requests'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'requests' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'requests' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <UserCheck size={18} />
            My Requests
          </button>

          <button
            onClick={() => setActiveTab('referrals')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'referrals'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'referrals' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'referrals' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <UserPlus size={18} />
            Refer a Therapist
          </button>

          <button
            onClick={() => setActiveTab('tracker')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'tracker'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'tracker' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'tracker' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <ClipboardList size={18} />
            Referred Candidates
          </button>

          <button
            onClick={() => setActiveTab('vacancies')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'vacancies'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'vacancies' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'vacancies' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <Share2 size={18} />
            Share Vacancies
          </button>

          <button
            onClick={() => setActiveTab('earnings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'earnings'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'earnings' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'earnings' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <Wallet size={18} />
            Earnings & Payouts
          </button>

          <button
            onClick={() => setActiveTab('recognition')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'recognition'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-50 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'recognition' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'recognition' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <Award size={18} />
            Recognition & Certificate
          </button>

          <button
            onClick={() => setActiveTab('support')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'support'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'support' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'support' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <LifeBuoy size={18} />
            Partner Support
          </button>

          <button
            onClick={() => setActiveTab('guidelines')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'guidelines'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'guidelines' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'guidelines' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <BookOpen size={18} />
            Programme Guidelines
          </button>

          <button
            onClick={() => setActiveTab('subscription')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'subscription'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'subscription' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'subscription' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <CreditCard size={18} />
            My Subscription
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-teal-50 text-accent-teal'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
            style={{ color: activeTab === 'profile' ? 'var(--color-accent-teal, #0d9488)' : '', backgroundColor: activeTab === 'profile' ? 'rgba(13, 148, 136, 0.08)' : '' }}
          >
            <Settings size={18} />
            Company Profile
          </button>
        </nav>

        {/* Footer Logout */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && overview && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-3xl p-8 shadow-lg relative overflow-hidden">
                <div className="relative z-10 max-w-lg space-y-2">
                  <h1 className="text-3xl font-extrabold font-display leading-tight">
                    Welcome back, {overview.partner.name}!
                  </h1>
                  <p className="text-teal-50/90 text-sm leading-relaxed">
                    Access candidate matching workflows to identify speech, occupational, physical, and behavioral specialists.
                  </p>
                </div>
                <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 hidden lg:block bg-[radial-gradient(circle_at_bottom_right,var(--color-accent-teal),transparent)]" />
              </div>

              {/* Stats Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-white border border-slate-100 shadow-xs flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Match Requests</div>
                    <div className="text-3xl font-extrabold text-slate-900 font-display">{overview.metrics.total_requests}</div>
                  </div>
                  <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-2xl flex items-center justify-center">
                    <Briefcase size={22} />
                  </div>
                </Card>

                <Card className="p-6 bg-white border border-slate-100 shadow-xs flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Approved Matches</div>
                    <div className="text-3xl font-extrabold text-emerald-600 font-display">{overview.metrics.approved_requests}</div>
                  </div>
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <CheckCircle2 size={22} />
                  </div>
                </Card>

                <Card className="p-6 bg-white border border-slate-100 shadow-xs flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Days Remaining</div>
                    <div className="text-3xl font-extrabold text-teal-600 font-display">{overview.subscription.days_remaining}</div>
                  </div>
                  <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center">
                    <Clock size={22} />
                  </div>
                </Card>
              </div>

              {/* Personal Referral ID & Link Card */}
              {overview.partner.referral_code && (() => {
                const referralUrl = `${window.location.origin}${overview.partner.referral_path || `/therapist/register?ref=${overview.partner.referral_code}`}`;
                return (
                  <Card className="p-6 border border-teal-100 bg-teal-50/40 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Link2 size={18} className="text-teal-700" />
                          <h3 className="font-display font-bold text-lg text-slate-900">Your Personal Referral Link</h3>
                          <span
                            data-testid="partner-referral-code"
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200"
                          >
                            {overview.partner.referral_code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Share this link with therapists. Anyone who registers or submits an inquiry through it is automatically credited to your partner account.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveTab('guidelines')}
                        className="shrink-0 flex items-center gap-1.5"
                      >
                        <BookOpen size={14} />
                        Programme Guidelines
                      </Button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        aria-label="Personal Referral Link"
                        value={referralUrl}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-700 select-all"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleCopyReferralLink(referralUrl)}
                        className="flex items-center justify-center gap-1.5 shrink-0"
                      >
                        {copiedReferral ? <Check size={14} /> : <Copy size={14} />}
                        {copiedReferral ? 'Copied!' : 'Copy Link'}
                      </Button>
                    </div>
                  </Card>
                );
              })()}

              {/* Quick Subscription Overview Banner */}
              <Card className="p-6 border border-slate-100 bg-white space-y-4">
                <h3 className="font-display font-bold text-lg text-slate-900">Subscription Status Overview</h3>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{overview.subscription.plan_name}</div>
                    <div className="text-xs text-slate-500 mt-1">₹2,500 active partner tier subscription. Valid until {overview.subscription.expiry_date ? new Date(overview.subscription.expiry_date).toLocaleDateString() : 'N/A'}.</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                      Active Subscription
                    </span>
                    <button 
                      onClick={() => setActiveTab('subscription')}
                      className="text-xs text-accent-teal font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      style={{ color: 'var(--color-accent-teal, #0d9488)' }}
                    >
                      View Details
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* TAB 2: BROWSE CANDIDATES */}
          {activeTab === 'candidates' && (
            <motion.div
              key="candidates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Browse Available Candidates</h2>
                <p className="text-slate-500 text-sm mt-1">Identify qualified clinical specialists and request match coordination support.</p>
              </div>

              {/* Filters Panel */}
              <Card className="p-6 bg-white border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Search input */}
                  <div className="flex-1 relative flex items-center bg-slate-50 border border-slate-100 rounded-xl px-3 focus-within:border-accent-teal transition-all">
                    <Search size={18} className="text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by name, skills, bio..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-transparent border-0 py-2.5 px-2 outline-hidden text-sm"
                    />
                  </div>

                  {/* Job role Select */}
                  <div className="w-full lg:w-48">
                    <select
                      value={jobRoleFilter}
                      onChange={(e) => setJobRoleFilter(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 px-3 outline-hidden text-sm text-slate-600 focus:border-accent-teal"
                    >
                      <option value="">All Job Roles</option>
                      {jobRoles.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>

                  {/* Location Select */}
                  <div className="w-full lg:w-48">
                    <select
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 px-3 outline-hidden text-sm text-slate-600 focus:border-accent-teal"
                    >
                      <option value="">All Locations</option>
                      {locations.map(loc => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>

                  {/* Experience Select */}
                  <div className="w-full lg:w-48">
                    <select
                      value={experienceFilter}
                      onChange={(e) => setExperienceFilter(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 px-3 outline-hidden text-sm text-slate-600 focus:border-accent-teal"
                    >
                      <option value="">Min Experience</option>
                      <option value="2">2+ Years</option>
                      <option value="4">4+ Years</option>
                      <option value="6">6+ Years</option>
                      <option value="8">8+ Years</option>
                    </select>
                  </div>
                </div>
              </Card>

              {/* Candidates Grid */}
              {filteredCandidates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCandidates.map(candidate => (
                    <motion.div
                      key={candidate.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-slate-200 transition-all"
                    >
                      <div className="space-y-4">
                        {/* Name and Role */}
                        <div className="space-y-1">
                          <h4 className="font-display font-bold text-base text-slate-900">
                            {candidate.first_name} {candidate.last_name}
                          </h4>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-teal">
                            <Briefcase size={12} />
                            {candidate.job_role}
                          </span>
                        </div>

                        {/* Location / Experience */}
                        <div className="flex gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={12} />
                            {candidate.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {candidate.experience_years} Years Exp
                          </span>
                        </div>

                        {/* Bio snippet */}
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {candidate.bio || 'No biography text available.'}
                        </p>

                        {/* Skills pills */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {candidate.skills.split(',').slice(0, 3).map((skill, index) => (
                            <span 
                              key={index}
                              className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-50 text-slate-500 border border-slate-100"
                            >
                              {skill.trim()}
                            </span>
                          ))}
                          {candidate.skills.split(',').length > 3 && (
                            <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-50 text-slate-400">
                              +{candidate.skills.split(',').length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Detail CTA Button */}
                      <button
                        onClick={() => setSelectedCandidate(candidate)}
                        className="mt-6 w-full py-2.5 rounded-xl border border-slate-100 text-xs font-bold text-slate-600 bg-slate-50/50 hover:bg-teal-50 hover:border-teal-100 hover:text-accent-teal transition-all cursor-pointer flex items-center justify-center gap-1"
                      >
                        View Profile Details
                        <ChevronRight size={14} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              ) : (
                /* Empty State */
                <Card className="p-12 text-center border border-dashed border-slate-200 bg-white">
                  <Users size={40} className="text-slate-300 mx-auto mb-4" />
                  <h4 className="font-display font-semibold text-slate-800">No Candidates Found</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    We couldn't find matches matching your filter options. Try adjusting filters or search term.
                  </p>
                </Card>
              )}

              {/* Candidate Detail Drawer Modal */}
              {selectedCandidate && (
                <div 
                  className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end"
                  onClick={() => setSelectedCandidate(null)}
                >
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-lg bg-white h-full shadow-2xl overflow-y-auto p-6 md:p-8 flex flex-col justify-between"
                  >
                    <div className="space-y-6">
                      {/* Drawer Header */}
                      <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                        <div>
                          <h3 className="font-display font-bold text-xl text-slate-900">
                            {selectedCandidate.first_name} {selectedCandidate.last_name}
                          </h3>
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-teal mt-1">
                            <Briefcase size={14} />
                            {selectedCandidate.job_role}
                          </span>
                        </div>
                        <button 
                          onClick={() => setSelectedCandidate(null)}
                          className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                        <div className="space-y-0.5">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Location</div>
                          <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                            <MapPin size={12} className="text-slate-400" />
                            {selectedCandidate.location}
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Experience</div>
                          <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                            <Clock size={12} className="text-slate-400" />
                            {selectedCandidate.experience_years} Years
                          </span>
                        </div>
                      </div>

                      {/* Bio */}
                      <div className="space-y-1.5">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Professional Summary</h5>
                        <p className="text-sm text-slate-700 leading-relaxed font-sans">
                          {selectedCandidate.bio || 'No biography details provided.'}
                        </p>
                      </div>

                      {/* Skills */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Skills & Focus Areas</h5>
                        <div className="flex flex-wrap gap-2">
                          {selectedCandidate.skills.split(',').map((skill, index) => (
                            <span 
                              key={index}
                              className="px-3 py-1 text-xs font-bold rounded-lg bg-teal-50 text-accent-teal"
                              style={{ backgroundColor: 'rgba(13, 148, 136, 0.08)', color: 'var(--color-accent-teal, #0d9488)' }}
                            >
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Request match Form */}
                    <div className="border-t border-slate-100 pt-6 mt-6 space-y-4">
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-sm text-slate-900">Request Candidate Match</h4>
                        <p className="text-xs text-slate-500">TheraLink staff will coordinate credentials verification and introduce you.</p>
                      </div>

                      {requestSuccess ? (
                        <Alert 
                          variant="success"
                          title="Request Submitted"
                          description="Match request has been recorded. We will coordinate details shortly."
                        />
                      ) : (
                        <form onSubmit={handleCreateRequest} className="space-y-3">
                          <textarea
                            placeholder="Add request notes (e.g. clinic requirements, speed, specific shift parameters)..."
                            value={requestNotes}
                            onChange={(e) => setRequestNotes(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-3 text-xs outline-hidden focus:border-accent-teal focus:ring-3 focus:ring-accent-teal/15 min-h-[80px]"
                          />
                          <Button
                            variant="teal"
                            type="submit"
                            disabled={isSubmittingRequest}
                            className="w-full py-3 justify-center"
                          >
                            {isSubmittingRequest ? 'Submitting...' : 'Submit Match Request'}
                          </Button>
                        </form>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 3: MY REQUESTS */}
          {activeTab === 'requests' && (
            <motion.div
              key="requests"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">My Triage Requests</h2>
                <p className="text-slate-500 text-sm mt-1">Track coordination requests submitted to TheraLink specialists.</p>
              </div>

              {/* Requests list */}
              {requests.length > 0 ? (
                <Card className="bg-white border border-slate-100 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                          <th className="py-4 px-6">Candidate</th>
                          <th className="py-4 px-6">Job Role</th>
                          <th className="py-4 px-6">Date Requested</th>
                          <th className="py-4 px-6">Notes</th>
                          <th className="py-4 px-6">Status</th>
                        </tr>
                      </thead>
                      <tbody className="text-xs divide-y divide-slate-50">
                        {requests.map(req => (
                          <tr key={req.id} className="hover:bg-slate-50/50">
                            <td className="py-4 px-6 font-bold text-slate-800">
                              {req.candidate_details.first_name} {req.candidate_details.last_name}
                            </td>
                            <td className="py-4 px-6 text-slate-500">
                              {req.candidate_details.job_role}
                            </td>
                            <td className="py-4 px-6 text-slate-500">
                              {new Date(req.created_at).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-6 text-slate-500 max-w-xs truncate">
                              {req.request_notes || '-'}
                            </td>
                            <td className="py-4 px-6">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                req.status === 'approved' 
                                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                                  : req.status === 'rejected'
                                  ? 'bg-red-50 border-red-100 text-red-700'
                                  : 'bg-amber-50 border-amber-100 text-amber-700'
                              }`}>
                                {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              ) : (
                /* Empty state */
                <Card className="p-12 text-center border border-dashed border-slate-200 bg-white">
                  <UserCheck size={40} className="text-slate-300 mx-auto mb-4" />
                  <h4 className="font-display font-semibold text-slate-800">No Match Requests Yet</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    You haven't requested candidate matches yet. Visit "Browse Candidates" to request.
                  </p>
                </Card>
              )}
            </motion.div>
          )}

          {/* TAB 4: MY SUBSCRIPTION */}
          {activeTab === 'subscription' && overview && (
            <motion.div
              key="subscription"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Subscription details</h2>
                <p className="text-slate-500 text-sm mt-1">Manage active partner subscriptions and billing history details.</p>
              </div>

              {/* Active subscription card */}
              <Card className="p-6 md:p-8 bg-white border border-slate-100 shadow-xs space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Plan</span>
                    <h3 className="text-xl font-extrabold text-slate-900 font-display mt-0.5">
                      {overview.subscription.plan_name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                    Active
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                  <div className="space-y-0.5">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Plan Cost</div>
                    <span className="text-sm font-bold text-slate-800">₹{parseFloat(overview.subscription.amount).toLocaleString('en-IN')}.00 INR</span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Term Period</div>
                    <span className="text-sm font-bold text-slate-800">3 Years (36 Months)</span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Expiry Date</div>
                    <span className="text-sm font-bold text-slate-800">
                      {overview.subscription.expiry_date ? new Date(overview.subscription.expiry_date).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Dates display progress */}
                <div className="pt-4 space-y-2">
                  <div className="flex justify-between text-xs text-slate-400 font-bold uppercase">
                    <span>Started: {overview.subscription.start_date ? new Date(overview.subscription.start_date).toLocaleDateString() : 'N/A'}</span>
                    <span>Expires: {overview.subscription.expiry_date ? new Date(overview.subscription.expiry_date).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-accent-teal h-2 transition-all duration-300"
                      style={{ 
                        width: `${Math.min(100, Math.max(0, (overview.subscription.days_remaining / (3 * 365)) * 100))}%`,
                        backgroundColor: 'var(--color-accent-teal, #0d9488)'
                      }}
                    />
                  </div>
                  <div className="text-xs text-slate-500 text-right">{overview.subscription.days_remaining} active days remaining in term.</div>
                </div>

                {/* Renewal & GST details */}
                <div className="border-t border-slate-100 pt-5 space-y-4">
                  {renewalSuccess && <Alert variant="success" title="Subscription Renewed" description={renewalSuccess} />}
                  {renewalError && <Alert variant="error" title="Renewal Error" description={renewalError} />}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Customer GSTIN (Optional)"
                      placeholder="e.g. 29AABCU9603R1ZM"
                      value={partnerGstin}
                      onChange={(e) => setPartnerGstin(e.target.value)}
                    />
                    <Input
                      label="Billing Address (Optional)"
                      placeholder="Registered partner billing address"
                      value={partnerBillingAddress}
                      onChange={(e) => setPartnerBillingAddress(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <p className="text-xs text-slate-500">
                      Renewing extends your expiry date by 3 years (₹2,500 + 18% GST).
                    </p>
                    <Button
                      type="button"
                      disabled={renewingSubscription}
                      onClick={async () => {
                        setRenewingSubscription(true);
                        setRenewalError(null);
                        setRenewalSuccess(null);
                        try {
                          const order = await renewPartnerSubscription();
                          const RazorpayCtor = (
                            window as unknown as {
                              Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
                            }
                          ).Razorpay;
                          if (!order.test_mode && order.key_id && RazorpayCtor) {
                            await new Promise<void>((resolve, reject) => {
                              const rz = new RazorpayCtor({
                                key: order.key_id,
                                amount: order.amount_paise,
                                currency: order.currency,
                                name: 'TheraLink',
                                description: order.description,
                                order_id: order.order_id,
                                handler: async (resp: {
                                  razorpay_order_id: string;
                                  razorpay_payment_id: string;
                                  razorpay_signature: string;
                                }) => {
                                  try {
                                    await verifyPartnerPlatformPayment({
                                      ...resp,
                                      billing_address: partnerBillingAddress,
                                      customer_gstin: partnerGstin,
                                    });
                                    resolve();
                                  } catch (err) {
                                    reject(err);
                                  }
                                },
                                modal: { ondismiss: () => reject(new Error('Payment cancelled.')) },
                              });
                              rz.open();
                            });
                          } else {
                            await verifyPartnerPlatformPayment({
                              razorpay_order_id: order.order_id,
                              razorpay_payment_id: `pay_local_${Date.now()}`,
                              razorpay_signature: 'local_test_sig',
                              billing_address: partnerBillingAddress,
                              customer_gstin: partnerGstin,
                            });
                          }
                          const [refreshedOverview, refreshedInvoices] = await Promise.all([
                            getPartnerDashboardOverview(),
                            getUserInvoices('partner').catch(() => [] as InvoiceItem[]),
                          ]);
                          setOverview(refreshedOverview);
                          setPartnerInvoices(refreshedInvoices);
                          setRenewalSuccess('Partner subscription renewed and GST invoice generated.');
                        } catch (err: unknown) {
                          setRenewalError(
                            err instanceof Error ? err.message : 'Unable to renew subscription.'
                          );
                        } finally {
                          setRenewingSubscription(false);
                        }
                      }}
                    >
                      {renewingSubscription ? 'Renewing...' : 'Renew Subscription'}
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Invoice & Receipt History */}
              <Card className="p-6 border border-slate-100 bg-white space-y-3">
                <h4 className="font-display font-bold text-sm text-slate-900">Invoice &amp; Receipt History</h4>
                {partnerInvoices.length === 0 ? (
                  <p className="text-xs text-slate-500">No invoices generated yet.</p>
                ) : (
                  <div className="space-y-2">
                    {partnerInvoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-900">{inv.invoice_number}</span>
                            <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                              {inv.receipt_number}
                            </span>
                            {inv.customer_gstin && (
                              <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                                GSTIN: {inv.customer_gstin}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 flex flex-wrap gap-3">
                            <span>{inv.description}</span>
                            <span>Subtotal: ₹{inv.subtotal}</span>
                            <span>GST: ₹{inv.gst_amount}</span>
                            <span>Total: ₹{inv.total_amount}</span>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadUserInvoice(inv.id, inv.invoice_number, 'partner')}
                          className="flex items-center gap-1"
                        >
                          <Download size={14} />
                          Download PDF
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Invoicing notes */}
              <Card className="p-6 border border-slate-100 bg-white space-y-3">
                <h4 className="font-display font-bold text-sm text-slate-900">Billing details & Inquiries</h4>
                <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                  For billing receipts, invoice adjustments, custom recruitment contracts, or changing payment credentials, please coordinate directly with the TheraLink support desk.
                </p>
                <div className="pt-2">
                  <Button variant="outline" size="sm" onClick={() => navigate('/contact')} className="flex items-center gap-1">
                    Contact Billing Support
                    <ExternalLink size={12} />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* TAB: REFER A THERAPIST */}
          {activeTab === 'referrals' && (
            <motion.div
              key="referrals"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Refer a Therapist</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Submit a therapist referral for open roles. Explicit candidate consent is mandatory before submission.
                </p>
              </div>

              <Card className="p-6 bg-white border border-slate-100 shadow-xs">
                <form onSubmit={handleReferralSubmit} className="space-y-4">
                  {refError && (
                    <Alert variant="error" description={refError} className="text-sm" />
                  )}
                  {refSuccess && (
                    <Alert variant="success" description={refSuccess} className="text-sm" />
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Therapist Full Name *
                      </label>
                      <Input
                        placeholder="e.g. Dr. Priya Nair"
                        value={refName}
                        onChange={(e) => setRefName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Email Address *
                      </label>
                      <Input
                        type="email"
                        placeholder="priya@example.com"
                        value={refEmail}
                        onChange={(e) => setRefEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Phone Number *
                      </label>
                      <Input
                        placeholder="+91 9876543210"
                        value={refPhone}
                        onChange={(e) => setRefPhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Specialisation
                      </label>
                      <Input
                        placeholder="e.g. Speech-Language Pathology"
                        value={refSpecialisation}
                        onChange={(e) => setRefSpecialisation(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Years of Experience
                      </label>
                      <Input
                        type="number"
                        min={0}
                        value={refExperience}
                        onChange={(e) => setRefExperience(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Target Vacancy (Optional)
                      </label>
                      <select
                        aria-label="Target Vacancy"
                        value={refVacancyId}
                        onChange={(e) => setRefVacancyId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
                      >
                        <option value="">General Talent Pool</option>
                        {vacancies.map(v => (
                          <option key={v.id} value={v.id}>
                            {v.title} ({v.location})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Resume (PDF / DOC, Optional)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setRefResume(e.target.files?.[0] || null)}
                        className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Notes (Optional)
                      </label>
                      <Input
                        placeholder="Availability, notice period, preferred city..."
                        value={refNotes}
                        onChange={(e) => setRefNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl border border-teal-100 bg-teal-50/40 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={refConsent}
                      onChange={(e) => setRefConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600"
                    />
                    <span className="text-xs text-slate-700 leading-relaxed">
                      <strong>Candidate Consent Confirmation *:</strong> I confirm that this therapist has given explicit consent for me to submit their details and resume to Thera-Link for recruitment matching.
                    </span>
                  </label>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={isSubmittingReferral}>
                      {isSubmittingReferral ? 'Submitting...' : 'Submit Referral'}
                    </Button>
                  </div>
                </form>
              </Card>

              {referrals.length > 0 && (
                <Card className="p-6 bg-white border border-slate-100 space-y-3">
                  <h3 className="font-display font-bold text-base text-slate-900">Recent Submitted Referrals</h3>
                  <div className="divide-y divide-slate-100">
                    {referrals.slice(0, 5).map(item => (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div>
                          <div className="font-semibold text-slate-900">{item.candidate_name}</div>
                          <div className="text-xs text-slate-500">
                            {item.candidate_email} {item.vacancy_title ? `• ${item.vacancy_title}` : '• General Pool'}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700">
                          {item.status_label}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </motion.div>
          )}

          {/* TAB: REFERRED CANDIDATES TRACKER */}
          {activeTab === 'tracker' && (
            <motion.div
              key="tracker"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold font-display text-slate-900">Referred Candidates</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Track each referred therapist from submission through shortlisting, interview, selection, and placement.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRefreshReferrals}
                  disabled={isRefreshingReferrals}
                  className="flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw size={14} className={isRefreshingReferrals ? 'animate-spin' : ''} />
                  Refresh
                </Button>
              </div>

              <Card className="p-4 bg-white border border-slate-100 flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    aria-label="Search referred candidates"
                    placeholder="Search by candidate name, email, or vacancy..."
                    value={referralSearch}
                    onChange={(e) => setReferralSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-800"
                  />
                </div>
                <select
                  aria-label="Filter by referral stage"
                  value={referralStageFilter}
                  onChange={(e) => setReferralStageFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
                >
                  <option value="">All Stages</option>
                  <option value="referred">Referred</option>
                  <option value="application_received">Application Received</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interviewing">Interviewing</option>
                  <option value="selected">Selected</option>
                  <option value="placed">Placed</option>
                  <option value="closed">Closed</option>
                </select>
              </Card>

              {filteredReferrals.length === 0 ? (
                <Card className="p-8 text-center text-slate-500 text-sm">
                  No referred candidates match your current filter.
                </Card>
              ) : (
                <Card className="bg-white border border-slate-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5 font-bold">Candidate</th>
                          <th className="px-5 py-3.5 font-bold">Target Vacancy</th>
                          <th className="px-5 py-3.5 font-bold">Referred On</th>
                          <th className="px-5 py-3.5 font-bold">Current Stage</th>
                          <th className="px-5 py-3.5 font-bold">Pipeline Progress</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredReferrals.map(item => {
                          const stages = ['referred', 'application_received', 'shortlisted', 'interviewing', 'selected', 'placed'];
                          const currentIdx = stages.indexOf(item.status);
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/50">
                              <td className="px-5 py-4">
                                <div className="font-semibold text-slate-900">{item.candidate_name}</div>
                                <div className="text-xs text-slate-500">{item.candidate_email}</div>
                              </td>
                              <td className="px-5 py-4 text-slate-700">
                                {item.vacancy_title || 'General Talent Pool'}
                              </td>
                              <td className="px-5 py-4 text-xs text-slate-500">
                                <div>{new Date(item.created_at).toLocaleDateString()}</div>
                                {item.updated_at && (
                                  <div className="text-[11px] text-slate-400">
                                    Updated {new Date(item.updated_at).toLocaleDateString()}
                                  </div>
                                )}
                              </td>
                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                                    item.status === 'placed'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : item.status === 'closed'
                                        ? 'bg-slate-100 text-slate-600'
                                        : 'bg-teal-50 text-teal-700'
                                  }`}
                                >
                                  {item.status_label}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-1" title={item.status_label}>
                                  {stages.map((s, idx) => (
                                    <span
                                      key={s}
                                      className={`h-2 w-5 rounded-full ${
                                        item.status === 'closed'
                                          ? 'bg-slate-200'
                                          : idx <= currentIdx
                                            ? 'bg-teal-500'
                                            : 'bg-slate-200'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </motion.div>
          )}

          {/* TAB: SHARE VACANCIES */}
          {activeTab === 'vacancies' && (
            <motion.div
              key="vacancies"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Share Active Vacancies</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Generate a referral-tagged vacancy URL to share with therapists in your network.
                </p>
              </div>

              {sharedVacancyUrl && (
                <Card className="p-4 border border-teal-200 bg-teal-50/50 space-y-2">
                  <div className="text-xs font-bold text-teal-800 uppercase tracking-wider">
                    Ready-to-Share Vacancy Link
                  </div>
                  <input
                    type="text"
                    readOnly
                    aria-label="Shared Vacancy Link"
                    value={sharedVacancyUrl.url}
                    className="w-full px-3 py-2 rounded-lg border border-teal-200 bg-white text-xs font-mono text-slate-700"
                  />
                </Card>
              )}

              {vacancies.length === 0 ? (
                <Card className="p-8 text-center text-slate-500 text-sm">
                  No active vacancies available right now.
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vacancies.map(vacancy => (
                    <Card key={vacancy.id} className="p-5 bg-white border border-slate-100 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <h3 className="font-display font-bold text-base text-slate-900">{vacancy.title}</h3>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} /> {vacancy.location}
                          </span>
                          {vacancy.salary_range && (
                            <span>• {vacancy.salary_range}</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">{vacancy.summary}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyVacancyLink(vacancy)}
                          className="flex items-center gap-1.5"
                        >
                          {copiedVacancyId === vacancy.id ? <Check size={14} /> : <Share2 size={14} />}
                          {copiedVacancyId === vacancy.id ? 'Copied Link!' : 'Share Vacancy'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setRefVacancyId(vacancy.id);
                            setActiveTab('referrals');
                          }}
                        >
                          Refer Candidate
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* TAB: EARNINGS & PAYOUTS */}
          {activeTab === 'earnings' && (
            <motion.div
              key="earnings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold font-display text-slate-900">Earnings & Payouts</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Track earned referral commissions, eligible balance, and payout transaction history.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    setPayoutError(null);
                    setShowPayoutModal(true);
                  }}
                  disabled={!earnings || parseFloat(earnings.summary.eligible_balance) < parseFloat(earnings.summary.min_payout_threshold)}
                >
                  Request Payout
                </Button>
              </div>

              {payoutSuccess && <Alert variant="success" description={payoutSuccess} className="text-sm" />}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-5 bg-white border border-slate-100">
                  <div className="text-xs font-bold uppercase text-slate-400">Total Earned</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    ₹{parseFloat(earnings?.summary.total_earned || '0').toLocaleString('en-IN')}
                  </div>
                </Card>
                <Card className="p-5 bg-white border border-slate-100">
                  <div className="text-xs font-bold uppercase text-slate-400">Pending Verification</div>
                  <div className="text-2xl font-extrabold text-amber-600 mt-1">
                    ₹{parseFloat(earnings?.summary.pending_verification || '0').toLocaleString('en-IN')}
                  </div>
                </Card>
                <Card className="p-5 bg-white border border-slate-100">
                  <div className="text-xs font-bold uppercase text-slate-400">Eligible for Payout</div>
                  <div className="text-2xl font-extrabold text-teal-600 mt-1">
                    ₹{parseFloat(earnings?.summary.eligible_balance || '0').toLocaleString('en-IN')}
                  </div>
                </Card>
                <Card className="p-5 bg-white border border-slate-100">
                  <div className="text-xs font-bold uppercase text-slate-400">Paid Out</div>
                  <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                    ₹{parseFloat(earnings?.summary.paid_out || '0').toLocaleString('en-IN')}
                  </div>
                </Card>
              </div>

              {showPayoutModal && (
                <Card className="p-6 bg-white border border-teal-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-slate-900">Submit Payout Request</h3>
                    <button
                      type="button"
                      onClick={() => setShowPayoutModal(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  {payoutError && <Alert variant="error" description={payoutError} className="text-sm" />}
                  <form onSubmit={handlePayoutSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Amount (INR) *</label>
                      <Input
                        type="number"
                        min={1000}
                        placeholder="e.g. 2500"
                        value={payoutAmount}
                        onChange={(e) => setPayoutAmount(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Method *</label>
                      <select
                        aria-label="Payout Method"
                        value={payoutMethod}
                        onChange={(e) => setPayoutMethod(e.target.value as 'upi' | 'bank_transfer')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      >
                        <option value="upi">UPI</option>
                        <option value="bank_transfer">Bank Transfer</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">UPI ID / Bank Details *</label>
                      <Input
                        placeholder="partner@upi or A/C + IFSC"
                        value={payoutDetails}
                        onChange={(e) => setPayoutDetails(e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-3 flex justify-end">
                      <Button type="submit" disabled={isSubmittingPayout}>
                        {isSubmittingPayout ? 'Submitting...' : 'Confirm Payout Request'}
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6 bg-white border border-slate-100 space-y-4">
                  <h3 className="font-display font-bold text-base text-slate-900">Commission Ledger</h3>
                  {!earnings || earnings.commissions.length === 0 ? (
                    <p className="text-sm text-slate-500">No commissions earned yet. Commissions appear once a referred therapist is placed.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {earnings.commissions.map(c => (
                        <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <div className="font-semibold text-slate-900">{c.candidate_name}</div>
                            <div className="text-xs text-slate-500">{c.vacancy_title || 'Placement'} • {new Date(c.created_at).toLocaleDateString()}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-slate-900">₹{parseFloat(c.amount).toLocaleString('en-IN')}</div>
                            <span className="text-xs text-teal-700 font-semibold">{c.status_label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <Card className="p-6 bg-white border border-slate-100 space-y-4">
                  <h3 className="font-display font-bold text-base text-slate-900">Payout Transaction History</h3>
                  {!earnings || earnings.payouts.length === 0 ? (
                    <p className="text-sm text-slate-500">No payout requests submitted yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {earnings.payouts.map(p => (
                        <div key={p.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <div className="font-semibold text-slate-900">{p.method_label} • {p.payout_details}</div>
                            <div className="text-xs text-slate-500">{new Date(p.created_at).toLocaleDateString()}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-slate-900">₹{parseFloat(p.amount).toLocaleString('en-IN')}</div>
                            <span className="text-xs text-emerald-700 font-semibold">{p.status_label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </motion.div>
          )}

          {/* TAB: RECOGNITION & CERTIFICATE */}
          {activeTab === 'recognition' && (
            <motion.div
              key="recognition"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold font-display text-slate-900">Recognition & Digital Certificate</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    View your partner tier, leaderboard rank, and download your official Digital Partner Certificate.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={handleDownloadCertificate}
                  disabled={isDownloadingCert}
                  className="flex items-center gap-2 shrink-0"
                >
                  <Download size={16} />
                  {isDownloadingCert ? 'Downloading...' : 'Download Digital Certificate'}
                </Button>
              </div>

              {leaderboard?.current_partner && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-5 bg-white border border-slate-100">
                    <div className="text-xs font-bold uppercase text-slate-400">Your Recognition Tier</div>
                    <div className="text-xl font-extrabold text-teal-700 mt-1">{leaderboard.current_partner.tier}</div>
                  </Card>
                  <Card className="p-5 bg-white border border-slate-100">
                    <div className="text-xs font-bold uppercase text-slate-400">Leaderboard Rank</div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1">#{leaderboard.current_partner.rank}</div>
                  </Card>
                  <Card className="p-5 bg-white border border-slate-100">
                    <div className="text-xs font-bold uppercase text-slate-400">Verified Placements</div>
                    <div className="text-xl font-extrabold text-emerald-600 mt-1">{leaderboard.current_partner.placements_count}</div>
                  </Card>
                </div>
              )}

              <Card className="bg-white border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h3 className="font-display font-bold text-base text-slate-900">Referral Leaderboard</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-bold">Rank</th>
                        <th className="px-5 py-3 font-bold">Partner</th>
                        <th className="px-5 py-3 font-bold">Placements</th>
                        <th className="px-5 py-3 font-bold">Recognition Tier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(leaderboard?.leaderboard || []).map(row => (
                        <tr key={row.rank} className={row.is_current_partner ? 'bg-teal-50/40' : ''}>
                          <td className="px-5 py-3.5 font-bold text-slate-900">#{row.rank}</td>
                          <td className="px-5 py-3.5 font-semibold text-slate-800">
                            {row.display_name} {row.is_current_partner && <span className="text-xs text-teal-700 font-bold">(You)</span>}
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">{row.placements_count}</td>
                          <td className="px-5 py-3.5">
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700">
                              {row.tier}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {/* TAB: PARTNER SUPPORT */}
          {activeTab === 'support' && (
            <motion.div
              key="support"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Partner Support</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Submit a support ticket for referral tracking, commissions, or account assistance.
                </p>
              </div>

              <Card className="p-6 bg-white border border-slate-100">
                <form onSubmit={handleSupportSubmit} className="space-y-4">
                  {supportError && <Alert variant="error" description={supportError} className="text-sm" />}
                  {supportSuccess && <Alert variant="success" description={supportSuccess} className="text-sm" />}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Subject *</label>
                      <Input
                        placeholder="e.g. Question about placement commission"
                        value={supportSubject}
                        onChange={(e) => setSupportSubject(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Category</label>
                      <select
                        aria-label="Support Category"
                        value={supportCategory}
                        onChange={(e) => setSupportCategory(e.target.value as 'referrals' | 'payouts' | 'account' | 'other')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      >
                        <option value="referrals">Referrals</option>
                        <option value="payouts">Commissions & Payouts</option>
                        <option value="account">Account & Subscription</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Message *</label>
                    <textarea
                      rows={3}
                      placeholder="Describe how our partner team can help..."
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={isSubmittingSupport}>
                      {isSubmittingSupport ? 'Submitting...' : 'Submit Support Ticket'}
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="p-6 bg-white border border-slate-100 space-y-4">
                <h3 className="font-display font-bold text-base text-slate-900">Your Support History</h3>
                {supportTickets.length === 0 ? (
                  <p className="text-sm text-slate-500">No support tickets submitted yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {supportTickets.map(ticket => (
                      <div key={ticket.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                        <div>
                          <div className="font-semibold text-slate-900">{ticket.subject}</div>
                          <div className="text-xs text-slate-500">{ticket.category_label} • {new Date(ticket.created_at).toLocaleDateString()}</div>
                          <p className="text-xs text-slate-600 mt-1">{ticket.message}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 shrink-0">
                          {ticket.status_label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* TAB: PROGRAMME GUIDELINES */}
          {activeTab === 'guidelines' && (
            <motion.div
              key="guidelines"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Referral Programme Guidelines</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Plain-English rules covering eligible referrals, candidate consent, commission structure, and payout timelines.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6 bg-white border border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
                    <ShieldCheck size={18} />
                    1. Eligible Referrals
                  </div>
                  <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
                    <li>Qualified Speech-Language Pathologists, Occupational Therapists, Physiotherapists, Psychologists, and Special Educators.</li>
                    <li>Therapists must register via your personal referral link or be submitted with your Referral ID ({overview?.partner.referral_code || 'TLP-XXXXXX'}).</li>
                    <li>Self-referrals or duplicate submissions for already-placed candidates are not eligible.</li>
                  </ul>
                </Card>

                <Card className="p-6 bg-white border border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
                    <UserCheck size={18} />
                    2. Candidate Consent Rules
                  </div>
                  <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
                    <li>Explicit candidate consent is mandatory before sharing resumes, phone numbers, or personal details.</li>
                    <li>Therapists registering directly via your link confirm consent during sign-up.</li>
                    <li>Direct partner-submitted referrals require documented consent confirmation at submission.</li>
                  </ul>
                </Card>

                <Card className="p-6 bg-white border border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
                    <Briefcase size={18} />
                    3. Commission Structure
                  </div>
                  <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
                    <li>Commissions are earned when a referred therapist reaches <strong>Successful Placement</strong> at a partner centre.</li>
                    <li>Standard placement reward is calculated per verified joining as defined in your active Partner Plan.</li>
                    <li>Track every referred candidate's stage from application to placement in your Partner Dashboard.</li>
                  </ul>
                </Card>

                <Card className="p-6 bg-white border border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
                    <Clock size={18} />
                    4. Payout Timelines
                  </div>
                  <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
                    <li>Commissions move from Pending Verification to Eligible once joining is confirmed by the centre.</li>
                    <li>Once your eligible balance meets the minimum threshold, submit a payout request via bank transfer or UPI.</li>
                    <li>Approved payout requests are settled within 7–10 business days.</li>
                  </ul>
                </Card>
              </div>
            </motion.div>
          )}

          {/* TAB 5: PROFILE EDIT */}
          {activeTab === 'profile' && profile && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6 animate-fade-in"
            >
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold font-display text-slate-900">Company & Contact Profile</h2>
                <p className="text-slate-500 text-sm mt-1">Manage partner details and coordinate info records.</p>
              </div>

              {/* Form */}
              <Card className="p-6 md:p-8 bg-white border border-slate-100 shadow-xs">
                <form onSubmit={handleUpdateProfileSubmit} className="space-y-6">
                  
                  {profileSuccess && (
                    <Alert
                      variant="success"
                      title="Success"
                      description="Your profile details have been updated successfully."
                    />
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* First name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">First Name</label>
                      <Input
                        type="text"
                        value={profile.first_name}
                        onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                        error={profileErrors['first_name']}
                        required
                      />
                    </div>

                    {/* Last name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Last Name</label>
                      <Input
                        type="text"
                        value={profile.last_name}
                        onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                        error={profileErrors['last_name']}
                        required
                      />
                    </div>

                    {/* Email (Readonly) */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Registered Email (Disabled)</label>
                      <Input
                        type="email"
                        value={profile.email}
                        readOnly
                        className="bg-slate-50/70 border-slate-100 text-slate-400 cursor-not-allowed"
                      />
                    </div>

                    {/* Phone */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone Number</label>
                      <Input
                        type="text"
                        value={profile.phone_number}
                        onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })}
                        error={profileErrors['phone_number']}
                        required
                      />
                    </div>

                    {/* Company name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Company Name</label>
                      <Input
                        type="text"
                        value={profile.company_name}
                        onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                        error={profileErrors['company_name']}
                        required
                      />
                    </div>

                    {/* Website */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Website Address</label>
                      <Input
                        type="text"
                        value={profile.website}
                        onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                        error={profileErrors['website']}
                        placeholder="https://company.com"
                      />
                    </div>

                    {/* Country */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Country</label>
                      <select
                        value={profile.country}
                        onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-3 px-3 outline-hidden text-sm focus:border-accent-teal"
                      >
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <Button
                      variant="teal"
                      type="submit"
                      disabled={isUpdatingProfile}
                      className="px-6 py-3 shadow-md"
                    >
                      {isUpdatingProfile ? 'Saving Details...' : 'Save Profile Details'}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
