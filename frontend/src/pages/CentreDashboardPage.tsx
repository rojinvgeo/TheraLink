import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Clock,
  AlertTriangle,
  LogOut,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Upload,
  CheckCircle2,
  Briefcase,
  Plus,
  Edit3,
  Trash2,
  XCircle,
  X,
  Search,
  Bookmark,
  Download,
  UserCheck,
  Lock,
  Calendar,
  MessageSquare,
  Star,
  Users,
  Award,
  TrendingUp,
  History,
  CreditCard,
  FileText,
  Headphones,
} from 'lucide-react';
import { Card, Button, Badge, Input, Alert } from '../components/ui';
import {
  getCentreProfile,
  updateCentreProfile,
  logoutCentre,
  getCentreVacancies,
  createCentreVacancy,
  updateCentreVacancy,
  deleteCentreVacancy,
  searchCentreTherapists,
  toggleCentreShortlist,
  downloadCentreTherapistResume,
  getCentreVacancyApplications,
  shortlistCentreApplication,
  shortlistTherapistForVacancy,
  scheduleCentreInterview,
  submitCentreInterviewFeedback,
  selectCentreApplication,
  issueCentreOffer,
  updateCentreOfferStatus,
  getCentreRecruitmentTracking,
  getCentreRecruitmentHistory,
  getCentreBillingOverview,
  initiateCentreSubscriptionRenewal,
  verifyCentrePayment,
  downloadCentreInvoice,
  getCentreRecruitmentRequests,
  createCentreRecruitmentRequest,
  initiatePlatformCheckout,
  verifyPlatformPayment,
} from '../api/centres';
import {
  getUserInvoices,
  downloadUserInvoice,
  type InvoiceItem,
} from '../api/invoices';
import type {
  CentreProfileData,
  CentreVerificationStatus,
  CentreVacancyInput,
  CentreTherapistItem,
  CentreVacancyApplicationItem,
  CentreInterviewItem,
  InterviewMode,
  InterviewOutcome,
  CentreRecruitmentTrackingResponse,
  CentreRecruitmentHistoryItem,
  CentreBillingOverview,
  CentrePaymentRecord,
  CentreRecruitmentRequestItem,
  RecruitmentUrgency,
} from '../api/centres';
import type { Vacancy } from '../features/vacancies/vacancyTypes';

function getVacancyStatusBadge(status?: Vacancy['status']) {
  switch (status) {
    case 'active':
      return { label: 'Active', variant: 'teal' as const };
    case 'closed':
      return { label: 'Closed', variant: 'orange' as const };
    case 'archived':
      return { label: 'Archived', variant: 'purple' as const };
    case 'draft':
    default:
      return { label: 'Draft', variant: 'blue' as const };
  }
}

function getEmploymentTypeLabel(type?: Vacancy['employmentType']) {
  switch (type) {
    case 'full_time':
      return 'Full Time';
    case 'part_time':
      return 'Part Time';
    case 'contract':
      return 'Contract';
    case 'temporary':
      return 'Temporary';
    case 'other':
      return 'Other';
    default:
      return 'Not specified';
  }
}

function getCentreBadgeMeta(status: CentreVerificationStatus) {
  switch (status) {
    case 'verified':
      return { label: 'Verified Centre', variant: 'teal' as const, icon: <ShieldCheck size={13} /> };
    case 'rejected':
      return { label: 'Verification Rejected', variant: 'orange' as const, icon: <AlertTriangle size={13} /> };
    case 'pending':
    default:
      return { label: 'Pending Verification', variant: 'orange' as const, icon: <Clock size={13} /> };
  }
}

export default function CentreDashboardPage(): ReactNode {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CentreProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Editable profile fields
  const [centreName, setCentreName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [specialties, setSpecialties] = useState('');
  const [description, setDescription] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Centre vacancies state
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [vacanciesLoading, setVacanciesLoading] = useState(false);
  const [vacancyError, setVacancyError] = useState<string | null>(null);
  const [vacancySuccess, setVacancySuccess] = useState<string | null>(null);
  const [vacancyModalOpen, setVacancyModalOpen] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | null>(null);
  const [vacancySaving, setVacancySaving] = useState(false);

  // Vacancy modal form state
  const [vacTitle, setVacTitle] = useState('');
  const [vacSlug, setVacSlug] = useState('');
  const [vacStatus, setVacStatus] = useState<CentreVacancyInput['status']>('active');
  const [vacLocation, setVacLocation] = useState('');
  const [vacEmploymentType, setVacEmploymentType] = useState<NonNullable<Vacancy['employmentType']>>('full_time');
  const [vacSpecialisation, setVacSpecialisation] = useState('');
  const [vacSalaryRange, setVacSalaryRange] = useState('');
  const [vacExperienceRequired, setVacExperienceRequired] = useState('');
  const [vacSummary, setVacSummary] = useState('');
  const [vacRequirements, setVacRequirements] = useState('');
  const [vacDescription, setVacDescription] = useState('');
  const [vacFormError, setVacFormError] = useState<string | null>(null);

  // Therapist search & shortlist state
  const [therapists, setTherapists] = useState<CentreTherapistItem[]>([]);
  const [therapistsLoading, setTherapistsLoading] = useState(false);
  const [therapistError, setTherapistError] = useState<string | null>(null);
  const [filterSearch, setFilterSearch] = useState('');
  const [filterSpecialisation, setFilterSpecialisation] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterExperience, setFilterExperience] = useState('');
  const [filterJobType, setFilterJobType] = useState('');
  const [filterShortlistedOnly, setFilterShortlistedOnly] = useState(false);
  const [selectedTherapist, setSelectedTherapist] = useState<CentreTherapistItem | null>(null);
  const [resumeDownloading, setResumeDownloading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState<string | null>(null);
  const [shortlistVacancyId, setShortlistVacancyId] = useState('');

  const [pipelineVacancy, setPipelineVacancy] = useState<Vacancy | null>(null);
  const [pipelineTab, setPipelineTab] = useState<'all' | 'shortlisted'>('all');
  const [applications, setApplications] = useState<CentreVacancyApplicationItem[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [pipelineSuccess, setPipelineSuccess] = useState<string | null>(null);

  const [scheduleModalApp, setScheduleModalApp] = useState<CentreVacancyApplicationItem | null>(null);
  const [schedDateTime, setSchedDateTime] = useState('');
  const [schedMode, setSchedMode] = useState<InterviewMode>('video');
  const [schedLocation, setSchedLocation] = useState('');
  const [schedInstructions, setSchedInstructions] = useState('');
  const [schedSaving, setSchedSaving] = useState(false);
  const [schedError, setSchedError] = useState<string | null>(null);

  const [feedbackModalInterview, setFeedbackModalInterview] = useState<CentreInterviewItem | null>(null);
  const [fbText, setFbText] = useState('');
  const [fbRating, setFbRating] = useState<number>(5);
  const [fbOutcome, setFbOutcome] = useState<Exclude<InterviewOutcome, 'pending'>>('recommended');
  const [fbSaving, setFbSaving] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);

  const [offerModalApp, setOfferModalApp] = useState<CentreVacancyApplicationItem | null>(null);
  const [offerRole, setOfferRole] = useState('');
  const [offerCompensation, setOfferCompensation] = useState('');
  const [offerJoiningDate, setOfferJoiningDate] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [offerSaving, setOfferSaving] = useState(false);
  const [offerError, setOfferError] = useState<string | null>(null);

  const [recruitmentTab, setRecruitmentTab] = useState<'tracking' | 'history'>('tracking');
  const [trackingData, setTrackingData] = useState<CentreRecruitmentTrackingResponse | null>(null);
  const [historyItems, setHistoryItems] = useState<CentreRecruitmentHistoryItem[]>([]);
  const [recruitmentLoading, setRecruitmentLoading] = useState(false);
  const [recruitmentError, setRecruitmentError] = useState<string | null>(null);

  const [billingOverview, setBillingOverview] = useState<CentreBillingOverview | null>(null);
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [billingSuccess, setBillingSuccess] = useState<string | null>(null);
  const [renewingPlan, setRenewingPlan] = useState<'annual' | 'quarterly' | null>(null);
  const [payingTargetId, setPayingTargetId] = useState<string | null>(null);
  const [gstInvoices, setGstInvoices] = useState<InvoiceItem[]>([]);
  const [billingAddressInput, setBillingAddressInput] = useState('');
  const [customerGstinInput, setCustomerGstinInput] = useState('');

  const [recruitmentRequests, setRecruitmentRequests] = useState<CentreRecruitmentRequestItem[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [reqRole, setReqRole] = useState('');
  const [reqUrgency, setReqUrgency] = useState<RecruitmentUrgency>('standard');
  const [reqHeadcount, setReqHeadcount] = useState(1);
  const [reqNotes, setReqNotes] = useState('');
  const [reqSaving, setReqSaving] = useState(false);
  const [reqError, setReqError] = useState<string | null>(null);
  const [reqSuccess, setReqSuccess] = useState<string | null>(null);

  const syncForm = (data: CentreProfileData) => {
    setProfile(data);
    setCentreName(data.centre_name || '');
    setContactPerson(data.contact_person || '');
    setPhoneNumber(data.phone_number || '');
    setLocation(data.location || '');
    setAddress(data.address || '');
    setWebsite(data.website || '');
    setSpecialties(data.specialties || '');
    setDescription(data.description || '');
    setLogoFile(null);
    setLogoPreview(data.logo_url || null);
  };

  useEffect(() => {
    let cancelled = false;
    getCentreProfile()
      .then((data) => {
        if (!cancelled) syncForm(data);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load your centre profile.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!profile?.is_verified) {
      setVacancies([]);
      return;
    }
    let cancelled = false;
    setVacanciesLoading(true);
    setVacancyError(null);
    getCentreVacancies()
      .then((list) => {
        if (!cancelled) setVacancies(list);
      })
      .catch(() => {
        if (!cancelled) setVacancyError('Unable to load your centre vacancies.');
      })
      .finally(() => {
        if (!cancelled) setVacanciesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile?.is_verified]);

  useEffect(() => {
    if (!profile?.is_verified) {
      setTherapists([]);
      return;
    }
    let cancelled = false;
    setTherapistsLoading(true);
    setTherapistError(null);
    searchCentreTherapists()
      .then((list) => {
        if (!cancelled) setTherapists(list);
      })
      .catch(() => {
        if (!cancelled) setTherapistError('Unable to load verified therapists.');
      })
      .finally(() => {
        if (!cancelled) setTherapistsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile?.is_verified]);

  const loadRecruitmentOverview = async () => {
    setRecruitmentLoading(true);
    setRecruitmentError(null);
    try {
      const [tracking, history] = await Promise.all([
        getCentreRecruitmentTracking(),
        getCentreRecruitmentHistory(),
      ]);
      setTrackingData(tracking);
      setHistoryItems(history);
    } catch {
      setRecruitmentError('Unable to load recruitment tracking and history.');
    } finally {
      setRecruitmentLoading(false);
    }
  };

  useEffect(() => {
    if (!profile?.is_verified) {
      setTrackingData(null);
      setHistoryItems([]);
      setRecruitmentRequests([]);
      return;
    }
    loadRecruitmentOverview();
    setRequestsLoading(true);
    getCentreRecruitmentRequests()
      .then((list) => setRecruitmentRequests(list))
      .catch(() => {})
      .finally(() => setRequestsLoading(false));
  }, [profile?.is_verified]);

  useEffect(() => {
    if (!profile) return;
    setBillingLoading(true);
    setBillingError(null);
    Promise.all([
      getCentreBillingOverview(),
      getUserInvoices('centre').catch(() => [] as InvoiceItem[]),
    ])
      .then(([data, invs]) => {
        setBillingOverview(data);
        setGstInvoices(invs);
      })
      .catch(() => setBillingError('Unable to load billing and subscription details.'))
      .finally(() => setBillingLoading(false));
  }, [profile]);

  const handleRenewPlan = async (planCode: 'annual' | 'quarterly') => {
    setRenewingPlan(planCode);
    setBillingError(null);
    setBillingSuccess(null);
    try {
      const order = await initiateCentreSubscriptionRenewal(planCode);
      const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } })
        .Razorpay;

      if (!order.test_mode && order.key_id && RazorpayCtor) {
        await new Promise<void>((resolve, reject) => {
          const rz = new RazorpayCtor({
            key: order.key_id,
            amount: order.amount_paise,
            currency: order.currency,
            name: 'TheraLink',
            description: order.plan_name,
            order_id: order.order_id,
            handler: async (resp: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                await verifyCentrePayment({
                  ...resp,
                  billing_address: billingAddressInput,
                  customer_gstin: customerGstinInput,
                });
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            modal: {
              ondismiss: () => reject(new Error('Payment cancelled.')),
            },
          });
          rz.open();
        });
      } else {
        await verifyCentrePayment({
          razorpay_order_id: order.order_id,
          razorpay_payment_id: `pay_local_${Date.now()}`,
          razorpay_signature: 'local_test_sig',
          billing_address: billingAddressInput,
          customer_gstin: customerGstinInput,
        });
      }

      const [refreshed, invs] = await Promise.all([
        getCentreBillingOverview(),
        getUserInvoices('centre').catch(() => [] as InvoiceItem[]),
      ]);
      setBillingOverview(refreshed);
      setGstInvoices(invs);
      setBillingSuccess(`Subscription activated: ${order.plan_name}.`);
    } catch (err: unknown) {
      setBillingError(err instanceof Error ? err.message : 'Unable to complete subscription renewal.');
    } finally {
      setRenewingPlan(null);
    }
  };

  const handleDownloadInvoice = async (payment: CentrePaymentRecord) => {
    setBillingError(null);
    try {
      await downloadCentreInvoice(payment.id, payment.invoice_number);
    } catch (err: unknown) {
      setBillingError(err instanceof Error ? err.message : 'Unable to download invoice.');
    }
  };

  const executePlatformCheckout = async (order: {
    order_id: string;
    key_id: string;
    amount_paise: number;
    currency: string;
    description: string;
    test_mode: boolean;
  }) => {
    const RazorpayCtor = (
      window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }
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
              await verifyPlatformPayment({
                ...resp,
                billing_address: billingAddressInput,
                customer_gstin: customerGstinInput,
              });
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('Payment cancelled.')),
          },
        });
        rz.open();
      });
    } else {
      await verifyPlatformPayment({
        razorpay_order_id: order.order_id,
        razorpay_payment_id: `pay_local_${Date.now()}`,
        razorpay_signature: 'local_test_sig',
        billing_address: billingAddressInput,
        customer_gstin: customerGstinInput,
      });
    }
    getUserInvoices('centre').then(setGstInvoices).catch(() => {});
  };

  const handleBoostFeaturedVacancy = async (vacancy: Vacancy) => {
    setPayingTargetId(vacancy.id);
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      const order = await initiatePlatformCheckout({
        payment_type: 'featured_job',
        vacancy_id: vacancy.id,
      });
      await executePlatformCheckout(order);
      setVacancies((prev) =>
        prev.map((item) => (item.id === vacancy.id ? { ...item, isFeatured: true } : item))
      );
      setVacancySuccess(`Featured boost activated for "${vacancy.title}".`);
    } catch (err: unknown) {
      setVacancyError(err instanceof Error ? err.message : 'Unable to activate featured job boost.');
    } finally {
      setPayingTargetId(null);
    }
  };

  const handlePayRecruitmentService = async (req: CentreRecruitmentRequestItem) => {
    setPayingTargetId(req.id);
    setReqError(null);
    setReqSuccess(null);
    try {
      const order = await initiatePlatformCheckout({
        payment_type: 'recruitment_service',
        recruitment_request_id: req.id,
      });
      await executePlatformCheckout(order);
      setRecruitmentRequests((prev) =>
        prev.map((item) => (item.id === req.id ? { ...item, is_paid: true } : item))
      );
      setReqSuccess(`Recruitment service payment completed for "${req.role}".`);
    } catch (err: unknown) {
      setReqError(err instanceof Error ? err.message : 'Unable to complete recruitment service payment.');
    } finally {
      setPayingTargetId(null);
    }
  };

  const handleCreateRecruitmentRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!reqRole.trim()) {
      setReqError('Role is required.');
      return;
    }
    setReqSaving(true);
    setReqError(null);
    setReqSuccess(null);
    try {
      const created = await createCentreRecruitmentRequest({
        role: reqRole.trim(),
        urgency: reqUrgency,
        headcount: Math.max(1, reqHeadcount),
        notes: reqNotes.trim(),
      });
      setRecruitmentRequests((prev) => [created, ...prev]);
      setReqRole('');
      setReqUrgency('standard');
      setReqHeadcount(1);
      setReqNotes('');
      setRequestModalOpen(false);
      setReqSuccess(`Recruitment request submitted for "${created.role}".`);
    } catch (err: unknown) {
      setReqError(err instanceof Error ? err.message : 'Unable to submit recruitment request.');
    } finally {
      setReqSaving(false);
    }
  };

  const handleMarkSelected = async (app: CentreVacancyApplicationItem) => {
    setPipelineError(null);
    setPipelineSuccess(null);
    try {
      const updated = await selectCentreApplication(app.id, { selected: true });
      setApplications((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setPipelineSuccess(`${app.therapist_name} marked as Selected.`);
      loadRecruitmentOverview();
    } catch (err: unknown) {
      setPipelineError(err instanceof Error ? err.message : 'Unable to mark candidate as selected.');
    }
  };

  const openOfferModal = (app: CentreVacancyApplicationItem) => {
    setOfferModalApp(app);
    setOfferRole(app.offer_role || app.vacancy_title || '');
    setOfferCompensation(app.offer_compensation || '');
    setOfferJoiningDate(app.joining_date || '');
    setOfferNotes(app.offer_notes || '');
    setOfferError(null);
  };

  const handleIssueOffer = async (e: FormEvent) => {
    e.preventDefault();
    if (!offerModalApp) return;
    if (!offerCompensation.trim()) {
      setOfferError('Compensation details are required.');
      return;
    }
    setOfferSaving(true);
    setOfferError(null);
    setPipelineError(null);
    setPipelineSuccess(null);
    try {
      const updated = await issueCentreOffer(offerModalApp.id, {
        offer_role: offerRole.trim() || undefined,
        offer_compensation: offerCompensation.trim(),
        joining_date: offerJoiningDate || null,
        offer_notes: offerNotes.trim(),
      });
      setApplications((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setPipelineSuccess(`Offer issued to ${offerModalApp.therapist_name}.`);
      setOfferModalApp(null);
      loadRecruitmentOverview();
    } catch (err: unknown) {
      setOfferError(err instanceof Error ? err.message : 'Unable to issue offer.');
    } finally {
      setOfferSaving(false);
    }
  };

  const handleUpdateOfferStatus = async (
    app: CentreVacancyApplicationItem,
    payload: { offer_status?: 'accepted' | 'declined'; joining_status?: 'confirmed' | 'joined' | 'did_not_join' }
  ) => {
    setPipelineError(null);
    setPipelineSuccess(null);
    try {
      const updated = await updateCentreOfferStatus(app.id, payload);
      setApplications((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (payload.joining_status === 'joined') {
        setPipelineSuccess(`${app.therapist_name} marked as Joined.`);
      } else if (payload.offer_status === 'accepted') {
        setPipelineSuccess(`Offer marked Accepted for ${app.therapist_name}.`);
      } else if (payload.offer_status === 'declined') {
        setPipelineSuccess(`Offer marked Declined for ${app.therapist_name}.`);
      }
      loadRecruitmentOverview();
    } catch (err: unknown) {
      setPipelineError(err instanceof Error ? err.message : 'Unable to update offer status.');
    }
  };

  const handleTherapistSearch = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setTherapistsLoading(true);
    setTherapistError(null);
    try {
      const list = await searchCentreTherapists({
        search: filterSearch,
        specialisation: filterSpecialisation,
        location: filterLocation,
        experience_years: filterExperience,
        preferred_job_type: filterJobType,
        shortlisted: filterShortlistedOnly,
      });
      setTherapists(list);
    } catch {
      setTherapistError('Unable to search therapists right now.');
    } finally {
      setTherapistsLoading(false);
    }
  };

  const handleToggleShortlist = async (therapist: CentreTherapistItem) => {
    try {
      const res = await toggleCentreShortlist(therapist.id);
      setTherapists((prev) =>
        prev.map((item) =>
          item.id === therapist.id ? { ...item, is_shortlisted: res.shortlisted } : item
        )
      );
      if (selectedTherapist?.id === therapist.id) {
        setSelectedTherapist({ ...selectedTherapist, is_shortlisted: res.shortlisted });
      }
    } catch {
      setTherapistError('Unable to update shortlist status.');
    }
  };

  const handleDownloadResume = async (therapist: CentreTherapistItem) => {
    setResumeDownloading(true);
    setResumeMessage(null);
    try {
      const safeName = `${therapist.full_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-resume.pdf`;
      await downloadCentreTherapistResume(therapist.id, safeName);
      setResumeMessage('Resume downloaded.');
    } catch (err) {
      setResumeMessage(err instanceof Error ? err.message : 'Unable to download resume.');
    } finally {
      setResumeDownloading(false);
    }
  };

  const openVacancyPipeline = async (vacancy: Vacancy, initialTab: 'all' | 'shortlisted' = 'all') => {
    setPipelineVacancy(vacancy);
    setPipelineTab(initialTab);
    setPipelineError(null);
    setPipelineSuccess(null);
    setApplicationsLoading(true);
    try {
      const list = await getCentreVacancyApplications(vacancy.id);
      setApplications(list);
    } catch (err: unknown) {
      setPipelineError(err instanceof Error ? err.message : 'Unable to load vacancy candidates.');
    } finally {
      setApplicationsLoading(false);
    }
  };

  const handleShortlistApplicant = async (app: CentreVacancyApplicationItem) => {
    setPipelineError(null);
    setPipelineSuccess(null);
    try {
      const updated = await shortlistCentreApplication(app.id);
      setApplications((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setPipelineTab('shortlisted');
      setPipelineSuccess(`${updated.therapist_name} moved to Shortlisted.`);
    } catch (err: unknown) {
      setPipelineError(err instanceof Error ? err.message : 'Unable to shortlist candidate.');
    }
  };

  const handleShortlistTherapistToVacancy = async () => {
    if (!selectedTherapist || !shortlistVacancyId) return;
    setResumeMessage(null);
    try {
      const updated = await shortlistTherapistForVacancy(shortlistVacancyId, selectedTherapist.id);
      setResumeMessage(`${selectedTherapist.full_name} shortlisted for ${updated.vacancy_title}.`);
      setTherapists((prev) =>
        prev.map((item) =>
          item.id === selectedTherapist.id ? { ...item, is_shortlisted: true } : item
        )
      );
      setSelectedTherapist((prev) => (prev ? { ...prev, is_shortlisted: true } : prev));
    } catch (err: unknown) {
      setResumeMessage(err instanceof Error ? err.message : 'Unable to shortlist candidate for vacancy.');
    }
  };

  const openScheduleModal = (app: CentreVacancyApplicationItem) => {
    setScheduleModalApp(app);
    setSchedDateTime('');
    setSchedMode('video');
    setSchedLocation('');
    setSchedInstructions('');
    setSchedError(null);
  };

  const handleScheduleInterview = async (e: FormEvent) => {
    e.preventDefault();
    if (!scheduleModalApp || !schedDateTime) return;
    setSchedSaving(true);
    setSchedError(null);
    try {
      const isoDateTime = new Date(schedDateTime).toISOString();
      const res = await scheduleCentreInterview(scheduleModalApp.id, {
        scheduled_at: isoDateTime,
        mode: schedMode,
        location_or_link: schedLocation.trim(),
        instructions: schedInstructions.trim(),
      });
      setApplications((prev) =>
        prev.map((item) => (item.id === res.application.id ? res.application : item))
      );
      setPipelineSuccess(`Interview scheduled for ${res.application.therapist_name}.`);
      setScheduleModalApp(null);
    } catch (err: unknown) {
      setSchedError(err instanceof Error ? err.message : 'Unable to schedule interview.');
    } finally {
      setSchedSaving(false);
    }
  };

  const openFeedbackModal = (interview: CentreInterviewItem) => {
    setFeedbackModalInterview(interview);
    setFbText(interview.feedback || '');
    setFbRating(interview.rating || 5);
    setFbOutcome(
      interview.outcome && interview.outcome !== 'pending' ? interview.outcome : 'recommended'
    );
    setFbError(null);
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!feedbackModalInterview) return;
    setFbSaving(true);
    setFbError(null);
    try {
      const updatedInterview = await submitCentreInterviewFeedback(feedbackModalInterview.id, {
        feedback: fbText.trim(),
        rating: fbRating,
        outcome: fbOutcome,
      });
      setApplications((prev) =>
        prev.map((app) => ({
          ...app,
          interviews: app.interviews.map((iv) =>
            iv.id === updatedInterview.id ? updatedInterview : iv
          ),
        }))
      );
      setPipelineSuccess('Interview feedback saved to candidate timeline.');
      setFeedbackModalInterview(null);
    } catch (err: unknown) {
      setFbError(err instanceof Error ? err.message : 'Unable to save interview feedback.');
    } finally {
      setFbSaving(false);
    }
  };

  useEffect(() => {
    if (!editingVacancy && vacTitle) {
      const generated = vacTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setVacSlug(generated);
    }
  }, [vacTitle, editingVacancy]);

  const openCreateVacancyModal = () => {
    setEditingVacancy(null);
    setVacTitle('');
    setVacSlug('');
    setVacStatus('active');
    setVacLocation(profile?.location || '');
    setVacEmploymentType('full_time');
    setVacSpecialisation('');
    setVacSalaryRange('');
    setVacExperienceRequired('');
    setVacSummary('');
    setVacRequirements('');
    setVacDescription('');
    setVacFormError(null);
    setVacancyModalOpen(true);
  };

  const openEditVacancyModal = (vacancy: Vacancy) => {
    setEditingVacancy(vacancy);
    setVacTitle(vacancy.title);
    setVacSlug(vacancy.slug);
    setVacStatus(vacancy.status || 'active');
    setVacLocation(vacancy.location || '');
    setVacEmploymentType(vacancy.employmentType || 'full_time');
    setVacSpecialisation(vacancy.specialisation || '');
    setVacSalaryRange(vacancy.salaryRange || '');
    setVacExperienceRequired(vacancy.experienceRequired || '');
    setVacSummary(vacancy.summary || '');
    setVacRequirements(vacancy.requirements || '');
    setVacDescription(vacancy.description || '');
    setVacFormError(null);
    setVacancyModalOpen(true);
  };

  const handleVacancySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setVacFormError(null);
    if (!vacTitle.trim() || !vacSummary.trim()) {
      setVacFormError('Title and summary are required.');
      return;
    }

    const payload: CentreVacancyInput = {
      title: vacTitle.trim(),
      slug: vacSlug.trim() || undefined,
      status: vacStatus,
      location: vacLocation.trim() || undefined,
      employment_type: vacEmploymentType,
      specialisation: vacSpecialisation.trim() || undefined,
      salary_range: vacSalaryRange.trim() || undefined,
      experience_required: vacExperienceRequired.trim() || undefined,
      summary: vacSummary.trim(),
      requirements: vacRequirements.trim() || undefined,
      description: vacDescription.trim() || undefined,
    };

    setVacancySaving(true);
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      if (editingVacancy) {
        const updated = await updateCentreVacancy(editingVacancy.id, payload);
        setVacancies((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
        setVacancySuccess(`Updated "${updated.title}".`);
      } else {
        const created = await createCentreVacancy(payload);
        setVacancies((prev) => [created, ...prev]);
        setVacancySuccess(`Posted "${created.title}".`);
      }
      setVacancyModalOpen(false);
    } catch {
      setVacFormError('Unable to save vacancy. Check that the slug is unique and required fields are valid.');
    } finally {
      setVacancySaving(false);
    }
  };

  const handleToggleCloseVacancy = async (vacancy: Vacancy) => {
    const nextStatus: CentreVacancyInput['status'] = vacancy.status === 'closed' ? 'active' : 'closed';
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      const updated = await updateCentreVacancy(vacancy.id, { status: nextStatus });
      setVacancies((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setVacancySuccess(
        nextStatus === 'closed' ? `Closed "${updated.title}".` : `Reopened "${updated.title}".`
      );
    } catch {
      setVacancyError('Unable to update vacancy status.');
    }
  };

  const handleDeleteVacancy = async (vacancy: Vacancy) => {
    setVacancyError(null);
    setVacancySuccess(null);
    try {
      await deleteCentreVacancy(vacancy.id);
      setVacancies((prev) => prev.filter((v) => v.id !== vacancy.id));
      setVacancySuccess(`Deleted "${vacancy.title}".`);
    } catch {
      setVacancyError('Unable to delete vacancy.');
    }
  };

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(null);
    setSaveError(null);
    try {
      const updated = await updateCentreProfile({
        centre_name: centreName.trim(),
        contact_person: contactPerson.trim(),
        phone_number: phoneNumber.trim(),
        location: location.trim(),
        address: address.trim(),
        website: website.trim(),
        specialties: specialties.trim(),
        description: description.trim(),
        logo: logoFile,
      });
      syncForm(updated);
      setSaveSuccess('Centre profile saved.');
    } catch {
      setSaveError('Unable to save centre profile. Please check your inputs.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutCentre();
    navigate('/centre/login');
  };

  const badgeMeta = getCentreBadgeMeta(profile?.verification_status || 'pending');

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display font-bold text-xl text-slate-900 cursor-pointer"
          >
            Thera<span className="text-brand-blue">Link</span>
          </button>
          <Badge variant="teal" icon={<Building2 size={12} />}>
            Centre Portal
          </Badge>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          icon={<LogOut size={16} />}
        >
          Log Out
        </Button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 flex flex-col gap-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <RefreshCw className="animate-spin text-accent-teal" size={28} />
            <p className="text-sm text-slate-600">Loading your centre dashboard...</p>
          </div>
        ) : error ? (
          <Alert variant="error" title="Error" description={error} />
        ) : profile ? (
          <>
            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt={`${profile.centre_name} logo`}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-slate-50"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400">
                    <Building2 size={26} />
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="font-display text-2xl font-bold text-slate-900">
                      {profile.centre_name}
                    </h1>
                    <Badge variant={badgeMeta.variant} icon={badgeMeta.icon}>
                      {badgeMeta.label}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Mail size={13} />
                      {profile.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone size={13} />
                      {profile.phone_number}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} />
                      {profile.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start md:items-end gap-1.5">
                {profile.is_verified ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-teal">
                    <CheckCircle2 size={15} />
                    <span>Vacancy posting unlocked</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Briefcase size={14} />
                    <span>Vacancy posting unlocks after verification</span>
                  </span>
                )}
                {profile.verification_notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
                    Reviewer Note: {profile.verification_notes}
                  </p>
                )}
              </div>
            </Card>

            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Centre Profile &amp; Branding
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Keep your organisation details, location, and centre logo up to date for therapist verification.
                </p>
              </div>

              {saveSuccess && <Alert variant="success" title="Saved" description={saveSuccess} />}
              {saveError && <Alert variant="error" title="Error" description={saveError} />}

              <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-centre-name" className="text-sm font-semibold text-slate-800">
                      Centre Name
                    </label>
                    <Input
                      id="profile-centre-name"
                      value={centreName}
                      onChange={(e) => setCentreName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-contact-person" className="text-sm font-semibold text-slate-800">
                      Contact Person
                    </label>
                    <Input
                      id="profile-contact-person"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-phone" className="text-sm font-semibold text-slate-800">
                      Phone Number
                    </label>
                    <Input
                      id="profile-phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-location" className="text-sm font-semibold text-slate-800">
                      City / Location
                    </label>
                    <Input
                      id="profile-location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-website" className="text-sm font-semibold text-slate-800">
                      Website
                    </label>
                    <Input
                      id="profile-website"
                      type="url"
                      placeholder="https://yourcentre.in"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-specialties" className="text-sm font-semibold text-slate-800">
                      Clinical Specialties
                    </label>
                    <Input
                      id="profile-specialties"
                      placeholder="Speech Therapy, Occupational Therapy, ABA"
                      value={specialties}
                      onChange={(e) => setSpecialties(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-address" className="text-sm font-semibold text-slate-800">
                    Full Address
                  </label>
                  <Input
                    id="profile-address"
                    placeholder="Street address, landmark, PIN code"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-description" className="text-sm font-semibold text-slate-800">
                    About Your Centre
                  </label>
                  <textarea
                    id="profile-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your centre, multidisciplinary team, and care philosophy..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="profile-logo" className="text-sm font-semibold text-slate-800">
                    Centre Logo (PNG, JPG, WEBP)
                  </label>
                  <div className="flex items-center gap-3 flex-wrap">
                    <label
                      htmlFor="profile-logo"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Upload size={15} />
                      <span>{logoFile ? logoFile.name : profile.logo_name || 'Upload Centre Logo'}</span>
                    </label>
                    <input
                      id="profile-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoChange}
                      className="sr-only"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="teal" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Centre Profile'}
                  </Button>
                </div>
              </form>
            </Card>

            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Manage Vacancies
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Post open therapy roles with salary range, experience, and requirements, or edit and close existing listings.
                  </p>
                </div>
                {profile.is_verified && (
                  <Button
                    type="button"
                    variant="teal"
                    size="sm"
                    icon={<Plus size={16} />}
                    onClick={openCreateVacancyModal}
                  >
                    Post Vacancy
                  </Button>
                )}
              </div>

              {!profile.is_verified ? (
                <Alert
                  variant="info"
                  title="Verification Required"
                  description="Your centre must be verified by TheraLink staff before you can post or manage vacancies."
                />
              ) : (
                <>
                  {vacancySuccess && <Alert variant="success" title="Updated" description={vacancySuccess} />}
                  {vacancyError && <Alert variant="error" title="Error" description={vacancyError} />}

                  {vacanciesLoading ? (
                    <div className="flex items-center gap-2 text-sm text-slate-600 py-4">
                      <RefreshCw className="animate-spin text-accent-teal" size={16} />
                      <span>Loading centre vacancies...</span>
                    </div>
                  ) : vacancies.length === 0 ? (
                    <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                      No vacancies posted yet. Click &ldquo;Post Vacancy&rdquo; to publish your first role.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {vacancies.map((vacancy) => {
                        const statusMeta = getVacancyStatusBadge(vacancy.status);
                        return (
                          <div
                            key={vacancy.id}
                            className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                          >
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-slate-900">{vacancy.title}</h3>
                                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                                {vacancy.isFeatured && <Badge variant="orange">Featured</Badge>}
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                {vacancy.location && <span>{vacancy.location}</span>}
                                <span>{getEmploymentTypeLabel(vacancy.employmentType)}</span>
                                {vacancy.salaryRange && <span>Salary: {vacancy.salaryRange}</span>}
                                {vacancy.experienceRequired && <span>Experience: {vacancy.experienceRequired}</span>}
                              </div>
                              <p className="text-sm text-slate-600 line-clamp-2">{vacancy.summary}</p>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap shrink-0">
                              {!vacancy.isFeatured && (
                                <Button
                                  type="button"
                                  variant="orange"
                                  size="sm"
                                  icon={<Star size={14} />}
                                  disabled={payingTargetId === vacancy.id}
                                  onClick={() => handleBoostFeaturedVacancy(vacancy)}
                                >
                                  {payingTargetId === vacancy.id ? 'Processing...' : 'Boost Featured (₹999)'}
                                </Button>
                              )}
                              <Button
                                type="button"
                                variant="teal"
                                size="sm"
                                icon={<Users size={14} />}
                                onClick={() => openVacancyPipeline(vacancy)}
                              >
                                Candidates
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<Edit3 size={14} />}
                                onClick={() => openEditVacancyModal(vacancy)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<XCircle size={14} />}
                                onClick={() => handleToggleCloseVacancy(vacancy)}
                              >
                                {vacancy.status === 'closed' ? 'Reopen' : 'Close'}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<Trash2 size={14} />}
                                onClick={() => handleDeleteVacancy(vacancy)}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </Card>

            {profile.is_verified && (
              <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Recruitment Tracking &amp; History
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Follow candidate stage counts across open roles or review past closed vacancies and hired outcomes.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={recruitmentTab === 'tracking' ? 'teal' : 'outline'}
                      icon={<TrendingUp size={14} />}
                      onClick={() => setRecruitmentTab('tracking')}
                    >
                      Recruitment Tracking
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={recruitmentTab === 'history' ? 'teal' : 'outline'}
                      icon={<History size={14} />}
                      onClick={() => setRecruitmentTab('history')}
                    >
                      Recruitment History
                    </Button>
                  </div>
                </div>

                {recruitmentError && <Alert variant="error" title="Error" description={recruitmentError} />}

                {recruitmentLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-600 py-4">
                    <RefreshCw className="animate-spin text-accent-teal" size={16} />
                    <span>Loading recruitment overview...</span>
                  </div>
                ) : recruitmentTab === 'tracking' ? (
                  !trackingData || trackingData.vacancies.length === 0 ? (
                    <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                      No open vacancies to track yet.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60">
                          <p className="text-xs text-slate-600">Applied</p>
                          <p className="font-display text-xl font-bold text-slate-900">
                            {trackingData.totals.submitted}
                          </p>
                        </div>
                        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60">
                          <p className="text-xs text-slate-600">Shortlisted</p>
                          <p className="font-display text-xl font-bold text-slate-900">
                            {trackingData.totals.shortlisted}
                          </p>
                        </div>
                        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60">
                          <p className="text-xs text-slate-600">Interviewing</p>
                          <p className="font-display text-xl font-bold text-slate-900">
                            {trackingData.totals.interview_scheduled}
                          </p>
                        </div>
                        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60">
                          <p className="text-xs text-slate-600">Selected</p>
                          <p className="font-display text-xl font-bold text-slate-900">
                            {trackingData.totals.selected}
                          </p>
                        </div>
                        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60">
                          <p className="text-xs text-slate-600">Offered</p>
                          <p className="font-display text-xl font-bold text-slate-900">
                            {trackingData.totals.offer_issued}
                          </p>
                        </div>
                        <div className="border border-slate-200 rounded-xl p-3 bg-teal-50/70">
                          <p className="text-xs text-teal-800">Joined</p>
                          <p className="font-display text-xl font-bold text-teal-900">
                            {trackingData.totals.joined}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        {trackingData.vacancies.map((row) => {
                          const matchedVacancy = vacancies.find((v) => v.id === row.id);
                          return (
                            <div
                              key={row.id}
                              className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                            >
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-semibold text-slate-900">{row.title}</h3>
                                  <Badge variant={row.status === 'active' ? 'teal' : 'blue'}>
                                    {row.status_label}
                                  </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                  <span>Total: {row.counts.total_applicants}</span>
                                  <span>Shortlisted: {row.counts.shortlisted}</span>
                                  <span>Interviews: {row.counts.interview_scheduled}</span>
                                  <span>Selected: {row.counts.selected}</span>
                                  <span>Offered: {row.counts.offer_issued}</span>
                                  <span>Joined: {row.counts.joined}</span>
                                </div>
                              </div>
                              {matchedVacancy && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openVacancyPipeline(matchedVacancy)}
                                >
                                  Open Pipeline
                                </Button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )
                ) : historyItems.length === 0 ? (
                  <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                    No closed or filled vacancies in history yet.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {historyItems.map((item) => (
                      <div
                        key={item.id}
                        className="border border-slate-200 rounded-xl p-4 flex flex-col gap-3 bg-slate-50/40"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-slate-900">{item.title}</h3>
                            <Badge variant={item.status === 'closed' ? 'orange' : 'purple'}>
                              {item.status_label}
                            </Badge>
                            {item.hired_count > 0 && (
                              <Badge variant="teal">{item.hired_count} Hired</Badge>
                            )}
                          </div>
                          {item.location && (
                            <span className="text-xs text-slate-600">{item.location}</span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                          <span>Applicants: {item.total_applicants}</span>
                          <span>Shortlisted: {item.shortlisted_count}</span>
                          <span>Interviewed: {item.interviewed_count}</span>
                          <span>Offers Issued: {item.offered_count}</span>
                        </div>

                        {item.hired_candidates.length > 0 && (
                          <div className="border-t border-slate-200 pt-2.5 flex flex-col gap-1.5">
                            <p className="text-xs font-semibold text-slate-700">Hired Outcome</p>
                            {item.hired_candidates.map((hire) => (
                              <div
                                key={hire.application_id}
                                className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2"
                              >
                                <span className="font-semibold text-slate-900">
                                  {hire.therapist_name}
                                </span>
                                <span className="text-slate-600">{hire.offer_role}</span>
                                {hire.offer_compensation && (
                                  <span className="text-slate-700">{hire.offer_compensation}</span>
                                )}
                                {hire.joining_date && (
                                  <span className="text-slate-600">Joined: {hire.joining_date}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Search Therapists
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Filter verified therapists by specialisation, location, experience, and job type. Resumes are downloadable only with therapist authorisation.
                </p>
              </div>

              {!profile.is_verified ? (
                <Alert
                  variant="info"
                  title="Verification Required"
                  description="Your centre must be verified by TheraLink staff before searching therapists or downloading authorised resumes."
                />
              ) : (
                <>
                  <form onSubmit={handleTherapistSearch} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                      aria-label="Search therapists"
                      placeholder="Keyword, name, or qualification..."
                      value={filterSearch}
                      onChange={(e) => setFilterSearch(e.target.value)}
                    />
                    <Input
                      aria-label="Filter specialisation"
                      placeholder="Specialisation (e.g. Speech Therapy)"
                      value={filterSpecialisation}
                      onChange={(e) => setFilterSpecialisation(e.target.value)}
                    />
                    <Input
                      aria-label="Filter location"
                      placeholder="Location (e.g. Bengaluru)"
                      value={filterLocation}
                      onChange={(e) => setFilterLocation(e.target.value)}
                    />
                    <Input
                      aria-label="Minimum experience years"
                      type="number"
                      min={0}
                      placeholder="Min experience (years)"
                      value={filterExperience}
                      onChange={(e) => setFilterExperience(e.target.value)}
                    />
                    <select
                      aria-label="Filter preferred job type"
                      value={filterJobType}
                      onChange={(e) => setFilterJobType(e.target.value)}
                      className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                    >
                      <option value="">All Job Types</option>
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="temporary">Temporary</option>
                      <option value="other">Other</option>
                    </select>
                    <div className="flex items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filterShortlistedOnly}
                          onChange={(e) => setFilterShortlistedOnly(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        <span>Shortlisted only</span>
                      </label>
                      <Button type="submit" variant="teal" size="sm" icon={<Search size={14} />}>
                        Search
                      </Button>
                    </div>
                  </form>

                  {therapistError && <Alert variant="error" title="Error" description={therapistError} />}

                  {therapistsLoading ? (
                    <div className="flex items-center gap-2 text-sm text-slate-600 py-4">
                      <RefreshCw className="animate-spin text-accent-teal" size={16} />
                      <span>Searching verified therapists...</span>
                    </div>
                  ) : therapists.length === 0 ? (
                    <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                      No verified therapists match your filters.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {therapists.map((therapist) => (
                        <div
                          key={therapist.id}
                          className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-slate-900">{therapist.full_name}</h3>
                              <Badge variant="teal" icon={<UserCheck size={12} />}>
                                Verified
                              </Badge>
                              {therapist.is_shortlisted && (
                                <Badge variant="purple" icon={<Bookmark size={12} />}>
                                  Shortlisted
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                              {therapist.specialisations && <span>{therapist.specialisations}</span>}
                              {therapist.location && <span>{therapist.location}</span>}
                              <span>{therapist.experience_years} yrs exp</span>
                              {therapist.preferred_job_type && (
                                <span>
                                  {getEmploymentTypeLabel(
                                    therapist.preferred_job_type as Vacancy['employmentType']
                                  )}
                                </span>
                              )}
                            </div>
                            {therapist.qualifications && (
                              <p className="text-xs text-slate-600">Qualifications: {therapist.qualifications}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              type="button"
                              variant={therapist.is_shortlisted ? 'teal' : 'outline'}
                              size="sm"
                              icon={<Bookmark size={14} />}
                              onClick={() => handleToggleShortlist(therapist)}
                            >
                              {therapist.is_shortlisted ? 'Shortlisted' : 'Shortlist'}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setResumeMessage(null);
                                setSelectedTherapist(therapist);
                              }}
                            >
                              View Profile
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </Card>

            <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Billing &amp; Subscription
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Manage your centre hiring plan, renew before expiry, and download GST invoices.
                  </p>
                </div>
                <CreditCard className="text-accent-teal shrink-0" size={22} />
              </div>

              {billingSuccess && <Alert variant="success" title="Updated" description={billingSuccess} />}
              {billingError && <Alert variant="error" title="Error" description={billingError} />}

              {billingLoading ? (
                <div className="flex items-center gap-2 text-sm text-slate-600 py-4">
                  <RefreshCw className="animate-spin text-accent-teal" size={16} />
                  <span>Loading subscription and invoices...</span>
                </div>
              ) : billingOverview ? (
                <div className="flex flex-col gap-5">
                  {(billingOverview.subscription.renewal_reminder ||
                    billingOverview.subscription.is_expired) && (
                    <Alert
                      variant="warning"
                      title={
                        billingOverview.subscription.is_expired
                          ? 'Subscription Expired'
                          : 'Renewal Reminder'
                      }
                      description={
                        billingOverview.subscription.is_expired
                          ? 'Your centre subscription has expired. Renew a plan below to keep hiring uninterrupted.'
                          : `Your ${billingOverview.subscription.plan_name} expires in ${billingOverview.subscription.days_remaining ?? 0} days. Renew early to extend your expiry date.`
                      }
                    />
                  )}

                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-900">
                          {billingOverview.subscription.plan_name}
                        </h3>
                        <Badge
                          variant={
                            billingOverview.subscription.is_active &&
                            !billingOverview.subscription.is_expired
                              ? 'teal'
                              : 'orange'
                          }
                        >
                          {billingOverview.subscription.is_active &&
                          !billingOverview.subscription.is_expired
                            ? 'Active'
                            : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span>Base Fee: INR {billingOverview.subscription.amount}</span>
                        {billingOverview.subscription.expiry_date && (
                          <span>
                            Expires:{' '}
                            {new Date(billingOverview.subscription.expiry_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/60 border border-slate-200 rounded-xl p-4">
                    <Input
                      label="Customer GSTIN (Optional)"
                      placeholder="e.g. 29AABCU9603R1ZM"
                      value={customerGstinInput}
                      onChange={(e) => setCustomerGstinInput(e.target.value)}
                    />
                    <Input
                      label="Billing Address (Optional)"
                      placeholder="Registered centre billing address"
                      value={billingAddressInput}
                      onChange={(e) => setBillingAddressInput(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {billingOverview.available_plans.map((plan) => (
                      <div
                        key={plan.plan_code}
                        className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="flex flex-col gap-1">
                          <h4 className="font-semibold text-slate-900">{plan.plan_name}</h4>
                          <p className="text-xs text-slate-600">
                            INR {plan.amount} + INR {plan.gst_amount} GST (18%) ={' '}
                            <strong className="text-slate-900">INR {plan.total_amount}</strong>
                          </p>
                          <p className="text-xs text-slate-500">{plan.duration_days} days access</p>
                        </div>
                        <Button
                          type="button"
                          variant={plan.plan_code === 'annual' ? 'teal' : 'outline'}
                          size="sm"
                          disabled={renewingPlan !== null}
                          onClick={() => handleRenewPlan(plan.plan_code)}
                        >
                          {renewingPlan === plan.plan_code
                            ? 'Processing...'
                            : billingOverview.subscription.is_active
                              ? 'Renew Plan'
                              : 'Activate Plan'}
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold text-slate-800">Payment History &amp; Invoices</h3>
                    {billingOverview.payments.length === 0 ? (
                      <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center text-sm text-slate-600">
                        No payments recorded yet.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {billingOverview.payments.map((payment) => (
                          <div
                            key={payment.id}
                            className="border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-slate-900">
                                  {payment.invoice_number}
                                </span>
                                <Badge variant={payment.status === 'captured' ? 'teal' : 'orange'}>
                                  {payment.status_label}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                <span>{payment.plan_name}</span>
                                <span>Total: INR {payment.total_amount}</span>
                                <span>
                                  {new Date(payment.paid_at || payment.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            {payment.status === 'captured' && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<FileText size={14} />}
                                onClick={() => handleDownloadInvoice(payment)}
                              >
                                Download Invoice
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold text-slate-800">GST Invoices &amp; Receipts (PDF)</h3>
                    {gstInvoices.length === 0 ? (
                      <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center text-sm text-slate-600">
                        No GST invoice PDFs generated yet.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {gstInvoices.map((inv) => (
                          <div
                            key={inv.id}
                            className="border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-slate-900">
                                  {inv.invoice_number}
                                </span>
                                <Badge variant="teal">{inv.receipt_number}</Badge>
                                {inv.customer_gstin && (
                                  <Badge variant="blue">GSTIN: {inv.customer_gstin}</Badge>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                <span>{inv.description}</span>
                                <span>Subtotal: INR {inv.subtotal}</span>
                                <span>GST: INR {inv.gst_amount}</span>
                                <span>Total: INR {inv.total_amount}</span>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              icon={<Download size={14} />}
                              onClick={() => downloadUserInvoice(inv.id, inv.invoice_number, 'centre')}
                            >
                              Download PDF
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </Card>

            {profile.is_verified && (
              <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Assisted Recruitment Requests
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Ask TheraLink&apos;s recruitment team to actively source therapists for urgent or specialised roles.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="teal"
                    size="sm"
                    icon={<Headphones size={15} />}
                    onClick={() => {
                      setReqError(null);
                      setRequestModalOpen(true);
                    }}
                  >
                    Raise Recruitment Request
                  </Button>
                </div>

                {reqSuccess && <Alert variant="success" title="Submitted" description={reqSuccess} />}

                {requestsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-600 py-4">
                    <RefreshCw className="animate-spin text-accent-teal" size={16} />
                    <span>Loading recruitment requests...</span>
                  </div>
                ) : recruitmentRequests.length === 0 ? (
                  <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                    No assisted recruitment requests raised yet.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {recruitmentRequests.map((req) => (
                      <div
                        key={req.id}
                        className="border border-slate-200 rounded-xl p-4 flex flex-col gap-2 bg-slate-50/40"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-slate-900">{req.role}</h3>
                            <Badge variant={req.urgency === 'critical' || req.urgency === 'urgent' ? 'orange' : 'blue'}>
                              {req.urgency_label}
                            </Badge>
                            <Badge variant="teal">{req.status_label}</Badge>
                            {req.is_paid && <Badge variant="teal">Service Paid</Badge>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-700">
                              Headcount: {req.headcount}
                            </span>
                            {!req.is_paid && (
                              <Button
                                type="button"
                                variant="orange"
                                size="sm"
                                icon={<CreditCard size={14} />}
                                disabled={payingTargetId === req.id}
                                onClick={() => handlePayRecruitmentService(req)}
                              >
                                {payingTargetId === req.id ? 'Processing...' : 'Pay Service Fee (₹2,999)'}
                              </Button>
                            )}
                          </div>
                        </div>
                        {req.notes && <p className="text-xs text-slate-600">{req.notes}</p>}
                        {req.admin_notes && (
                          <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-1.5">
                            TheraLink Update: {req.admin_notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </>
        ) : null}
      </main>

      {selectedTherapist && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="therapist-profile-drawer-title"
        >
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto p-6 shadow-2xl flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 id="therapist-profile-drawer-title" className="font-display text-xl font-bold text-slate-900">
                  {selectedTherapist.full_name}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  {selectedTherapist.specialisations || 'Verified Therapy Specialist'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close therapist profile"
                onClick={() => setSelectedTherapist(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-xs text-slate-500">Location</p>
                <p className="font-medium text-slate-900">{selectedTherapist.location || 'Not specified'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-xs text-slate-500">Experience</p>
                <p className="font-medium text-slate-900">{selectedTherapist.experience_years} years</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-xs text-slate-500">Preferred Job Type</p>
                <p className="font-medium text-slate-900">
                  {getEmploymentTypeLabel(selectedTherapist.preferred_job_type as Vacancy['employmentType'])}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-xs text-slate-500">Availability / Notice</p>
                <p className="font-medium text-slate-900">{selectedTherapist.notice_period || 'Not specified'}</p>
              </div>
            </div>

            {selectedTherapist.qualifications && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Qualifications</h3>
                <p className="text-sm text-slate-800 mt-1">{selectedTherapist.qualifications}</p>
              </div>
            )}

            {selectedTherapist.bio && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bio</h3>
                <p className="text-sm text-slate-700 mt-1">{selectedTherapist.bio}</p>
              </div>
            )}

            {selectedTherapist.experience_details && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Experience Details</h3>
                <p className="text-sm text-slate-700 mt-1">{selectedTherapist.experience_details}</p>
              </div>
            )}

            <div className="border-t border-slate-200 pt-4 flex flex-col gap-3">
              {resumeMessage && <Alert variant="info" title="Resume Status" description={resumeMessage} />}

              {!selectedTherapist.resume_authorised ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2">
                  <Lock size={15} className="shrink-0 mt-0.5" />
                  <span>
                    Resume download is locked. Therapist consent or a job application to your centre is required before downloading.
                  </span>
                </div>
              ) : !selectedTherapist.has_resume ? (
                <p className="text-xs text-slate-600">Therapist has not uploaded a resume yet.</p>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <Button
                  type="button"
                  variant={selectedTherapist.is_shortlisted ? 'teal' : 'outline'}
                  size="sm"
                  icon={<Bookmark size={14} />}
                  onClick={() => handleToggleShortlist(selectedTherapist)}
                >
                  {selectedTherapist.is_shortlisted ? 'Shortlisted' : 'Shortlist Candidate'}
                </Button>

                <Button
                  type="button"
                  variant="teal"
                  size="sm"
                  icon={<Download size={14} />}
                  disabled={!selectedTherapist.resume_authorised || !selectedTherapist.has_resume || resumeDownloading}
                  onClick={() => handleDownloadResume(selectedTherapist)}
                >
                  {resumeDownloading ? 'Downloading...' : 'Download Resume'}
                </Button>
              </div>

              {vacancies.length > 0 && (
                <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                  <label htmlFor="shortlist-vacancy-select" className="text-xs font-semibold text-slate-700">
                    Shortlist for a specific vacancy
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      id="shortlist-vacancy-select"
                      value={shortlistVacancyId}
                      onChange={(e) => setShortlistVacancyId(e.target.value)}
                      className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                    >
                      <option value="">Select vacancy...</option>
                      {vacancies.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.title}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!shortlistVacancyId}
                      onClick={handleShortlistTherapistToVacancy}
                    >
                      Shortlist for Role
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {pipelineVacancy && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vacancy-pipeline-title"
        >
          <div className="bg-white w-full max-w-2xl h-full overflow-y-auto p-6 shadow-2xl flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 id="vacancy-pipeline-title" className="font-display text-xl font-bold text-slate-900">
                  {pipelineVacancy.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Review applicants, shortlist candidates, schedule interviews, and record feedback.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close candidates pipeline"
                onClick={() => setPipelineVacancy(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <Button
                type="button"
                size="sm"
                variant={pipelineTab === 'all' ? 'teal' : 'outline'}
                onClick={() => setPipelineTab('all')}
              >
                All Applicants ({applications.length})
              </Button>
              <Button
                type="button"
                size="sm"
                variant={pipelineTab === 'shortlisted' ? 'teal' : 'outline'}
                onClick={() => setPipelineTab('shortlisted')}
              >
                Shortlisted &amp; Interviews (
                {
                  applications.filter((a) =>
                    ['shortlisted', 'interview_scheduled', 'selected', 'offer_issued', 'joined'].includes(
                      a.status
                    )
                  ).length
                }
                )
              </Button>
            </div>

            {pipelineSuccess && <Alert variant="success" title="Updated" description={pipelineSuccess} />}
            {pipelineError && <Alert variant="error" title="Error" description={pipelineError} />}

            {applicationsLoading ? (
              <div className="flex items-center gap-2 text-sm text-slate-600 py-6">
                <RefreshCw className="animate-spin text-accent-teal" size={16} />
                <span>Loading candidates...</span>
              </div>
            ) : (
              (() => {
                const visibleApps =
                  pipelineTab === 'shortlisted'
                    ? applications.filter((a) =>
                        ['shortlisted', 'interview_scheduled', 'selected', 'offer_issued', 'joined'].includes(
                          a.status
                        )
                      )
                    : applications;

                if (visibleApps.length === 0) {
                  return (
                    <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600">
                      {pipelineTab === 'shortlisted'
                        ? 'No shortlisted candidates yet. Shortlist applicants from All Applicants or Search Therapists.'
                        : 'No applications received for this vacancy yet.'}
                    </div>
                  );
                }

                return (
                  <div className="flex flex-col gap-4">
                    {visibleApps.map((app) => {
                      const isShortlistedStage = [
                        'shortlisted',
                        'interview_scheduled',
                        'selected',
                        'offer_issued',
                        'joined',
                      ].includes(app.status);

                      return (
                        <div
                          key={app.id}
                          className="border border-slate-200 rounded-xl p-4 flex flex-col gap-3 bg-slate-50/40"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-slate-900">{app.therapist_name}</h3>
                                <Badge variant={app.status === 'interview_scheduled' ? 'orange' : 'purple'}>
                                  {app.status_label}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                {app.therapist_specialisations && <span>{app.therapist_specialisations}</span>}
                                {app.therapist_location && <span>{app.therapist_location}</span>}
                                <span>{app.therapist_experience_years} yrs exp</span>
                                {app.therapist_qualifications && <span>{app.therapist_qualifications}</span>}
                              </div>
                              {app.cover_note && (
                                <p className="text-xs text-slate-600 mt-1">{app.cover_note}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                              {!isShortlistedStage && app.status !== 'not_selected' && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  icon={<Bookmark size={14} />}
                                  onClick={() => handleShortlistApplicant(app)}
                                >
                                  Shortlist
                                </Button>
                              )}
                              {['shortlisted', 'interview_scheduled'].includes(app.status) && (
                                <>
                                  <Button
                                    type="button"
                                    variant="teal"
                                    size="sm"
                                    icon={<Calendar size={14} />}
                                    onClick={() => openScheduleModal(app)}
                                  >
                                    Schedule Interview
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    icon={<Award size={14} />}
                                    onClick={() => handleMarkSelected(app)}
                                  >
                                    Mark Selected
                                  </Button>
                                </>
                              )}
                              {app.status === 'selected' && (
                                <Button
                                  type="button"
                                  variant="teal"
                                  size="sm"
                                  icon={<Award size={14} />}
                                  onClick={() => openOfferModal(app)}
                                >
                                  Issue Offer
                                </Button>
                              )}
                              {app.status === 'offer_issued' && app.offer_status === 'issued' && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  icon={<Edit3 size={14} />}
                                  onClick={() => openOfferModal(app)}
                                >
                                  Edit Offer
                                </Button>
                              )}
                            </div>
                          </div>

                          {(app.status === 'selected' || app.offer_status !== 'not_issued' || app.status === 'joined') && (
                            <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-semibold text-slate-700">
                                    Offer &amp; Joining
                                  </span>
                                  {app.offer_status !== 'not_issued' && (
                                    <Badge
                                      variant={
                                        app.offer_status === 'accepted'
                                          ? 'teal'
                                          : app.offer_status === 'declined'
                                            ? 'orange'
                                            : 'blue'
                                      }
                                    >
                                      Offer: {app.offer_status_label}
                                    </Badge>
                                  )}
                                  {app.joining_status !== 'not_confirmed' && (
                                    <Badge variant={app.joining_status === 'joined' ? 'teal' : 'purple'}>
                                      {app.joining_status_label}
                                    </Badge>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                  {app.offer_status === 'issued' && (
                                    <>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="teal"
                                        onClick={() =>
                                          handleUpdateOfferStatus(app, { offer_status: 'accepted' })
                                        }
                                      >
                                        Mark Accepted
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          handleUpdateOfferStatus(app, { offer_status: 'declined' })
                                        }
                                      >
                                        Mark Declined
                                      </Button>
                                    </>
                                  )}
                                  {app.offer_status === 'accepted' && app.status !== 'joined' && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="teal"
                                      icon={<CheckCircle2 size={14} />}
                                      onClick={() =>
                                        handleUpdateOfferStatus(app, { joining_status: 'joined' })
                                      }
                                    >
                                      Confirm Joined
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {app.offer_status !== 'not_issued' && (
                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                  {app.offer_role && <span>Role: {app.offer_role}</span>}
                                  {app.offer_compensation && (
                                    <span>Compensation: {app.offer_compensation}</span>
                                  )}
                                  {app.joining_date && <span>Joining Date: {app.joining_date}</span>}
                                  {app.offer_notes && <span>Notes: {app.offer_notes}</span>}
                                </div>
                              )}
                            </div>
                          )}

                          {app.interviews.length > 0 && (
                            <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
                              <p className="text-xs font-semibold text-slate-700">Interview Timeline</p>
                              {app.interviews.map((iv) => (
                                <div
                                  key={iv.id}
                                  className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-2"
                                >
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <div className="flex items-center gap-2 text-xs text-slate-700">
                                      <Calendar size={13} className="text-accent-teal" />
                                      <span className="font-medium">
                                        {new Date(iv.scheduled_at).toLocaleString()}
                                      </span>
                                      <Badge variant="blue">{iv.mode_label}</Badge>
                                      {iv.outcome !== 'pending' && (
                                        <Badge
                                          variant={
                                            iv.outcome === 'recommended'
                                              ? 'teal'
                                              : iv.outcome === 'hold'
                                                ? 'orange'
                                                : 'purple'
                                          }
                                        >
                                          {iv.outcome_label}
                                        </Badge>
                                      )}
                                    </div>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      icon={<MessageSquare size={13} />}
                                      onClick={() => openFeedbackModal(iv)}
                                    >
                                      {iv.feedback ? 'Edit Feedback' : 'Record Feedback'}
                                    </Button>
                                  </div>

                                  {iv.location_or_link && (
                                    <p className="text-xs text-slate-600">
                                      Location / Link: {iv.location_or_link}
                                    </p>
                                  )}
                                  {iv.instructions && (
                                    <p className="text-xs text-slate-600">Notes: {iv.instructions}</p>
                                  )}

                                  {iv.feedback && (
                                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 flex flex-col gap-1">
                                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                                        <Star size={13} className="text-amber-500" />
                                        <span>Rating: {iv.rating ?? '-'}/5</span>
                                        <span>• {iv.outcome_label}</span>
                                      </div>
                                      <p>{iv.feedback}</p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {scheduleModalApp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-interview-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h2 id="schedule-interview-title" className="font-display text-lg font-bold text-slate-900">
                  Schedule Interview
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Candidate: {scheduleModalApp.therapist_name}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close schedule interview modal"
                onClick={() => setScheduleModalApp(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {schedError && <Alert variant="error" title="Error" description={schedError} />}

            <form onSubmit={handleScheduleInterview} className="flex flex-col gap-4 mt-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="interview-datetime" className="text-sm font-semibold text-slate-800">
                  Date &amp; Time
                </label>
                <Input
                  id="interview-datetime"
                  type="datetime-local"
                  value={schedDateTime}
                  onChange={(e) => setSchedDateTime(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="interview-mode" className="text-sm font-semibold text-slate-800">
                  Interview Mode
                </label>
                <select
                  id="interview-mode"
                  value={schedMode}
                  onChange={(e) => setSchedMode(e.target.value as InterviewMode)}
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                >
                  <option value="video">Video Call</option>
                  <option value="in_person">In Person</option>
                  <option value="phone">Phone Call</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="interview-location" className="text-sm font-semibold text-slate-800">
                  Meeting Link or Address
                </label>
                <Input
                  id="interview-location"
                  value={schedLocation}
                  onChange={(e) => setSchedLocation(e.target.value)}
                  placeholder="https://meet.google.com/... or Centre address"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="interview-instructions" className="text-sm font-semibold text-slate-800">
                  Instructions (optional)
                </label>
                <textarea
                  id="interview-instructions"
                  rows={2}
                  value={schedInstructions}
                  onChange={(e) => setSchedInstructions(e.target.value)}
                  placeholder="Any preparation notes for the candidate..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setScheduleModalApp(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal" disabled={schedSaving}>
                  {schedSaving ? 'Scheduling...' : 'Confirm Interview'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {feedbackModalInterview && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="interview-feedback-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h2 id="interview-feedback-title" className="font-display text-lg font-bold text-slate-900">
                  Interview Feedback
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Candidate: {feedbackModalInterview.therapist_name}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close interview feedback modal"
                onClick={() => setFeedbackModalInterview(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {fbError && <Alert variant="error" title="Error" description={fbError} />}

            <form onSubmit={handleFeedbackSubmit} className="flex flex-col gap-4 mt-2">
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-slate-800">Rating (1-5)</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      onClick={() => setFbRating(score)}
                      className={`h-9 w-9 rounded-lg border text-sm font-semibold cursor-pointer ${
                        fbRating === score
                          ? 'bg-accent-teal text-white border-accent-teal'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="interview-outcome" className="text-sm font-semibold text-slate-800">
                  Recommendation
                </label>
                <select
                  id="interview-outcome"
                  value={fbOutcome}
                  onChange={(e) =>
                    setFbOutcome(e.target.value as Exclude<InterviewOutcome, 'pending'>)
                  }
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                >
                  <option value="recommended">Recommended</option>
                  <option value="hold">On Hold</option>
                  <option value="not_recommended">Not Recommended</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="interview-feedback-notes" className="text-sm font-semibold text-slate-800">
                  Feedback Notes
                </label>
                <textarea
                  id="interview-feedback-notes"
                  rows={4}
                  value={fbText}
                  onChange={(e) => setFbText(e.target.value)}
                  placeholder="Clinical strengths, communication, suitability for the role..."
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setFeedbackModalInterview(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal" disabled={fbSaving}>
                  {fbSaving ? 'Saving...' : 'Save Feedback'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {offerModalApp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="issue-offer-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <h2 id="issue-offer-title" className="font-display text-lg font-bold text-slate-900">
                  Offer Details
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Candidate: {offerModalApp.therapist_name}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close offer modal"
                onClick={() => setOfferModalApp(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {offerError && <Alert variant="error" title="Error" description={offerError} />}

            <form onSubmit={handleIssueOffer} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="offer-role" className="text-sm font-semibold text-slate-800">
                  Offer Role
                </label>
                <Input
                  id="offer-role"
                  value={offerRole}
                  onChange={(e) => setOfferRole(e.target.value)}
                  placeholder="e.g. Pediatric Speech Therapist"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="offer-compensation" className="text-sm font-semibold text-slate-800">
                  Compensation
                </label>
                <Input
                  id="offer-compensation"
                  value={offerCompensation}
                  onChange={(e) => setOfferCompensation(e.target.value)}
                  placeholder="e.g. INR 6.5 LPA"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="offer-joining-date" className="text-sm font-semibold text-slate-800">
                  Proposed Joining Date
                </label>
                <Input
                  id="offer-joining-date"
                  type="date"
                  value={offerJoiningDate}
                  onChange={(e) => setOfferJoiningDate(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="offer-notes" className="text-sm font-semibold text-slate-800">
                  Offer Notes (Optional)
                </label>
                <textarea
                  id="offer-notes"
                  rows={3}
                  value={offerNotes}
                  onChange={(e) => setOfferNotes(e.target.value)}
                  placeholder="Probation terms, work hours, relocation support..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOfferModalApp(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal" disabled={offerSaving}>
                  {offerSaving ? 'Sending...' : 'Send Offer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {requestModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recruitment-request-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <h2
                id="recruitment-request-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Raise Recruitment Request
              </h2>
              <button
                type="button"
                aria-label="Close recruitment request modal"
                onClick={() => setRequestModalOpen(false)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {reqError && <Alert variant="error" title="Error" description={reqError} />}

            <form onSubmit={handleCreateRecruitmentRequest} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="req-role" className="text-sm font-semibold text-slate-800">
                  Role Needed
                </label>
                <Input
                  id="req-role"
                  value={reqRole}
                  onChange={(e) => setReqRole(e.target.value)}
                  placeholder="e.g. Senior ABA Therapist"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="req-urgency" className="text-sm font-semibold text-slate-800">
                    Urgency
                  </label>
                  <select
                    id="req-urgency"
                    value={reqUrgency}
                    onChange={(e) => setReqUrgency(e.target.value as RecruitmentUrgency)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  >
                    <option value="standard">Standard</option>
                    <option value="urgent">Urgent</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="req-headcount" className="text-sm font-semibold text-slate-800">
                    Headcount
                  </label>
                  <Input
                    id="req-headcount"
                    type="number"
                    min={1}
                    value={reqHeadcount}
                    onChange={(e) => setReqHeadcount(Number(e.target.value) || 1)}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="req-notes" className="text-sm font-semibold text-slate-800">
                  Notes &amp; Requirements
                </label>
                <textarea
                  id="req-notes"
                  rows={3}
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Qualifications, language preferences, salary budget..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setRequestModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal" disabled={reqSaving}>
                  {reqSaving ? 'Submitting...' : 'Submit Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {vacancyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="centre-vacancy-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <h2 id="centre-vacancy-modal-title" className="font-display text-lg font-bold text-slate-900">
                {editingVacancy ? 'Edit Vacancy' : 'Post New Vacancy'}
              </h2>
              <button
                type="button"
                aria-label="Close vacancy modal"
                onClick={() => setVacancyModalOpen(false)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {vacFormError && <Alert variant="error" title="Error" description={vacFormError} />}

            <form onSubmit={handleVacancySubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-title" className="text-sm font-semibold text-slate-800">
                    Job Title
                  </label>
                  <Input
                    id="vacancy-title"
                    value={vacTitle}
                    onChange={(e) => setVacTitle(e.target.value)}
                    placeholder="Senior Speech Therapist"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-slug" className="text-sm font-semibold text-slate-800">
                    URL Slug
                  </label>
                  <Input
                    id="vacancy-slug"
                    value={vacSlug}
                    onChange={(e) => setVacSlug(e.target.value)}
                    placeholder="senior-speech-therapist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-location" className="text-sm font-semibold text-slate-800">
                    Location
                  </label>
                  <Input
                    id="vacancy-location"
                    value={vacLocation}
                    onChange={(e) => setVacLocation(e.target.value)}
                    placeholder="Bengaluru"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-employment-type" className="text-sm font-semibold text-slate-800">
                    Employment Type
                  </label>
                  <select
                    id="vacancy-employment-type"
                    value={vacEmploymentType}
                    onChange={(e) =>
                      setVacEmploymentType(e.target.value as NonNullable<Vacancy['employmentType']>)
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  >
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="temporary">Temporary</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-status" className="text-sm font-semibold text-slate-800">
                    Status
                  </label>
                  <select
                    id="vacancy-status"
                    value={vacStatus}
                    onChange={(e) => setVacStatus(e.target.value as CentreVacancyInput['status'])}
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-specialisation" className="text-sm font-semibold text-slate-800">
                    Specialisation
                  </label>
                  <Input
                    id="vacancy-specialisation"
                    value={vacSpecialisation}
                    onChange={(e) => setVacSpecialisation(e.target.value)}
                    placeholder="Speech Therapy"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-salary-range" className="text-sm font-semibold text-slate-800">
                    Salary Range
                  </label>
                  <Input
                    id="vacancy-salary-range"
                    value={vacSalaryRange}
                    onChange={(e) => setVacSalaryRange(e.target.value)}
                    placeholder="₹45,000 - ₹65,000 / month"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="vacancy-experience" className="text-sm font-semibold text-slate-800">
                    Experience Required
                  </label>
                  <Input
                    id="vacancy-experience"
                    value={vacExperienceRequired}
                    onChange={(e) => setVacExperienceRequired(e.target.value)}
                    placeholder="2+ years"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancy-summary" className="text-sm font-semibold text-slate-800">
                  Summary
                </label>
                <textarea
                  id="vacancy-summary"
                  rows={2}
                  value={vacSummary}
                  onChange={(e) => setVacSummary(e.target.value)}
                  placeholder="Brief overview of the role..."
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancy-requirements" className="text-sm font-semibold text-slate-800">
                  Job Requirements
                </label>
                <textarea
                  id="vacancy-requirements"
                  rows={3}
                  value={vacRequirements}
                  onChange={(e) => setVacRequirements(e.target.value)}
                  placeholder="Qualifications, RCI registration, clinical skills..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancy-description" className="text-sm font-semibold text-slate-800">
                  Full Description
                </label>
                <textarea
                  id="vacancy-description"
                  rows={3}
                  value={vacDescription}
                  onChange={(e) => setVacDescription(e.target.value)}
                  placeholder="Detailed responsibilities and centre environment..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent-teal/30 focus:border-accent-teal"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setVacancyModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal" disabled={vacancySaving}>
                  {vacancySaving ? 'Saving...' : editingVacancy ? 'Save Changes' : 'Publish Vacancy'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
