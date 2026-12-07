import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, RefreshCw, ArrowRight } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui';
import { getPartnerCentres, getTestimonials } from '../api/showcase';
import type { PartnerCentre, Testimonial } from '../api/showcase';
import { PartnerCentresSection } from '../features/showcase/PartnerCentresSection';
import { TestimonialsSection } from '../features/showcase/TestimonialsSection';

export default function PartnerCentresPage(): ReactNode {
  const navigate = useNavigate();
  const [centres, setCentres] = useState<PartnerCentre[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([getPartnerCentres(), getTestimonials()])
      .then(([centresRes, testimonialsRes]) => {
        if (centresRes.status === 'fulfilled') {
          setCentres(centresRes.value);
        }
        if (testimonialsRes.status === 'fulfilled') {
          setTestimonials(testimonialsRes.value);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-12">
      <section style={{ borderBottom: '1px solid var(--color-border-base)', paddingBottom: 'var(--space-8)' }}>
        <Badge variant="teal" icon={<Building2 size={12} />}>Partner Centres</Badge>
        <h1 style={{
          fontSize: '2.5rem',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          marginTop: 'var(--space-2)',
          marginBottom: 'var(--space-2)',
          color: 'var(--color-text-primary)',
        }}>
          Verified Partner Centres
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '650px', lineHeight: '1.5', fontSize: '1.05rem' }}>
          Explore Child Development Centres and healthcare providers partnering with TheraLink to connect with qualified specialists.
        </p>
      </section>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <RefreshCw className="animate-spin text-brand-blue" size={28} />
          <p className="text-sm text-slate-500">Loading partner centres...</p>
        </div>
      ) : centres.length === 0 ? (
        <Card className="p-8 md:p-12 text-center bg-white border border-slate-200 rounded-2xl max-w-2xl mx-auto flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-accent-teal flex items-center justify-center">
            <Building2 size={24} />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Partner centre profiles are being verified.
          </h2>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            Verified Child Development Centres will appear here once published. Interested in partnering with TheraLink for therapy staffing?
          </p>
          <Button
            variant="teal"
            icon={<ArrowRight size={16} />}
            iconPosition="right"
            onClick={() => navigate('/contact?type=organization')}
          >
            Partner With TheraLink
          </Button>
        </Card>
      ) : (
        <PartnerCentresSection centres={centres} showViewAllLink={false} />
      )}

      <TestimonialsSection testimonials={testimonials} />
    </div>
  );
}
