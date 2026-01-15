import React from 'react';

// Button Component
export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  loading = false,
  className = '',
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:-translate-y-0.5 border-none',
    secondary: 'bg-white/5 border border-white/10 text-gray-100 hover:bg-white/10 hover:border-white/20 hover:shadow-lg focus:ring-gray-600 backdrop-blur-sm',
    outline: 'bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-200 dark:border-white/10 dark:text-gray-100 dark:hover:bg-white/10',
    danger: 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 focus:ring-red-500',
    ghost: 'text-orange-400 hover:bg-white/5 focus:ring-gray-700',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-lg',
    md: 'px-5 py-2.5 text-base rounded-lg',
    lg: 'px-8 py-4 text-lg rounded-xl',
  };
  
  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};

// Input Component
export const Input = ({ 
  label, 
  error, 
  className = '', 
  id,
  required = false,
  ...props 
}) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-4 py-3 border rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-transparent text-gray-100 placeholder-gray-500 ${
          error
            ? 'border-red-500/50 bg-red-950/20'
            : 'border-white/10 bg-black/40 hover:border-white/20'
        }`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400 pl-1">{error}</p>
      )}
    </div>
  );
};

// Textarea Component
export const Textarea = ({ 
  label, 
  error, 
  className = '', 
  id,
  required = false,
  rows = 3,
  ...props 
}) => {
  const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`w-full px-4 py-3 border rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-transparent resize-vertical text-gray-100 placeholder-gray-500 ${
          error
            ? 'border-red-500/50 bg-red-950/20'
            : 'border-white/10 bg-black/40 hover:border-white/20'
        }`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400 pl-1">{error}</p>
      )}
    </div>
  );
};

// Card Component
export const Card = ({
  children,
  className = '',
  padding = 'p-6',
  ...props
}) => {
  return (
    <div
      className={`relative bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl ${padding} ${className}`}
      {...props}
    >
      {/* Noise texture overlay for texture */}
      <div className="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none rounded-2xl"></div>
      
      {/* Content wrapper to ensure it sits above noise */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Alert Component
export const Alert = ({ 
  children, 
  variant = 'info', 
  className = '',
  onClose,
  ...props 
}) => {
  const variants = {
    info: 'bg-blue-950/20 border-blue-800/50 text-blue-400',
    success: 'bg-green-950/20 border-green-800/50 text-green-400',
    warning: 'bg-yellow-950/20 border-yellow-800/50 text-yellow-400',
    error: 'bg-red-950/20 border-red-800/50 text-red-400',
  };
  
  return (
    <div 
      className={`border rounded-lg p-4 ${variants[variant]} ${className}`}
      {...props}
    >
      <div className="flex items-start">
        <div className="flex-1">{children}</div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 text-current opacity-70 hover:opacity-100 transition-opacity"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};