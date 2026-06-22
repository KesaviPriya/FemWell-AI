import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import PatientDetailCard from '../components/doctor/PatientDetailCard.jsx';
import ClinicalNoteForm from '../components/doctor/ClinicalNoteForm.jsx';
import RiskReviewPanel from '../components/doctor/RiskReviewPanel.jsx';
import ParsedValuesTable from '../components/reports/ParsedValuesTable.jsx';
import ReportSummaryView from '../components/reports/ReportSummaryView.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import RiskBadge from '../components/common/RiskBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import Toast from '../components/common/Toast.jsx';
import api from '../services/api.js';
import { Clipboard, FileText, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';

export const DoctorPatientDetailPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const autoVerifyId = searchParams.get('verify');

  const [patient, setPatient] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState('assessments'); // assessments, reports, add-note
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  
  const [submitLoading, setSubmitLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const loadPatientData = async () => {
    setLoading(true);
    try {
      const pRes = await api.get(`/doctor/patients/${id}`);
      setPatient(pRes.data.data);

      const aRes = await api.get(`/doctor/patients/${id}/assessments`);
      const assessList = aRes.data.data || [];
      setAssessments(assessList);

      const rRes = await api.get(`/doctor/patients/${id}/reports`);
      setReports(rRes.data.data || []);

      if (autoVerifyId) {
        const found = assessList.find((a) => a._id === autoVerifyId);
        if (found) {
          setSelectedAssessment(found);
          setActiveTab('assessments');
        }
      } else if (assessList.length > 0) {
        setSelectedAssessment(assessList[0]);
      }
    } catch (err) {
      console.error('Failed to load patient records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatientData();
  }, [id, autoVerifyId]);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleAddNote = async (payload) => {
    setSubmitLoading(true);
    try {
      await api.post(`/doctor/patients/${id}/notes`, payload);
      showToast('Consultation note logged successfully.', 'success');
      setActiveTab('assessments');
      loadPatientData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save note.', 'danger');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleVerifyRisk = async (payload) => {
    if (!selectedAssessment) return;
    setSubmitLoading(true);
    try {
      await api.put(`/doctor/verify-patient/${selectedAssessment._id}`, payload);
      showToast('AI risk screening reviewed and verified successfully.', 'success');
      loadPatientData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification override failed.', 'danger');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Patient Roster...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 relative">
      {/* Toast Alert */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage('')}
        />
      )}

      {/* Patient demographics card */}
      <PatientDetailCard
        patient={patient}
        activeTab={activeTab}
        onActionClick={(tab) => {
          setActiveTab(tab);
          if (tab === 'reports' && reports.length > 0) {
            setSelectedReport(reports[0]);
          }
        }}
      />

      {/* Tab Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {activeTab === 'assessments' && (
          <>
            {/* Assessment History list */}
            <div className="lg:col-span-1 flex flex-col gap-4">
              <Card className="p-5">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Risk Logs</h4>
                {assessments.length === 0 ? (
                  <p className="text-xs text-gray-400 py-4 text-center">No assessments found.</p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {assessments.map((ass) => (
                      <button
                        key={ass._id}
                        onClick={() => setSelectedAssessment(ass)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between text-xs font-bold ${
                          selectedAssessment?._id === ass._id
                            ? 'border-primary-500 bg-primary-50/20 text-primary-600 dark:text-primary-400'
                            : 'border-gray-100 dark:border-surface-darkTertiary hover:bg-gray-50 dark:hover:bg-surface-darkTertiary text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <div>
                          <span>{ass.conditionType}</span>
                          <span className="text-[10px] text-gray-400 font-normal block mt-0.5">
                            {new Date(ass.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <RiskBadge risk={ass.riskLevel} />
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Assessment details view / verification panel */}
            <div className="lg:col-span-2">
              {selectedAssessment ? (
                <RiskReviewPanel
                  assessment={selectedAssessment}
                  onSubmit={handleVerifyRisk}
                  loading={submitLoading}
                />
              ) : (
                <Card className="p-6 text-center text-xs text-gray-400 py-12">
                  Select an assessment from the left panel to review.
                </Card>
              )}
            </div>
          </>
        )}

        {activeTab === 'reports' && (
          <>
            {/* Reports List */}
            <div className="lg:col-span-1 flex flex-col gap-4">
              <Card className="p-5">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Ingested Reports</h4>
                {reports.length === 0 ? (
                  <p className="text-xs text-gray-400 py-4 text-center">No reports uploaded.</p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {reports.map((rep) => (
                      <button
                        key={rep._id}
                        onClick={() => setSelectedReport(rep)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between text-xs font-bold ${
                          selectedReport?._id === rep._id
                            ? 'border-primary-500 bg-primary-50/20 text-primary-600 dark:text-primary-400'
                            : 'border-gray-100 dark:border-surface-darkTertiary hover:bg-gray-50 dark:hover:bg-surface-darkTertiary text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <div className="max-w-[70%]">
                          <span className="truncate block">{rep.fileName}</span>
                          <span className="text-[10px] text-gray-400 font-normal block mt-0.5">
                            Uploaded: {new Date(rep.uploadedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="text-[9px] bg-primary-100/50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 px-2 py-0.5 rounded-lg">
                          {rep.reportType}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Report view components */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {selectedReport ? (
                <>
                  <ParsedValuesTable
                    parsedValues={selectedReport.parsedValues}
                    flaggedParameters={selectedReport.flaggedParameters}
                  />
                  <ReportSummaryView
                    aiInterpretation={selectedReport.aiInterpretation}
                    aiInsights={selectedReport.aiInsights}
                    relatedConditions={selectedReport.relatedConditions}
                  />
                </>
              ) : (
                <Card className="p-6 text-center text-xs text-gray-400 py-12">
                  Select a lab report from the left panel to display parsed indicators.
                </Card>
              )}
            </div>
          </>
        )}

        {activeTab === 'add-note' && (
          <div className="lg:col-span-3">
            <ClinicalNoteForm
              patientName={patient?.name}
              onSubmit={handleAddNote}
              loading={submitLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPatientDetailPage;
