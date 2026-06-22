import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAssessment } from '../hooks/useAssessment.js';
import ExplainabilityPanel from '../components/assessment/ExplainabilityPanel.jsx';
import EmergencyAlertBanner from '../components/assessment/EmergencyAlertBanner.jsx';
import RiskMeter from '../components/common/RiskMeter.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Badge from '../components/common/Badge.jsx';
import RiskBadge from '../components/common/RiskBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import Disclaimer from '../components/common/Disclaimer.jsx';
import Toast from '../components/common/Toast.jsx';
import api from '../services/api.js';
import { Sparkles, FileDown, Share2, ShieldCheck, HeartPulse, ListChecks, UserCheck } from 'lucide-react';

export const AssessmentResultPage = () => {
  const { id } = useParams();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const loadAssessmentDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/assessment/${id}`);
      setAssessment(res.data.data);
    } catch (err) {
      setToastMessage(err.response?.data?.message || 'Failed to load screening results.');
      setToastType('danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessmentDetails();
  }, [id]);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleShareWithDoctor = async () => {
    setSharing(true);
    try {
      await api.put(`/assessment/${id}/share`);
      showToast('Assessment shared with your linked care provider successfully.', 'success');
      setAssessment({ ...assessment, sharedWithDoctor: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Sharing process failed.', 'danger');
    } finally {
      setSharing(false);
    }
  };

  const handleDownloadPassport = async () => {
    setDownloading(true);
    try {
      const response = await api.get('/user/health-passport/download', {
        responseType: 'blob'
      });
      // Stream raw blob response as user download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `FemWell_Health_Passport_${id}.pdf`;
      link.click();
      showToast('A4 digital health passport compilation completed.', 'success');
    } catch (err) {
      showToast('Health passport download generation failed.', 'danger');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Diagnostic Report...</span>
      </div>
    );
  }

  if (!assessment) {
    return (
      <Card className="p-12 text-center text-xs text-gray-400 max-w-xl mx-auto mt-12">
        We were unable to locate this screening record.
        <div className="mt-4">
          <Link to="/dashboard">
            <Button variant="outline" size="sm">Back to Dashboard</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const recommendations = assessment.aiRecommendations || [];

  return (
    <div className="flex flex-col gap-8">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage('')}
        />
      )}

      {/* Conditionally mount high-urgency EmergencyAlertBanner */}
      {assessment.emergencyFlag?.triggered && (
        <EmergencyAlertBanner
          trigger={true}
          message={assessment.emergencyFlag.message}
          severity={assessment.emergencyFlag.severity}
        />
      )}

      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-surface-darkSecondary p-6 rounded-3xl border border-gray-100 dark:border-surface-darkTertiary shadow-sm">
        <div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Screening Completed</span>
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mt-1">
            {assessment.conditionType} Risk Index
          </h2>
          <p className="text-[10px] text-gray-400 mt-1">
            Engine Version: {assessment.modelVersion} | Conf: {(assessment.confidence * 100).toFixed(0)}%
          </p>
        </div>

        <div className="flex gap-2">
          {!assessment.sharedWithDoctor && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleShareWithDoctor}
              loading={sharing}
              className="flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              Share with Doctor
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={handleDownloadPassport}
            loading={downloading}
            className="flex items-center gap-1.5"
          >
            <FileDown className="w-4 h-4" />
            Download Health Passport (PDF)
          </Button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Risk Badge, Explanation, and Clinician review */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Summary status featuring RiskMeter */}
          <Card className="p-6 relative overflow-hidden flex flex-col md:flex-row gap-6 items-center">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-400/5 dark:bg-primary-500/5 blur-3xl rounded-full" />
            
            <div className="w-full md:w-1/2 flex justify-center">
              <RiskMeter score={assessment.riskScore} animated={true} />
            </div>

            <div className="w-full md:w-1/2 flex flex-col gap-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Assessment Risk Level</span>
                <RiskBadge risk={assessment.riskLevel} />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Condition Focus</span>
                <span className="text-sm font-extrabold text-gray-800 dark:text-white">{assessment.conditionType}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Diagnostic Citation Standard</span>
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 italic leading-relaxed">
                  {assessment.citation || 'Clinical Consensus Standards'}
                </span>
              </div>
            </div>
          </Card>

          {/* Upgraded ExplainabilityPanel */}
          <ExplainabilityPanel 
            featureImportance={assessment.featureImportance}
            breakdown={assessment.breakdown}
            confidence={assessment.confidence}
            aiExplanation={assessment.aiExplanation}
            citation={assessment.citation}
            riskScore={assessment.riskScore}
          />

          {/* Clinician endorsement notes */}
          <Card className="p-6 border-l-4 border-emerald-500">
            <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              Clinician Review & Endorsement
            </h4>

            {assessment.reviewedByDoctor ? (
              <div className="flex flex-col gap-3">
                <div className="flex gap-2 items-center text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full w-fit">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Review Complete
                </div>
                <p className="text-xs bg-gray-50 dark:bg-surface-darkTertiary/30 p-4 rounded-2xl text-gray-700 dark:text-gray-300 italic border border-gray-100 dark:border-gray-800/10 leading-relaxed">
                  "{assessment.doctorNotes || 'Assessment confirmed. Advised clinical follow up.'}"
                </p>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 dark:bg-surface-darkTertiary/30 border border-dashed border-gray-200 dark:border-surface-darkTertiary rounded-2xl text-center">
                <p className="text-xs text-gray-400 italic">
                  {assessment.sharedWithDoctor 
                    ? 'Assessment has been shared. Awaiting reviewer commentary.' 
                    : 'This assessment is not shared with any doctor. Link a care provider to request clinical verification.'}
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Recommendations */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-6 flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-secondary-500" />
              Actionable Preventive Guidance
            </h3>

            {recommendations.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No recommendations compiled.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="flex gap-3 items-start p-3 bg-gray-50 dark:bg-surface-darkTertiary rounded-2xl border border-gray-100 dark:border-gray-800/10 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    <span className="flex items-center justify-center bg-primary-100/50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 font-extrabold w-5 h-5 rounded-lg shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Disclaimer />
    </div>
  );
};

export default AssessmentResultPage;
