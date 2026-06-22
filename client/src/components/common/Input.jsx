import React from 'react';

/**
 * Premium custom text/numeric input.
 */
export const Input = ({
  label,
  error,
  name,
  type = 'text',
  register = () => ({}),
  placeholder = '',
  disabled = false,
  className = '',
  ...rest
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        className={`rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-surface-darkSecondary dark:border-surface-darkTertiary dark:text-white ${
          error ? 'border-red-500 focus:ring-red-500' : 'focus:border-primary-500'
        }`}
        {...register(name)}
        {...rest}
      />
      {error && (
        <span className="text-xs font-semibold text-red-500 mt-0.5">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
