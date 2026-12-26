import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface BlurFadeProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  yOffset?: number;
  inView?: boolean;
}

/**
 * Magic UI-style blur-to-sharp reveal wrapper powered by Framer Motion.
 */
export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.45,
  yOffset = 8,
  inView = true,
}: BlurFadeProps): ReactNode {
  const hidden = { opacity: 0, y: yOffset, filter: 'blur(6px)' };
  const visible = { opacity: 1, y: 0, filter: 'blur(0px)' };

  return (
    <motion.div
      initial={hidden}
      animate={inView ? undefined : visible}
      whileInView={inView ? visible : undefined}
      viewport={inView ? { once: true, amount: 0.2 } : undefined}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
