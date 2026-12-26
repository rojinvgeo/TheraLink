import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useSpring } from 'framer-motion';

interface NumberTickerProps {
  value: number;
  startValue?: number;
  delay?: number;
  suffix?: string;
  className?: string;
}

/**
 * Magic UI-style spring number counter triggered when scrolled into view.
 */
export function NumberTicker({
  value,
  startValue = 0,
  delay = 0,
  suffix = '',
  className,
}: NumberTickerProps): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(startValue);
  const springValue = useSpring(motionValue, { damping: 50, stiffness: 120 });
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  useEffect(() => {
    if (!isInView) return;
    const timer = window.setTimeout(() => {
      motionValue.set(value);
    }, delay * 1000);
    return () => window.clearTimeout(timer);
  }, [isInView, motionValue, value, delay]);

  useEffect(() => {
    return springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = `${Intl.NumberFormat('en-US').format(Math.round(latest))}${suffix}`;
      }
    });
  }, [springValue, suffix]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {Intl.NumberFormat('en-US').format(startValue)}{suffix}
    </span>
  );
}
