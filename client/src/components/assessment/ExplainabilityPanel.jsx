import React from 'react';
import { ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import Card from '../common/Card.jsx';

export const ExplainabilityPanel = ({
  featureImportance = [],
  breakdown = {},
  confidence = 1.0,
  aiExplanation = '',
  citation = '',
  riskScore = 0
}) => {
  // Safe defaults for breakdown
  const symptomsVal = breakdown.symptomContribution || 0;
  const lifestyleVal = breakdown.lifestyleContribution || 0;
  const familyVal = breakdown.familyHistoryContribution || 0;
  const bmiVal = breakdown.bmiContribution || 0;
  const ageVal = breakdown.ageContribution || 0;

  // Prepare Recharts Stacked Data
  const chartData = [
    {
      name: 'Points Breakdown',
      Symptoms: symptomsVal,
      Lifestyle: lifestyleVal,
      'Family History': familyVal,
      BMI: bmiVal,
      Age: ageVal
    }
  ];

  const legendItems = [
    { label: 'Symptoms', value: symptomsVal, color: '#3B82F6' },
    { label: 'Lifestyle', value: lifestyleVal, color: '#10B981' },
    { label: 'Family History', value: familyVal, color: '#F59E0B' },
    { label: 'BMI', value: bmiVal, color: '#EF4444' },
    { label: 'Age', value: ageVal, color: '#8B5CF6' }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Risk and Confidence Header */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Calculated Risk Index</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-gray-800 dark:text-white">{riskScore}</span>
                <span className="text-xs text-gray-400 font-bold">/100</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-gray-50 dark:bg-surface-darkTertiary/30 px-4 py-2.5 rounded-2xl border border-gray-100 dark:border-gray-800/10">
            {/* Circular SVG Gauge for Confidence */}
            <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#E5E7EB" className="dark:stroke-gray-800" strokeWidth="2.5" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#10B981" strokeWidth="2.5" strokeDasharray={88} strokeDashoffset={88 - (88 * confidence)} strokeLinecap="round" />
              </svg>
              <span className="absolute text-[9px] font-black text-gray-800 dark:text-white">{(confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Completeness Confidence</span>
              <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300 mt-0.5">Calculated from answered questions</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Explainability Layout */}
      <Card className="p-6">
        <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-6">
          AI Risk Contribution Factors (SHAP Explanation)
        </h3>

        {/* Stacked Recharts Bar Chart */}
        <div className="mb-8 p-4 bg-gray-50/50 dark:bg-surface-darkTertiary/10 border border-gray-100 dark:border-surface-darkTertiary/50 rounded-2xl">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-4">Points Contribution Breakdown</span>
          <div className="h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" hide />
                <Tooltip 
                  contentStyle={{
                    background: '#1F2937',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: '#FFF'
                  }}
                />
                <Bar dataKey="Symptoms" stackId="a" fill="#3B82F6" radius={[4, 0, 0, 4]} />
                <Bar dataKey="Lifestyle" stackId="a" fill="#10B981" />
                <Bar dataKey="Family History" stackId="a" fill="#F59E0B" />
                <Bar dataKey="BMI" stackId="a" fill="#EF4444" />
                <Bar dataKey="Age" stackId="a" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Custom Horizontal Legend */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
            {legendItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <div className="flex flex-col text-[10px] leading-tight">
                  <span className="text-gray-400 font-bold">{item.label}</span>
                  <span className="text-gray-700 dark:text-gray-200 font-black">{item.value} pts</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Importance List */}
        {featureImportance.length === 0 ? (
          <p className="text-xs text-gray-400">No contribution data available.</p>
        ) : (
          <div className="flex flex-col gap-6">
            {featureImportance.map((factor, index) => {
              const isIncrease = factor.direction === 'increases_risk';
              const contribValue = Math.min(Math.max(0, factor.contribution), 100);

              return (
                <div key={index} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-gray-200">
                      {isIncrease ? (
                        <span className="p-1 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-md">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="p-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-md">
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {factor.factor}
                    </div>
                    <span className={`font-extrabold ${isIncrease ? 'text-red-500' : 'text-emerald-500'}`}>
                      {isIncrease ? '+' : '-'}{contribValue}%
                    </span>
                  </div>

                  {/* Progress bar wrapper */}
                  <div className="w-full h-2 bg-gray-100 dark:bg-surface-darkTertiary rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        isIncrease 
                          ? 'bg-gradient-to-r from-red-400 to-red-600' 
                          : 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                      }`}
                      style={{ width: `${contribValue}%` }}
                    />
                  </div>

                  <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed pl-7">
                    {factor.description || 'Contributing biological and symptom response marker.'}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Academic style AI Explanation block with academic footnote citation */}
        {aiExplanation && (
          <div className="mt-8 bg-gray-50/50 dark:bg-surface-darkTertiary/10 p-5 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary/50 relative overflow-hidden">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-500" />
              Clinical Interpretation & Rationale
            </h4>
            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-semibold italic">
              "{aiExplanation}"
            </p>
            {citation && (
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-surface-darkTertiary flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
                <span>Source Guideline:</span>
                <span className="text-gray-500 dark:text-gray-400 normal-case italic font-semibold">{citation}</span>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ExplainabilityPanel;
