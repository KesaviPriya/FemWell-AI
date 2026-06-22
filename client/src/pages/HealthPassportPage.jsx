import React, { useEffect, useState } from 'react';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import Toast from '../components/common/Toast.jsx';
import HealthScoreGauge from '../components/charts/HealthScoreGauge.jsx';
import RiskBadge from '../components/common/RiskBadge.jsx';
import Disclaimer from '../components/common/Disclaimer.jsx';
import api from '../services/api.js';
import { Heart, FileDown, ShieldAlert, Sparkles, User, Calendar, FileText } from 'lucide-react';

export const HealthPassportPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const loadPassport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/health-passport');
      setData(res.data.data);
    } catch (err) {
      setToastMessage(err.response?.data?.message || 'Failed to load health passport records.');
      setToastType('danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPassport();
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await api.get('/user/health-passport/download', {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `FemWell_Health_Passport_${data?.user?._id || 'user'}.pdf`;
      link.click();
      setToastMessage('A4 digital health passport download initiated.');
      setToastType('success');
    } catch (err) {
      setToastMessage('PDF compilation process failed.');
      setToastType('danger');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Digital Passport...</span>
      </div>
    );
  }

  const overallScore = data?.score?.overallScore || 90;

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
        <div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Digital Health Summary</span>
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mt-1">
            FemWell Health Passport
          </h2>
          <p className="text-[10px] text-gray-400 mt-1">
            An aggregate dossier of screenings, wellness indexes, and verified clinician comments.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleDownload}
          loading={downloading}
          className="flex items-center gap-1.5"
        >
          <FileDown className="w-4 h-4" />
          Export A4 Printable PDF
        </Button>
      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Profile Summary & Score */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="p-6 flex flex-col items-center justify-center text-center">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Aggregate Rating</h3>
            <HealthScoreGauge score={overallScore} />
            <p className="text-xs text-gray-500 mt-6 max-w-[90%] leading-relaxed">
              Consolidated medical status score compiling symptoms, cycles, and lab biomarker reports.
            </p>
          </Card>

          <Card className="p-6 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 dark:border-surface-darkTertiary pb-3">Patient Particulars</h3>
            <div className="flex flex-col gap-3 text-xs text-gray-700 dark:text-gray-300">
              <div className="flex justify-between font-medium">
                <span className="text-gray-400">Name:</span>
                <span className="font-bold">{data?.user?.name}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-gray-400">Email:</span>
                <span className="font-bold">{data?.user?.email}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-gray-400">Date of Birth:</span>
                <span className="font-bold">
                  {data?.user?.dateOfBirth ? new Date(data?.user?.dateOfBirth).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-gray-400">Weight Profile:</span>
                <span className="font-bold">{data?.user?.weight ? `${data.user.weight} kg` : 'N/A'}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 2 Columns: Screening History & Extracted parameters */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Risk logs */}
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
              Screened Risk Profile Log
            </h3>
            {data?.assessments?.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 italic">No screenings completed.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {data?.assessments?.map((ass) => (
                  <div key={ass._id} className="flex justify-between items-center p-3.5 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs font-bold text-gray-850 dark:text-gray-300">
                    <div>
                      <span>{ass.conditionType} Risk</span>
                      <span className="text-[10px] text-gray-400 font-normal block mt-0.5">
                        Completed: {new Date(ass.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <RiskBadge risk={ass.riskLevel} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Biomarkers */}
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
              Ingested Lab Biomarkers
            </h3>
            {data?.reports?.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 italic">No reports uploaded.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {data?.reports?.slice(0, 4).map((rep) => (
                  <div key={rep._id} className="p-3.5 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold">
                      <span>{rep.fileName}</span>
                      <span>{rep.reportType}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {rep.parsedValues?.slice(0, 5).map((val, idx) => (
                        <span key={idx} className="bg-primary-100/50 dark:bg-primary-950/20 px-2 py-0.5 rounded text-[10px] text-primary-600 font-bold">
                          {val.parameter}: {val.value} {val.unit}
                        </span>
                      ))}
                    </div>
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

export default HealthPassportPage;
