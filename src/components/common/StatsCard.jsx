import React from 'react';
import Card from './Card';

const colorMap = {
  blue: 'from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 data-[theme=modern]:from-sky-500 data-[theme=modern]:to-indigo-600',
  green: 'from-green-500 to-green-600 dark:from-emerald-600 dark:to-emerald-700 data-[theme=modern]:from-teal-500 data-[theme=modern]:to-green-600',
  orange: 'from-orange-500 to-orange-600 dark:from-amber-600 dark:to-amber-700 data-[theme=modern]:from-orange-500 data-[theme=modern]:to-pink-500',
  purple: 'from-purple-500 to-purple-600 dark:from-violet-600 dark:to-violet-700 data-[theme=modern]:from-fuchsia-500 data-[theme=modern]:to-purple-600',
};

const StatsCard = ({ title, value, trend, icon, color = 'blue' }) => {
  const gradient = colorMap[color] || colorMap.blue;
  return (
    <Card className="p-0 overflow-hidden">
      <div className={`bg-gradient-to-br ${gradient} text-white p-5 relative`}>
        <div className="flex items-center justify-between">
          <div className="text-3xl">{icon}</div>
          {trend && <div className="text-white/80 text-sm">{trend}</div>}
        </div>
        <div className="text-2xl font-bold mt-2">{value}</div>
        <div className="text-white/90">{title}</div>
      </div>
    </Card>
  );
};

export default StatsCard;