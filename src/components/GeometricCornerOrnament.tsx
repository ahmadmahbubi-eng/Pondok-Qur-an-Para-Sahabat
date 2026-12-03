import { motion } from 'motion/react';

interface GeometricCornerOrnamentProps {
  position?: 'top-right' | 'bottom-left';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Modern Geometric Brand Ornament directly inspired by the top-right geometric
 * quarter-circles, semicircles, curved leaves, and blocks on the official PQPS brochures.
 * Used selectively at section corners as a restrained brand signature.
 */
export function GeometricCornerOrnament({
  position = 'top-right',
  size = 'md',
  className = '',
}: GeometricCornerOrnamentProps) {
  const sizeClass =
    size === 'lg'
      ? 'w-36 h-36 sm:w-48 sm:h-48'
      : size === 'sm'
      ? 'w-20 h-20 sm:w-28 sm:h-28'
      : 'w-28 h-28 sm:w-36 sm:h-36';

  const positionClass =
    position === 'bottom-left'
      ? 'bottom-0 left-0 -scale-x-100 -scale-y-100'
      : 'top-0 right-0';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`pointer-events-none select-none absolute ${positionClass} ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 180 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Top-left curved amber arc */}
        <path
          d="M0 0 A60 60 0 0 0 60 60 L60 40 A40 40 0 0 1 20 0 Z"
          fill="#FFB547"
          fillOpacity="0.88"
        />
        {/* Striped quarter-circle block */}
        <path d="M60 0 H120 V60 H60 Z" fill="#126448" fillOpacity="0.55" />
        <path d="M60 60 A60 60 0 0 1 120 0 V60 Z" fill="#FFB547" fillOpacity="0.72" />
        <path
          d="M72 60 A48 48 0 0 1 120 12 M84 60 A36 36 0 0 1 120 24 M96 60 A24 24 0 0 1 120 36"
          stroke="#052E20"
          strokeWidth="1.5"
          strokeOpacity="0.35"
        />

        {/* Top-right turquoise & soft-white semicircle */}
        <path d="M120 0 H180 V60 A60 60 0 0 1 120 0 Z" fill="#00B5B9" fillOpacity="0.82" />
        <circle cx="150" cy="30" r="14" fill="#F2F7F3" fillOpacity="0.9" />

        {/* Middle-right amber quarter circle */}
        <path d="M120 60 H180 V120 A60 60 0 0 1 120 60 Z" fill="#FFB547" fillOpacity="0.85" />

        {/* Abstract curved leaf in turquoise + lime */}
        <path
          d="M60 120 C60 86.86 86.86 60 120 60 C120 93.14 93.14 120 60 120 Z"
          fill="#00B5B9"
          fillOpacity="0.78"
        />
        <path
          d="M84 96 C90 78 104 66 120 60 C114 76 102 90 84 96 Z"
          fill="#C5F65C"
          fillOpacity="0.85"
        />

        {/* Lower-right emerald + soft white quarter accent */}
        <path d="M120 120 H180 A60 60 0 0 1 120 180 Z" fill="#126448" fillOpacity="0.75" />
        <path d="M120 120 H152 A32 32 0 0 1 120 152 Z" fill="#F2F7F3" fillOpacity="0.82" />
      </svg>
    </motion.div>
  );
}
