import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export const RiskRadarChart = ({ data = [] }) => {
  // Expected data: Array of { subject: 'PCOS', A: 85, fullMark: 100 }
  return (
    <div className="w-full h-80 bg-white dark:bg-surface-darkSecondary rounded-3xl p-6 border border-gray-100 dark:border-surface-darkTertiary shadow-sm">
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Risk Profile Analysis</h3>
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-gray-400">
          No assessment history found. Take a screening to map risk distribution.
        </div>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
              <PolarGrid stroke="#e2e8f0" className="dark:hidden" />
              <PolarGrid stroke="#374151" className="hidden dark:block" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }} 
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]} 
                tick={{ fill: '#9ca3af', fontSize: 8 }} 
              />
              <Radar
                name="Risk %"
                dataKey="value"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default RiskRadarChart;
