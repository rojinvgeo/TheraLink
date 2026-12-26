import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PageShell } from './components/layout';
import { 
  HomePage, 
  ServicesPage, 
  OrganizationsPage, 
  FamiliesPage, 
  TherapistsPage, 
  AboutPage, 
  ContactPage, 
  VacanciesPage,
  NotFoundPage,
  AdminLoginPage,
  AdminDashboardPage,
  RecruitmentPartnerPlanPage,
  PartnerAuthPage,
  PartnerDashboardPage,
  PartnerCentresPage,
  FaqsPage,
  CareerNetworkPage,
  BlogListPage,
  BlogDetailPage,
  PrivacyPolicyPage,
  TermsPage,
  TherapistAuthPage,
  TherapistDashboardPage,
  CentreAuthPage,
  CentreDashboardPage
} from './pages';
import { Showcase } from './components/ui';
import { PartnerProtectedRoute } from './components/auth/PartnerProtectedRoute';
import { TherapistProtectedRoute } from './components/auth/TherapistProtectedRoute';
import { CentreProtectedRoute } from './components/auth/CentreProtectedRoute';

export default function App(): ReactNode {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<PageShell title="Our Services"><ServicesPage /></PageShell>} />
        <Route path="/for-organizations" element={<PageShell title="For Organizations"><OrganizationsPage /></PageShell>} />
        <Route path="/for-families" element={<PageShell title="For Families"><FamiliesPage /></PageShell>} />
        <Route path="/for-therapists" element={<PageShell title="For Therapists"><TherapistsPage /></PageShell>} />
        <Route path="/vacancies" element={<PageShell title="Active Placements & Openings"><VacanciesPage /></PageShell>} />
        <Route path="/partner-centres" element={<PageShell title="Partner Centres"><PartnerCentresPage /></PageShell>} />
        <Route path="/faqs" element={<PageShell title="Frequently Asked Questions"><FaqsPage /></PageShell>} />
        <Route path="/career-network" element={<PageShell title="Career Network"><CareerNetworkPage /></PageShell>} />
        <Route path="/blog" element={<PageShell title="Blog & Articles"><BlogListPage /></PageShell>} />
        <Route path="/blog/:slug" element={<PageShell title="Article"><BlogDetailPage /></PageShell>} />
        <Route path="/recruitment-partner-plan" element={<PageShell title="Recruitment Partner Program"><RecruitmentPartnerPlanPage /></PageShell>} />
        <Route path="/partner/register" element={<PageShell title="Partner Registration"><PartnerAuthPage initialMode="register" /></PageShell>} />
        <Route path="/partner/login" element={<PageShell title="Partner Sign In"><PartnerAuthPage initialMode="login" /></PageShell>} />
        <Route path="/partner/dashboard" element={
          <PartnerProtectedRoute>
            <PartnerDashboardPage />
          </PartnerProtectedRoute>
        } />
        <Route path="/therapist/register" element={<PageShell title="Therapist Registration"><TherapistAuthPage initialMode="register" /></PageShell>} />
        <Route path="/therapist/login" element={<PageShell title="Therapist Sign In"><TherapistAuthPage initialMode="login" /></PageShell>} />
        <Route path="/therapist/dashboard" element={
          <TherapistProtectedRoute>
            <TherapistDashboardPage />
          </TherapistProtectedRoute>
        } />
        <Route path="/centre/register" element={<PageShell title="Centre Registration"><CentreAuthPage initialMode="register" /></PageShell>} />
        <Route path="/centre/login" element={<PageShell title="Centre Sign In"><CentreAuthPage initialMode="login" /></PageShell>} />
        <Route path="/centre/dashboard" element={
          <CentreProtectedRoute>
            <CentreDashboardPage />
          </CentreProtectedRoute>
        } />
        <Route path="/about" element={<PageShell title="About Us"><AboutPage /></PageShell>} />
        <Route path="/contact" element={<PageShell title="Contact & Inquiry"><ContactPage /></PageShell>} />
        <Route path="/privacy-policy" element={<PageShell title="Privacy Policy"><PrivacyPolicyPage /></PageShell>} />
        <Route path="/terms-and-conditions" element={<PageShell title="Terms and Conditions"><TermsPage /></PageShell>} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/showcase" element={<Showcase />} />
        <Route path="*" element={<PageShell title="404 Page Not Found"><NotFoundPage /></PageShell>} />
      </Routes>
    </BrowserRouter>
    </MotionConfig>
  );
}
