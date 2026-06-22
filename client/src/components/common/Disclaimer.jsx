import React from 'react';
import { ShieldAlert } from 'lucide-react';

/**
 * Global Medical Disclaimer Banner.
 * Must be rendered on all assessment results, report reviews, and AI insight screens.
 */
export const Disclaimer = () => {
  return (
    <div className="bg-red-50 dark:bg-red-950/20 border-l-4 border-red-500 rounded-r-xl p-4 my-6 shadow-sm">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wide">
            Medical Screening Disclaimer
          </h4>
          <p className="text-xs text-red-700 dark:text-red-400 mt-1 leading-relaxed">
            FemWell AI is a preventive health screening and educational tool. It does not provide medical diagnoses. 
            Always consult a licensed healthcare provider for medical advice, diagnosis, or treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Disclaimer;
