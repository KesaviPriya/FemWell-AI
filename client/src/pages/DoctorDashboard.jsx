import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import RiskBadge from '../components/common/RiskBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import Avatar from '../components/common/Avatar.jsx';
import api from '../services/api.js';
import { Users, AlertCircle, FileText, ChevronRight, CheckSquare, Clock } from 'lucide-react';

export const DoctorDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const metricsRes = await api.get('/doctor/dashboard');
      setMetrics(metricsRes.data.data);

      const alertsRes = await api.get('/doctor/risk-alerts');
      setAlerts(alertsRes.data.data || []);

      const patientsRes = await api.get('/doctor/patients');
      setPatients(patientsRes.data.data || []);
    } catch (err) {
      console.error('Failed to load doctor dashboard details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Loading Clinical Portal...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Clinician Overview Header */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-white uppercase tracking-wider">
          Clinician Control Panel
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Access patient records, verify assessments, and record clinical consultation notes.
        </p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Monitored Patients</span>
            <p className="text-3xl font-extrabold text-gray-800 dark:text-white mt-1">
              {metrics?.patientsCount || patients.length}
            </p>
          </div>
          <div className="p-3.5 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between border-l-4 border-red-500">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">High Risk Warnings</span>
            <p className="text-3xl font-extrabold text-red-600 dark:text-red-400 mt-1">
              {metrics?.highRiskCount || alerts.length}
            </p>
          </div>
          <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-2xl">
            <AlertCircle className="w-6 h-6 animate-pulse" />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recent Consultation Notes</span>
            <p className="text-3xl font-extrabold text-gray-800 dark:text-white mt-1">
              {metrics?.recentNotes?.length || 0}
            </p>
          </div>
          <div className="p-3.5 bg-secondary-50 dark:bg-secondary-950/20 text-secondary-600 dark:text-secondary-400 rounded-2xl">
            <FileText className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Main Splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Risk Alerts Feed */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-red-500" />
              Patient Risk Warnings & Alerts
            </h3>

            {alerts.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No active high-risk alerts. All patient profiles are stable.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {alerts.map((alert) => (
                  <div key={alert._id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-red-50/20 dark:bg-red-950/5 border border-red-200/20 dark:border-red-950/20 rounded-2xl gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={alert.userId?.avatar} name={alert.userId?.name} size="sm" />
                      <div>
                        <span className="text-xs font-bold text-gray-800 dark:text-white">{alert.userId?.name}</span>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          Screening: {alert.conditionType} | Score: {alert.riskScore}%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between">
                      <RiskBadge risk={alert.riskLevel} />
                      <Link to={`/doctor/patient/${alert.userId?._id}?verify=${alert._id}`}>
                        <Button variant="outline" size="sm" className="py-1 px-3 text-[10px] rounded-lg">
                          Verify Check
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Roster of patients */}
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
              Assigned Patient Roster
            </h3>
            {patients.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No patients assigned yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-surface-darkTertiary text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 dark:border-gray-800/10">
                      <th className="p-4 pl-6">Patient Name</th>
                      <th className="p-4">Email Address</th>
                      <th className="p-4 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-surface-darkTertiary">
                    {patients.map((pat) => (
                      <tr key={pat._id} className="hover:bg-gray-50/50 dark:hover:bg-surface-darkTertiary/20 transition">
                        <td className="p-4 pl-6 font-bold text-gray-800 dark:text-white">
                          <div className="flex items-center gap-3">
                            <Avatar src={pat.avatar} name={pat.name} size="sm" />
                            {pat.name}
                          </div>
                        </td>
                        <td className="p-4 text-gray-500 dark:text-gray-400">{pat.email}</td>
                        <td className="p-4 pr-6 text-right">
                          <Link to={`/doctor/patient/${pat._id}`}>
                            <Button variant="outline" size="sm" className="py-1 px-3 text-[10px] rounded-lg inline-flex items-center gap-1">
                              Open File
                              <ChevronRight className="w-3 h-3" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right 1 Col: Recent Notes History */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-secondary-500" />
              Recent Consultations
            </h3>

            {metrics?.recentNotes?.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No notes recorded recently.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {metrics?.recentNotes?.map((note) => (
                  <div key={note._id} className="p-3 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-100 dark:border-gray-800/10 rounded-2xl flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-gray-800 dark:text-white">
                        {note.patientId?.name || 'Unknown Patient'}
                      </span>
                      <span className="text-gray-400 font-medium">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {note.diagnosis && (
                      <span className="text-[9px] bg-primary-100/50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 px-2 py-0.5 rounded-lg w-fit font-bold">
                        {note.diagnosis}
                      </span>
                    )}
                    <p className="text-[11px] text-gray-500 leading-relaxed truncate-2-lines mt-1">
                      {note.clinicalNotes}
                    </p>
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

export default DoctorDashboard;
