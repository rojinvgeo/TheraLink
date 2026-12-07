import type { ReactNode } from 'react';
import { Quote } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge, Card } from '../../components/ui';
import type { Testimonial } from '../../api/showcase';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps): ReactNode {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <motion.section
      aria-labelledby="testimonials-heading"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col gap-8 w-full"
    >
      <div className="text-center flex flex-col items-center gap-2">
        <Badge variant="purple" icon={<Quote size={12} />}>
          Community Voices
        </Badge>
        <h2 id="testimonials-heading" className="font-display text-3xl font-bold text-slate-900">
          Trusted by Therapists &amp; Centres
        </h2>
        <p className="text-slate-600 max-w-lg">
          Hear from therapy practitioners and clinic leaders who partner with TheraLink.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {testimonials.map((item) => (
          <Card
            key={item.id}
            className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="flex flex-col gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-accent-purple flex items-center justify-center">
                <Quote size={18} />
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100">
              <div className="font-display font-bold text-sm text-slate-900">{item.name}</div>
              <div className="text-xs text-slate-500">{item.role}</div>
            </div>
          </Card>
        ))}
      </div>
    </motion.section>
  );
}

export default TestimonialsSection;
