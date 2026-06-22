import React from 'react';
import { motion } from 'framer-motion';

export const GlassCard = ({
  children,
  className = '',
  variant = 'default',
  hoverable = true,
  onClick,
  ...props
}) => {
  // Define border and tint colors based on variant
  const variantStyles = {
    default: 'bg-white/50 dark:bg-surfaceDark-secondary/65 border-primary/15 dark:border-secondary/18 text-text dark:text-gray-100',
    rose: 'bg-primary/5 dark:bg-primary/10 border-primary/25 text-text dark:text-gray-100',
    violet: 'bg-secondary/5 dark:bg-secondary/10 border-secondary/25 text-text dark:text-gray-100',
    mint: 'bg-accent/5 dark:bg-accent/10 border-accent/25 text-text dark:text-gray-100'
  };

  const shadowStyles = 'shadow-glass hover:shadow-glass-hover';

  const cardClasses = `
    backdrop-blur-md -webkit-backdrop-filter:blur(20px) border rounded-3xl p-6
    transition-all duration-300 ease-out
    ${variantStyles[variant]}
    ${hoverable ? `${shadowStyles} hover:-translate-y-2` : 'shadow-glass'}
    ${onClick ? 'cursor-pointer' : ''}
    ${className}
  `.trim();

  if (hoverable) {
    return (
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        onClick={onClick}
        className={cardClasses}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div onClick={onClick} className={cardClasses} {...props}>
      {children}
    </div>
  );
};

export default GlassCard;
