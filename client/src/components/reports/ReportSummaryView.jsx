import React from 'react';
import Card from '../common/Card.jsx';
import Badge from '../common/Badge.jsx';
import { Sparkles, Activity, FileCheck, CheckCircle } from 'lucide-react';

export const ReportSummaryView = ({ aiInterpretation = '', aiInsights = [], relatedConditions = [] }) => {
  return (
    <div className="flex flex-col gap-6">
      {/* AI Summary Card */}
      <Card className="p-6 relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-400/10 dark:bg-primary-500/10 blur-3xl rounded-full" />
        
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-primary-500" />
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
            AI Automated Report Interpretation
          </h3>
        </div>

        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-medium bg-gray-50/50 dark:bg-surface-darkTertiary/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/10">
          {aiInterpretation || "Analyzing blood markers. The screening engine compiles clinical insights from hormone levels and standard reference intervals."}
        </p>
      </Card>

      {/* Insights and Related Conditions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Clinical Insights */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileCheck className="w-4 h-4 text-secondary-500" />
            <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
              Diagnostic Insights
            </h4>
          </div>

          {aiInsights.length === 0 ? (
            <p className="text-xs text-gray-400">No specific insights flagged.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {aiInsights.map((insight, idx) => (
                <li key={idx} className="flex gap-2.5 items-start text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Related Conditions */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-rose-500" />
            <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
              Suspected Risk Categories
            </h4>
          </div>

          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            Hormone concentrations and test ratios suggest a screening check for the following categories:
          </p>

          {relatedConditions.length === 0 ? (
            <Badge variant="neutral">General Preventive</Badge>
          ) : (
            <div className="flex flex-wrap gap-2">
              {relatedConditions.map((cond, idx) => (
                <Badge key={idx} variant="primary" className="text-[10px] font-bold uppercase py-1 px-3">
                  {cond.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ReportSummaryView;
