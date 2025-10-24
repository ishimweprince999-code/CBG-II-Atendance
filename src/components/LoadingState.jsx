import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const LoadingState = ({ message = 'Loading...' }) => {
  return (
    <div className="min-h-[200px] flex flex-col items-center justify-center gap-4">
      <LoadingSpinner size="lg" />
      <p className="text-slate-600 dark:text-slate-400 animate-pulse">{message}</p>
    </div>
  );
};

export default LoadingState;