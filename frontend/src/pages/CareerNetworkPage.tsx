import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, TrendingUp, ShieldCheck, ArrowRight, Briefcase, MessageSquareHeart } from 'lucide-react';
import { Badge, Card, Button } from '../components/ui';

export default function CareerNetworkPage(): ReactNode {
  const navigate = useNavigate();

  const pillars = [
    {
      icon: <Users size={22} />,
      title: 'Peer Connections & Mentorship',
      description:
        'Connect with fellow speech-language pathologists, occupational therapists, physical therapists, and behavioral specialists across clinical settings.',
    },
    {
      icon: <TrendingUp size={22} />,
      title: 'Long-Term Career Growth',
      description:
        'Move across school, centre-based, and home-health placements with guidance tailored to your clinical goals and preferred caseload.',
    },
    {
      icon: <ShieldCheck size={22} />,
      title: 'Verified Standing & Trust',
      description:
        'Maintain a single verified credential profile with TheraLink so partner centres and hiring teams can fast-track your next role.',
    },
    {
      icon: <MessageSquareHeart size={22} />,
      title: 'Coordinator Check-Ins',
      description:
        'Receive ongoing placement coordination, onboarding support, and timely openings matched to your specialisation.',
    },
  ];

  return (
    <div className="flex flex-col gap-12">
      <section className="border-b border-border-base pb-8">
        <Badge variant="purple" icon={<Users size={12} />}>
          Therapist Community
        </Badge>
        <h1 className="font-display text-4xl font-bold text-slate-900 mt-3 mb-3">
          TheraLink Career Network
        </h1>
        <p className="text-slate-600 max-w-2xl text-base leading-relaxed mb-6">
          Build a lasting therapy career supported by peer connections, verified credentials, and curated placements across clinics, schools, and families.
        </p>
        <div className="flex flex-wrap gap-4">
          <Button
            variant="purple"
            size="lg"
            onClick={() => navigate('/contact?type=therapist')}
            icon={<ArrowRight size={18} />}
            iconPosition="right"
          >
            Join the Career Network
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/vacancies')}
            icon={<Briefcase size={18} />}
          >
            Browse Open Vacancies
          </Button>
        </div>
      </section>

      <section aria-label="Career Network Benefits" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((pillar) => (
          <Card
            key={pillar.title}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 shadow-xs"
          >
            <div className="w-11 h-11 rounded-xl bg-accent-purple-tint text-accent-purple flex items-center justify-center">
              {pillar.icon}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                {pillar.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          </Card>
        ))}
      </section>

      <section className="bg-accent-purple-tint border border-purple-200/60 rounded-2xl p-8 md:p-10 text-center flex flex-col items-center gap-4">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900">
          Ready to grow with the TheraLink Career Network?
        </h2>
        <p className="text-slate-600 max-w-xl text-sm md:text-base leading-relaxed">
          Share your discipline, experience, and location preferences so our placement coordinators can connect you with peer opportunities and verified openings.
        </p>
        <Button
          variant="purple"
          size="lg"
          onClick={() => navigate('/contact?type=therapist')}
          icon={<ArrowRight size={18} />}
          iconPosition="right"
        >
          Join Now
        </Button>
      </section>
    </div>
  );
}
