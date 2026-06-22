import React, { useEffect, useState } from 'react';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Select from '../components/common/Select.jsx';
import Toast from '../components/common/Toast.jsx';
import api from '../services/api.js';
import { Calendar, Heart, Brain, Activity, PlusCircle, CheckCircle } from 'lucide-react';

export const WellnessPage = () => {
  const [activeTab, setActiveTab] = useState('cycle'); // cycle, symptom, mood
  
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [loading, setLoading] = useState(false);

  // Cycle form state
  const [cycleStartDate, setCycleStartDate] = useState('');
  const [cycleDuration, setCycleDuration] = useState(28);
  const [cycleFlow, setCycleFlow] = useState('MODERATE');
  const [cycleHistory, setCycleHistory] = useState([]);

  // Symptom form state
  const [symptomName, setSymptomName] = useState('cramps');
  const [symptomSeverity, setSymptomSeverity] = useState(5);
  const [symptomLogs, setSymptomLogs] = useState([]);

  // Mood form state
  const [moodScore, setMoodScore] = useState(3);
  const [moodNotes, setMoodNotes] = useState('');
  const [moodHistory, setMoodHistory] = useState([]);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const loadLogs = async () => {
    try {
      const cRes = await api.get('/cycle');
      setCycleHistory(cRes.data.data || []);

      const sRes = await api.get('/symptom');
      setSymptomLogs(sRes.data.data || []);

      const mRes = await api.get('/mood');
      setMoodHistory(mRes.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleLogCycle = async (e) => {
    e.preventDefault();
    if (!cycleStartDate) return;
    setLoading(true);
    try {
      await api.post('/cycle', {
        cycleStartDate,
        durationDays: cycleDuration,
        flowIntensity: cycleFlow
      });
      showToast('Menstrual cycle logged successfully.', 'success');
      setCycleStartDate('');
      loadLogs();
    } catch (err) {
      showToast(err.response?.data?.message || 'Logging cycle failed.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleLogSymptom = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/symptom', {
        date: new Date().toISOString(),
        symptoms: [{ name: symptomName, severity: symptomSeverity }]
      });
      showToast('Symptom severity entry saved.', 'success');
      loadLogs();
    } catch (err) {
      showToast(err.response?.data?.message || 'Logging symptom failed.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleLogMood = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/mood', {
        date: new Date().toISOString(),
        moodScore,
        notes: moodNotes
      });
      showToast('Daily mood check-in complete.', 'success');
      setMoodNotes('');
      loadLogs();
    } catch (err) {
      showToast(err.response?.data?.message || 'Logging mood failed.', 'danger');
    } finally {
      setLoading(false);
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
          Wellness Trackers
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Record cycles, log symptom intensities, and save mood logs to analyze endocrine health.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex gap-2 border-b border-gray-100 dark:border-surface-darkTertiary pb-px">
        <button
          onClick={() => setActiveTab('cycle')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 transition ${
            activeTab === 'cycle'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Cycle Tracker
        </button>
        <button
          onClick={() => setActiveTab('symptom')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 transition ${
            activeTab === 'symptom'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <Activity className="w-4 h-4" />
          Symptom Logger
        </button>
        <button
          onClick={() => setActiveTab('mood')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 transition ${
            activeTab === 'mood'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <Brain className="w-4 h-4" />
          Mood Logger
        </button>
      </div>

      {/* Split grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Forms column */}
        <div className="lg:col-span-1">
          {activeTab === 'cycle' && (
            <Card className="p-6">
              <h3 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-6">Log Period Cycle</h3>
              <form onSubmit={handleLogCycle} className="flex flex-col gap-4">
                <Input
                  label="Cycle Start Date *"
                  type="date"
                  value={cycleStartDate}
                  onChange={(e) => setCycleStartDate(e.target.value)}
                  required
                />
                <Input
                  label="Duration (Days)"
                  type="number"
                  min="1"
                  max="45"
                  value={cycleDuration}
                  onChange={(e) => setCycleDuration(parseInt(e.target.value, 10))}
                  required
                />
                <Select
                  label="Flow Intensity"
                  value={cycleFlow}
                  onChange={(e) => setCycleFlow(e.target.value)}
                  options={[
                    { value: 'LIGHT', label: 'Light Flow' },
                    { value: 'MODERATE', label: 'Moderate Flow' },
                    { value: 'HEAVY', label: 'Heavy Flow' }
                  ]}
                />
                <Button type="submit" variant="primary" loading={loading} disabled={loading} className="w-full mt-2">
                  Log Cycle
                </Button>
              </form>
            </Card>
          )}

          {activeTab === 'symptom' && (
            <Card className="p-6">
              <h3 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-6">Log Symptom Intensity</h3>
              <form onSubmit={handleLogSymptom} className="flex flex-col gap-5">
                <Select
                  label="Symptom Indicator"
                  value={symptomName}
                  onChange={(e) => setSymptomName(e.target.value)}
                  options={[
                    { value: 'cramps', label: 'Pelvic Cramping' },
                    { value: 'fatigue', label: 'Chronic Fatigue' },
                    { value: 'bloating', label: 'Abdominal Bloating' },
                    { value: 'acne', label: 'Facial Acne' },
                    { value: 'headache', label: 'Migraine / Headache' },
                    { value: 'hairLoss', label: 'Hair Thinning' }
                  ]}
                />

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs font-semibold text-gray-600 dark:text-gray-300">
                    <span>Severity</span>
                    <span className="font-extrabold text-primary-600 dark:text-primary-400">{symptomSeverity} / 10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={symptomSeverity}
                    onChange={(e) => setSymptomSeverity(parseInt(e.target.value, 10))}
                    className="w-full accent-primary-500 bg-gray-150 dark:bg-surface-darkTertiary h-2 rounded-lg"
                  />
                </div>

                <Button type="submit" variant="primary" loading={loading} disabled={loading} className="w-full mt-2">
                  Log Symptom
                </Button>
              </form>
            </Card>
          )}

          {activeTab === 'mood' && (
            <Card className="p-6">
              <h3 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-6">Log Daily Mood</h3>
              <form onSubmit={handleLogMood} className="flex flex-col gap-4">
                <Select
                  label="Mood Rating"
                  value={moodScore}
                  onChange={(e) => setMoodScore(parseInt(e.target.value, 10))}
                  options={[
                    { value: 5, label: '😃 Excellent / Energetic' },
                    { value: 4, label: '🙂 Good / Stable' },
                    { value: 3, label: '😐 Neutral / Sluggish' },
                    { value: 2, label: '😔 Anxious / Stressed' },
                    { value: 1, label: '😭 Depressed / Extreme Pain' }
                  ]}
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                    Wellness Journal Notes
                  </label>
                  <textarea
                    rows={4}
                    className="w-full text-xs font-medium px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 dark:bg-surface-darkTertiary dark:border-surface-darkTertiary focus:border-primary-500 focus:bg-white dark:focus:bg-surface-darkSecondary focus:outline-none resize-none text-gray-800 dark:text-white transition"
                    placeholder="Reflections on sleep quality, mental stressors, or triggers..."
                    value={moodNotes}
                    onChange={(e) => setMoodNotes(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="primary" loading={loading} disabled={loading} className="w-full mt-2">
                  Log Mood check
                </Button>
              </form>
            </Card>
          )}
        </div>

        {/* History column */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
              Historical Wellness Entries
            </h3>

            {activeTab === 'cycle' && (
              <div className="flex flex-col gap-3">
                {cycleHistory.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No cycle histories recorded.</p>
                ) : (
                  cycleHistory.map((c) => (
                    <div key={c._id} className="flex justify-between items-center p-3.5 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs font-bold text-gray-700 dark:text-gray-300">
                      <span>Started: {new Date(c.cycleStartDate).toLocaleDateString()}</span>
                      <div className="flex gap-2">
                        <span className="bg-primary-100/50 dark:bg-primary-950/20 px-2 py-0.5 rounded text-[10px] text-primary-600">
                          {c.durationDays} Days Duration
                        </span>
                        <span className="bg-secondary-100/50 dark:bg-secondary-950/20 px-2 py-0.5 rounded text-[10px] text-secondary-600">
                          {c.flowIntensity} Flow
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'symptom' && (
              <div className="flex flex-col gap-3">
                {symptomLogs.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No symptom logs found.</p>
                ) : (
                  symptomLogs.map((log) => (
                    <div key={log._id} className="p-3.5 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs flex flex-col gap-1.5">
                      <span className="text-[10px] text-gray-400 font-bold">
                        Logged on {new Date(log.date || log.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {log.symptoms.map((s, idx) => (
                          <span key={idx} className="bg-red-50 dark:bg-red-950/20 border border-red-100/30 px-2.5 py-1 rounded-xl text-[10px] font-bold text-red-600 dark:text-red-400">
                            {s.name.toUpperCase()}: Severity {s.severity}/10
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'mood' && (
              <div className="flex flex-col gap-3">
                {moodHistory.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No mood check-ins logged.</p>
                ) : (
                  moodHistory.map((m) => (
                    <div key={m._id} className="p-3.5 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                        <span>Check-in: {new Date(m.date || m.createdAt).toLocaleDateString()}</span>
                        <span className="bg-primary-100/30 dark:bg-primary-950/10 px-2 py-0.5 rounded text-primary-500">
                          Mood Score: {m.moodScore}/5
                        </span>
                      </div>
                      {m.notes && <p className="text-xs text-gray-600 dark:text-gray-300 font-medium leading-relaxed mt-1">"{m.notes}"</p>}
                    </div>
                  ))
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WellnessPage;
