import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Calendar } from 'lucide-react';
import { Badge, Card } from '../components/ui';

export default function TermsPage(): ReactNode {
  const sections = [
    {
      title: '1. Acceptance of Terms',
      body: 'By accessing or using TheraLink, submitting an inquiry, browsing vacancies, or registering for a Recruitment Partner account, you agree to comply with these Terms and Conditions and applicable laws.',
    },
    {
      title: '2. Recruitment Boundary & Non-Clinical Role',
      body: 'TheraLink acts exclusively as a recruitment and placement coordinator connecting qualified therapists with healthcare organizations, child development centres, schools, and families. TheraLink does not provide clinical therapy, medical advice, diagnosis, or direct patient care.',
    },
    {
      title: '3. Accuracy of Submissions & Credentials',
      body: 'Therapists, clinics, and referral partners are responsible for providing accurate, truthful, and current licensing, employment, and contact information. Credential verification is performed to support placement standards and does not replace employer-level onboarding obligations.',
    },
    {
      title: '4. Recruitment Partner Program Terms',
      body: 'Approved Recruitment Partners receive access to candidate summaries and match request workflows for legitimate hiring purposes only. Unauthorized scraping, redistribution, or commercial resale of candidate information is strictly prohibited.',
    },
    {
      title: '5. Availability & Limitation of Liability',
      body: 'While we work carefully to coordinate quality matches, TheraLink does not guarantee placement outcomes or continuous uninterrupted availability. To the fullest extent permitted by law, TheraLink is not liable for indirect or consequential damages arising from third-party engagements.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <section className="border-b border-border-base pb-6 flex flex-col gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Badge variant="purple" icon={<FileText size={12} />}>
            Terms of Use
          </Badge>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
            <Calendar size={13} />
            Last Updated: December 7, 2026
          </span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900">
          Terms and Conditions
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Please review these terms governing your use of the TheraLink website, placement inquiry workflows, and Recruitment Partner portal.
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
        Need clarification on these terms?{' '}
        <Link to="/contact" className="text-brand-blue font-semibold hover:underline">
          Contact TheraLink
        </Link>
        .
      </p>
    </div>
  );
}
