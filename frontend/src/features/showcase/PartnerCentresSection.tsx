import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge, Button, Card } from '../../components/ui';
import type { PartnerCentre } from '../../api/showcase';

interface PartnerCentresSectionProps {
  centres: PartnerCentre[];
  showViewAllLink?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function PartnerCentresSection({
  centres,
  showViewAllLink = true,
}: PartnerCentresSectionProps): ReactNode {
  const navigate = useNavigate();

  if (centres.length === 0) {
    return null;
  }

  return (
    <motion.section
      aria-labelledby="partner-centres-heading"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col gap-8 w-full"
    >
      <div className="text-center flex flex-col items-center gap-2">
        <Badge variant="teal" icon={<Building2 size={12} />}>
          Partner Network
        </Badge>
        <h2 id="partner-centres-heading" className="font-display text-3xl font-bold text-slate-900">
          Partner Child Development Centres
        </h2>
        <p className="text-slate-600 max-w-lg">
          Verified clinical centres and care providers hiring qualified therapists through TheraLink.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {centres.map((centre) => (
          <Card
            key={centre.id}
            className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col gap-4 shadow-xs"
          >
            <div className="flex items-center gap-4">
              {centre.logo_url ? (
                <img
                  src={centre.logo_url}
                  alt={`${centre.name} logo`}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-accent-teal font-display font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {getInitials(centre.name)}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base text-slate-900 truncate">
                  {centre.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <MapPin size={12} className="flex-shrink-0" />
                  <span className="truncate">{centre.location}</span>
                </div>
              </div>
            </div>
            {centre.description && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {centre.description}
              </p>
            )}
          </Card>
        ))}
      </div>

      {showViewAllLink && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/partner-centres')}
            icon={<ArrowRight size={16} />}
            iconPosition="right"
          >
            View All Partner Centres
          </Button>
        </div>
      )}
    </motion.section>
  );
}

export default PartnerCentresSection;
