import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReport } from '../hooks/useReport.js';
import ReportUploader from '../components/reports/ReportUploader.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import Toast from '../components/common/Toast.jsx';
import { FileText, Calendar, Trash2, Eye, ShieldAlert, Sparkles } from 'lucide-react';

export const ReportUploadPage = () => {
  const { reports, loadReports, uploadMedicalReport, deleteReportRecord, loading } = useReport();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [actionLoadingId, setActionLoadingId] = useState('');

  useEffect(() => {
    loadReports();
  }, []);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleUpload = async (formData) => {
    try {
      const res = await uploadMedicalReport(formData);
      showToast('Report uploaded and analyzed successfully.', 'success');
      navigate(`/report/details/${res._id}`);
    } catch (err) {
      showToast(err.message || 'Analysis processing failed.', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this report file?')) return;
    setActionLoadingId(id);
    try {
      await deleteReportRecord(id);
      showToast('Report file deleted successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Deletion failed.', 'danger');
    } finally {
      setActionLoadingId('');
    }
  };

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
      <div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-white uppercase tracking-wider">
          Lab Report Ingestion & OCR Analysis
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Upload medical lab sheets to extract hormonal, reproductive, and thyroid indicators automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Drag and Drop Upload */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
              Add New Report Document
            </h3>
            <ReportUploader onUpload={handleUpload} loading={loading} />
          </Card>

          <Card className="p-5 border-l-4 border-primary-500">
            <div className="flex gap-2 items-start text-xs text-primary-800 dark:text-primary-400 leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Privacy Guarantee:</span> Your uploaded records are stored securely, accessible only to you and your linked practitioner.
              </div>
            </div>
          </Card>
        </div>

        {/* Right column: Reports list */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
              Previously Uploaded Documents
            </h3>

            {loading && reports.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <Loader size="lg" />
                <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Loading documents...</span>
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xs text-gray-400">No medical reports found. Upload a report to start analysis.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {reports.map((rep) => (
                  <div key={rep._id} className="flex justify-between items-center p-4 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs font-bold">
                    <div className="flex items-center gap-3 max-w-[70%]">
                      <div className="p-2.5 bg-primary-100/50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-xl">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <span className="text-gray-800 dark:text-white truncate block">{rep.fileName}</span>
                        <div className="flex flex-wrap gap-2 text-[10px] text-gray-400 mt-1 font-semibold items-center">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(rep.uploadedAt).toLocaleDateString()}
                          </span>
                          <span>|</span>
                          <span className="bg-primary-100/30 dark:bg-primary-950/10 px-2 py-0.5 rounded text-primary-500">
                            {rep.reportType}
                          </span>
                          {rep.flaggedParameters && rep.flaggedParameters.length > 0 && (
                            <span className="bg-amber-100/50 dark:bg-amber-950/20 px-2 py-0.5 rounded text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                              <ShieldAlert className="w-3 h-3 text-amber-500" />
                              {rep.flaggedParameters.length} warning{rep.flaggedParameters.length > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 items-center">
                      <Link to={`/report/details/${rep._id}`}>
                        <Button variant="outline" size="sm" className="py-1 px-3 text-[10px] rounded-lg inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(rep._id)}
                        disabled={actionLoadingId === rep._id}
                        className="py-1 px-3 text-[10px] text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 border-red-100/50 rounded-lg inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReportUploadPage;
