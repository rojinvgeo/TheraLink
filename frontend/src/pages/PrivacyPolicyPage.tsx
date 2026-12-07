import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Calendar } from 'lucide-react';
import { Badge, Card } from '../components/ui';

export default function PrivacyPolicyPage(): ReactNode {
  const sections = [
    {
      title: '1. Information We Collect',
      body: 'When you submit an inquiry, apply to join our therapist talent pool, or register as a Recruitment Partner, TheraLink collects the contact and professional details you provide—such as your name, email address, phone number, location, organization or clinic name, discipline, and licensing or placement preferences.',
    },
    {
      title: '2. How We Use Information',
      body: 'We use your information strictly to coordinate therapist placements, verify practitioner credentials and references, respond to staffing or family support inquiries, and administer approved Recruitment Partner subscriptions and match requests.',
    },
    {
      title: '3. Consent & Communication Preferences',
      body: 'Inquiry forms require explicit consent before submission. We respect your selected preferred contact method (email or phone) and only contact you regarding relevant placement coordination, verification steps, or requested support.',
    },
    {
      title: '4. Recruitment Scope & Clinical Boundary',
      body: 'TheraLink operates solely as a therapist recruitment and placement coordination platform. We do not collect patient treatment charts, provide clinical therapy directly, make medical diagnoses, or manage clinical care through this website.',
    },
    {
      title: '5. Data Protection, Retention & Your Rights',
      body: 'We do not sell personal information to third parties. Profile and inquiry data is shared only as needed to facilitate authorized staffing matches. You may request access, correction, or deletion of your records at any time through our Contact page.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <section className="border-b border-border-base pb-6 flex flex-col gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Badge variant="blue" icon={<ShieldCheck size={12} />}>
            Legal &amp; Privacy
          </Badge>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
            <Calendar size={13} />
            Last Updated: December 7, 2026
          </span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900">
          Privacy Policy
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          This Privacy Policy explains how TheraLink collects, uses, protects, and handles personal and professional information across our placement platform.
        </p>
      </section>

      <div className="flex flex-col gap-5">
        {sections.map((section) => (
          <Card key={section.title} className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              {section.title}
            </h2>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed">
              {section.body}
            </p>
          </Card>
        ))}
      </div>

      <p className="text-sm text-slate-600">
        Questions about data handling or consent?{' '}
        <Link to="/contact" className="text-brand-blue font-semibold hover:underline">
          Contact our team
        </Link>
        .
      </p>
    </div>
  );
}
