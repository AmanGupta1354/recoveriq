import { motion } from 'framer-motion';

export function GlassCard({ children, className = '', hover = false, onClick, ...props }) {
  const Component = hover || onClick ? motion.div : 'div';
  const motionProps =
    hover || onClick
      ? {
          whileHover: { y: -2 },
          transition: { duration: 0.18 },
        }
      : {};

  return (
    <Component
      onClick={onClick}
      className={`glass-card ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
}
