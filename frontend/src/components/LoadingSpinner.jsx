import React from 'react';

const LoadingSpinner = ({ fullScreen = false, size = 'md', label = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4'
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-brand-500 border-t-transparent`}
      />
      {label && <p className="text-sm font-medium text-slate-400 animate-pulse">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center w-full">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
