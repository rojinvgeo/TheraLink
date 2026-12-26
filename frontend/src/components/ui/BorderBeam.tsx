import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface BorderBeamProps {
  colorFrom?: string;
  colorTo?: string;
  duration?: number;
  borderWidth?: number;
  className?: string;
}

/**
 * Magic UI-style animated light beam sweeping along a rounded card border.
 */
export function BorderBeam({
  colorFrom = '#1FA2DF',
  colorTo = '#F5A623',
  duration = 7,
  borderWidth = 1.5,
  className = '',
}: BorderBeamProps): ReactNode {
  return (
    <div
      aria-hidden="true"
      style={{
        padding: `${borderWidth}px`,
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
      className={`pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden ${className}`}
    >
      <motion.div
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: 'linear', duration }}
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, transparent 280deg, ${colorFrom} 320deg, ${colorTo} 355deg, transparent 360deg)`,
        }}
        className="absolute -inset-[100%] aspect-square"
      />
    </div>
  );
}
