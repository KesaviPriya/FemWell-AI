import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ParsedValuesTable from '../components/reports/ParsedValuesTable.jsx';
import ReportSummaryView from '../components/reports/ReportSummaryView.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import Disclaimer from '../components/common/Disclaimer.jsx';
import Toast from '../components/common/Toast.jsx';
import api from '../services/api.js';
import { FileText, Calendar, ShieldCheck, Download, ChevronLeft, UserCheck } from 'lucide-react';

export const ReportDetailPage = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const loadReportDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/report/${id}`);
      setReport(res.data.data);
    } catch (err) {
      setToastMessage(err.response?.data?.message || 'Failed to load report details.');
      setToastType('danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Biomarker Analysis...</span>
      </div>
    );
  }

  if (!report) {
    return (
      <Card className="p-12 text-center text-xs text-gray-400 max-w-xl mx-auto mt-12">
        We were unable to locate this report log.
        <div className="mt-4">
          <Link to="/report/upload">
            <Button variant="outline" size="sm">Back to Reports</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const formattedDate = report.uploadedAt ? new Date(report.uploadedAt).toLocaleDateString() : '';
  const sizeMb = report.fileSize ? (report.fileSize / (1024 * 1024)).toFixed(2) : '0.00';

  return (
    <div className="flex flex-col gap-8">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage('')}
        />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-surface-darkSecondary p-6 rounded-3xl border border-gray-100 dark:border-surface-darkTertiary shadow-sm">
        <div className="flex items-center gap-3">
          <Link to="/report/upload">
            <Button variant="outline" className="p-2 border-gray-100 rounded-xl hover:bg-gray-50 dark:hover:bg-surface-darkTertiary">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Lab Report Analysis</span>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white mt-1 truncate max-w-xs md:max-w-md">
              {report.fileName}
            </h2>
            <p className="text-[10px] text-gray-400 mt-1">
              Parsed on {formattedDate} | Size: {sizeMb} MB
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <a href={report.fileUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="primary" size="sm" className="flex items-center gap-1.5">
              <Download className="w-4 h-4" />
              Download Document
            </Button>
          </a>
        </div>
      </div>

      {/* Grid Splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 columns: Biomarkers Table & AI Insights */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <ParsedValuesTable
            parsedValues={report.parsedValues}
            flaggedParameters={report.flaggedParameters}
          />
          
          <ReportSummaryView
            aiInterpretation={report.aiInterpretation}
            aiInsights={report.aiInsights}
            relatedConditions={report.relatedConditions}
          />
        </div>

        {/* Right 1 column: Clinician validation */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="p-6 border-l-4 border-emerald-500">
            <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              Practitioner Verification
            </h4>

            {report.reviewedByDoctor ? (
              <div className="flex flex-col gap-3">
                <div className="flex gap-2 items-center text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full w-fit">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Reviewed & Verified
                </div>
                <p className="text-xs bg-gray-50 dark:bg-surface-darkTertiary/30 p-4 rounded-2xl text-gray-700 dark:text-gray-300 italic border border-gray-100 dark:border-gray-800/10 leading-relaxed">
                  "{report.doctorComments || 'Biomarkers verified. Advised clinical follow up.'}"
                </p>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 dark:bg-surface-darkTertiary/30 border border-dashed border-gray-200 dark:border-surface-darkTertiary rounded-2xl text-center">
                <p className="text-xs text-gray-400 italic">
                  Awaiting review comments. Link a doctor to request verification.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>

      <Disclaimer />
    </div>
  );
};

export default ReportDetailPage;
