import React from 'react';
import Loader from './Loader.jsx';

export const GradientButton = ({
  children,
  variant = 'primary',
  loading = false,
  icon = null,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-sans font-bold text-xs uppercase tracking-wider rounded-full transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none px-6 py-3.5 shadow-md hover:shadow-lg';
  
  const variantStyles = {
    primary: 'bg-gradient-primary text-white hover:shadow-glow-primary hover:brightness-105',
    secondary: 'bg-gradient-ai text-white hover:shadow-glow-secondary hover:brightness-105',
    accent: 'bg-gradient-wellness text-white hover:brightness-105',
    ghost: 'bg-transparent border border-primary/20 hover:bg-primary/5 text-primary hover:border-primary/40 dark:text-primary-light dark:hover:bg-primary/10'
  };

  const buttonClasses = `
    ${baseStyles}
    ${variantStyles[variant]}
    ${fullWidth ? 'w-full flex' : ''}
    ${className}
  `.trim();

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <Loader size="sm" color={variant === 'ghost' ? 'primary' : 'white'} />
          <span>Processing...</span>
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
          <span>{children}</span>
          {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
        </span>
      )}
    </button>
  );
};

export default GradientButton;
