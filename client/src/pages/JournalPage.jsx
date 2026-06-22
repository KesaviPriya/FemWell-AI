import React, { useEffect, useState } from 'react';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Toast from '../components/common/Toast.jsx';
import api from '../services/api.js';
import { BookOpen, Calendar, Book, Clock, Scale, PenTool } from 'lucide-react';

export const JournalPage = () => {
  const [entryText, setEntryText] = useState('');
  const [sleepHours, setSleepHours] = useState(7);
  const [weight, setWeight] = useState('');
  
  const [journalEntries, setJournalEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const loadJournal = async () => {
    try {
      const res = await api.get('/journal');
      setJournalEntries(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadJournal();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!entryText.trim()) return;
    setLoading(true);
    try {
      await api.post('/journal', {
        date: new Date().toISOString(),
        entryText,
        sleepHours: sleepHours ? parseFloat(sleepHours) : null,
        weight: weight ? parseFloat(weight) : null
      });
      showToast('Daily journal log entry saved.', 'success');
      setEntryText('');
      setWeight('');
      setSleepHours(7);
      loadJournal();
    } catch (err) {
      showToast(err.response?.data?.message || 'Journal logging failed.', 'danger');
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
          Daily Health Journal
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Write health observations, record sleeping hours, weight fluctuations, and review history.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Write entry form */}
        <div className="lg:col-span-1">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-6 flex items-center gap-1.5">
              <PenTool className="w-4 h-4 text-primary-500" />
              Write Today's Page
            </h3>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                  Journal Reflections *
                </label>
                <textarea
                  required
                  rows={6}
                  className="w-full text-xs font-medium px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:border-primary-500 focus:bg-white dark:bg-surface-darkTertiary dark:border-surface-darkTertiary dark:focus:border-primary-500 dark:focus:bg-surface-darkSecondary focus:outline-none resize-none text-gray-800 dark:text-white transition"
                  placeholder="Document physiological cycles, sleep quality, fatigue factors, or mental patterns..."
                  value={entryText}
                  onChange={(e) => setEntryText(e.target.value)}
                />
              </div>

              <Input
                label="Sleep Duration (Hours)"
                type="number"
                step="0.5"
                min="0"
                max="24"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                icon={<Clock className="w-4 h-4 text-gray-400" />}
              />

              <Input
                label="Body Weight (kg) - Optional"
                type="number"
                step="0.1"
                placeholder="e.g. 62.4"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                icon={<Scale className="w-4 h-4 text-gray-400" />}
              />

              <Button type="submit" variant="primary" loading={loading} disabled={loading} className="w-full mt-2">
                Save Page Entry
              </Button>
            </form>
          </Card>
        </div>

        {/* History column */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Book className="w-4 h-4 text-secondary-500" />
              Journal History Logs
            </h3>

            {journalEntries.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No journal logs recorded yet. Start writing today!</p>
            ) : (
              <div className="flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-1">
                {journalEntries.map((entry) => (
                  <div key={entry._id} className="p-4 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-150 dark:border-gray-850/10 rounded-2xl text-xs flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 border-b border-gray-200/20 pb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(entry.date || entry.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex gap-2">
                        {entry.sleepHours && (
                          <span className="bg-primary-100/30 dark:bg-primary-950/10 px-2 py-0.5 rounded text-primary-500">
                            Sleep: {entry.sleepHours} hrs
                          </span>
                        )}
                        {entry.weight && (
                          <span className="bg-secondary-100/30 dark:bg-secondary-950/10 px-2 py-0.5 rounded text-secondary-500">
                            Weight: {entry.weight} kg
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 font-medium leading-relaxed mt-1">
                      {entry.entryText}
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

export default JournalPage;
