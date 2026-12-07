import type { ReactNode } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, ChevronDown, RefreshCw, AlertTriangle, Mail } from 'lucide-react';
import { Badge, Card, Button, Alert } from '../components/ui';
import { getFaqs } from '../api/content';
import type { FaqCategory, FaqItem } from '../api/content';

const FAQ_GROUPS: { key: FaqCategory; label: string; description: string; badgeVariant: 'purple' | 'teal' | 'blue' }[] = [
  {
    key: 'therapists',
    label: 'Therapists',
    description: 'Credential verification, placement matching, and joining the talent pool.',
    badgeVariant: 'purple',
  },
  {
    key: 'centres',
    label: 'Child Development Centres',
    description: 'Staffing timelines, clinician vetting, and specialist availability.',
    badgeVariant: 'teal',
  },
  {
    key: 'partners',
    label: 'Referral Partners',
    description: 'Partner subscription access, candidate browsing, and match requests.',
    badgeVariant: 'blue',
  },
];

export default function FaqsPage(): ReactNode {
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFaqs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getFaqs();
      setFaqs(data);
    } catch {
      setError('Unable to load frequently asked questions right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-12">
      <section className="border-b border-border-base pb-8">
        <Badge variant="blue" icon={<HelpCircle size={12} />}>
          Help &amp; Answers
        </Badge>
        <h1 className="font-display text-4xl font-bold text-slate-900 mt-3 mb-3">
          Frequently Asked Questions
        </h1>
        <p className="text-slate-600 max-w-2xl text-base leading-relaxed">
          Explore answers grouped for therapists, child development centres, and recruitment referral partners.
        </p>
      </section>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <RefreshCw className="animate-spin text-brand-blue" size={30} />
          <p className="text-slate-600 text-sm">Loading FAQs...</p>
        </div>
      ) : error ? (
        <div className="max-w-xl mx-auto flex flex-col gap-4">
          <Alert
            variant="error"
            title="Connection Error"
            icon={<AlertTriangle size={20} />}
            description={error}
          />
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={loadFaqs} icon={<RefreshCw size={16} />}>
              Try Again
            </Button>
            <Button variant="primary" onClick={() => navigate('/contact')} icon={<Mail size={16} />}>
              Contact Us
            </Button>
          </div>
        </div>
      ) : faqs.length === 0 ? (
        <Card className="p-10 text-center max-w-xl mx-auto border border-dashed border-slate-200 bg-slate-50/60 rounded-2xl">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
            No FAQs published yet.
          </h2>
          <p className="text-slate-600 text-sm mb-6">
            Have a question about placements, verification, or partnerships? Reach out to our team directly.
          </p>
          <Button variant="primary" onClick={() => navigate('/contact')}>
            Ask a Question
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-10">
          {FAQ_GROUPS.map((group) => {
            const items = faqs.filter((item) => item.category === group.key);
            if (items.length === 0) return null;

            return (
              <section key={group.key} aria-label={group.label} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <Badge variant={group.badgeVariant} className="w-fit">
                    {group.label}
                  </Badge>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {group.label}
                  </h2>
                  <p className="text-sm text-slate-600">{group.description}</p>
                </div>

                <div className="flex flex-col gap-3">
                  {items.map((item) => {
                    const isOpen = Boolean(openIds[item.id]);
                    const panelId = `faq-answer-${item.id}`;
                    return (
                      <Card key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(item.id)}
                          className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                        >
                          <span className="font-semibold text-slate-900 text-base">
                            {item.question}
                          </span>
                          <ChevronDown
                            size={18}
                            className={`text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {isOpen && (
                          <div
                            id={panelId}
                            className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100"
                          >
                            {item.answer}
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
