import React from 'react';

const Card = ({ children, className = '' }) => (
  <div className={`rounded-2xl p-5 shadow-sm border 
    bg-white border-gray-200/60 
    dark:bg-slate-800/80 dark:border-white/10 
    data-[theme=modern]:bg-white/10 data-[theme=modern]:border-white/20 data-[theme=modern]:backdrop-blur 
    ${className}`}>
    {children}
  </div>
);

export default Card;