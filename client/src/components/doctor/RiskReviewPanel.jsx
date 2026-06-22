import React, { useState } from 'react';
import Card from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import RiskBadge from '../common/RiskBadge.jsx';
import { ShieldCheck, HeartPulse, Send } from 'lucide-react';

export const RiskReviewPanel = ({ assessment = {}, onSubmit, loading = false }) => {
  const [comments, setComments] = useState(assessment.doctorNotes || '');

  const handleVerify = (e) => {
    e.preventDefault();
    onSubmit({ notes: comments });
  };

  const formattedDate = assessment.createdAt ? new Date(assessment.createdAt).toLocaleDateString() : '';

  return (
    <Card className="p-6 border-l-4 border-primary-500">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 dark:border-surface-darkTertiary pb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-primary-500" />
              Assessment Review Panel
            </h3>
            <p className="text-[10px] text-gray-400 mt-1">
              Screening ID: {assessment._id} | Taken on: {formattedDate}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Calculated Risk:</span>
            <RiskBadge risk={assessment.riskLevel} />
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-600 dark:text-gray-400">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Condition Focus:</span>
            <p className="font-bold text-gray-800 dark:text-white mt-1 text-sm">{assessment.conditionType}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Baseline Risk Score:</span>
            <p className="font-bold text-gray-800 dark:text-white mt-1 text-sm">{assessment.riskScore}%</p>
          </div>
        </div>

        {/* Explanation */}
        <div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">AI Recommendation Context:</span>
          <p className="text-xs bg-gray-50 dark:bg-surface-darkTertiary/30 p-3.5 rounded-2xl leading-relaxed text-gray-600 dark:text-gray-300 font-medium border border-gray-100 dark:border-gray-800/10">
            {assessment.aiExplanation}
          </p>
        </div>

        {/* Verification Form */}
        <form onSubmit={handleVerify} className="flex flex-col gap-4 border-t border-gray-100 dark:border-surface-darkTertiary pt-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
              Clinician Verification Comments & Endorsement Notes
            </label>
            <textarea
              rows={4}
              required
              className="w-full text-xs font-medium px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:border-primary-500 focus:bg-white dark:bg-surface-darkTertiary dark:border-surface-darkTertiary dark:focus:border-primary-500 dark:focus:bg-surface-darkSecondary focus:outline-none transition-all duration-200 resize-none text-gray-800 dark:text-white"
              placeholder="Provide clinical commentary, request further screenings, or override AI calculated indicators..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              disabled={assessment.reviewedByDoctor || loading}
            />
          </div>

          <div className="flex justify-between items-center mt-2">
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold bg-gray-50 dark:bg-surface-darkTertiary px-3 py-1.5 rounded-xl border border-gray-100 dark:border-surface-darkTertiary">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              {assessment.reviewedByDoctor ? 'Endorsed & Logged' : 'Awaiting Clinician Endorsement'}
            </div>

            {!assessment.reviewedByDoctor && (
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                disabled={!comments.trim() || loading}
                className="flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Submit Verification
              </Button>
            )}
          </div>
        </form>
      </div>
    </Card>
  );
};

export default RiskReviewPanel;
