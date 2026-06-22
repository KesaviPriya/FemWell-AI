import React, { useState } from 'react';
import Card from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import Input from '../common/Input.jsx';
import { ShieldAlert, Plus, X } from 'lucide-react';

export const ClinicalNoteForm = ({ onSubmit, loading = false, patientName = '' }) => {
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [recInput, setRecInput] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [followUpDate, setFollowUpDate] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  const handleAddRecommendation = () => {
    if (recInput.trim()) {
      setRecommendations([...recommendations, recInput.trim()]);
      setRecInput('');
    }
  };

  const handleRemoveRecommendation = (index) => {
    setRecommendations(recommendations.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!notes.trim()) return;
    
    onSubmit({
      clinicalNotes: notes,
      diagnosis,
      recommendations,
      followUpDate: followUpDate || null,
      isPrivate
    });
  };

  return (
    <Card className="p-6">
      <div className="border-b border-gray-100 dark:border-surface-darkTertiary pb-4 mb-6">
        <h3 className="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider">
          New Clinical Consultation Note
        </h3>
        <p className="text-[10px] text-gray-400 mt-1">
          Recording clinical findings for patient: <span className="font-extrabold text-primary-600">{patientName}</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Clinical Disclaimer Notice */}
        <div className="flex gap-2.5 items-start p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl text-[11px] text-amber-800 dark:text-amber-400 leading-relaxed">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
          <p>
            <span className="font-bold">Important:</span> FemWell AI is an educational preventive screening tool. Diagnoses or clinical entries made here are stored for capstone demonstration purposes and medical logs.
          </p>
        </div>

        {/* Diagnosis */}
        <Input
          label="Preliminary Diagnosis"
          placeholder="e.g. Suspected hyperandrogenic PCOS, Subclinical Hypothyroidism"
          value={diagnosis}
          onChange={(e) => setDiagnosis(e.target.value)}
        />

        {/* Notes */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
            Clinical Notes & Observations *
          </label>
          <textarea
            required
            rows={5}
            className="w-full text-xs font-medium px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:border-primary-500 focus:bg-white dark:bg-surface-darkTertiary dark:border-surface-darkTertiary dark:focus:border-primary-500 dark:focus:bg-surface-darkSecondary focus:outline-none transition-all duration-200 resize-none text-gray-800 dark:text-white"
            placeholder="Document patient history, symptoms reported, and physiological signs..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Recommendations list */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
            Therapeutic Recommendations
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 text-xs font-medium px-4 py-2.5 rounded-2xl bg-gray-50 border border-gray-100 dark:bg-surface-darkTertiary dark:border-surface-darkTertiary dark:focus:bg-surface-darkSecondary focus:outline-none focus:border-primary-500 focus:bg-white text-gray-800 dark:text-white"
              placeholder="e.g. Schedule transvaginal ultrasound, Morning TSH blood test"
              value={recInput}
              onChange={(e) => setRecInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRecommendation();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddRecommendation}
              className="flex items-center gap-1 border-gray-100 dark:border-surface-darkTertiary rounded-2xl"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </Button>
          </div>

          {recommendations.length > 0 && (
            <div className="flex flex-col gap-1.5 mt-2 bg-gray-50/50 dark:bg-surface-darkTertiary/30 p-3 rounded-2xl border border-gray-100 dark:border-gray-800/10">
              {recommendations.map((rec, index) => (
                <div key={index} className="flex justify-between items-center text-xs text-gray-600 dark:text-gray-400 bg-white dark:bg-surface-darkSecondary px-3 py-1.5 rounded-xl border border-gray-100 dark:border-surface-darkTertiary">
                  <span className="font-semibold truncate max-w-[85%]">{rec}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRecommendation(index)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Follow Up and privacy row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <Input
            label="Follow Up Date"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
          />

          <div className="flex items-center gap-3 pt-6">
            <input
              type="checkbox"
              id="isPrivate"
              className="w-4 h-4 rounded accent-primary-500 cursor-pointer"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
            />
            <label htmlFor="isPrivate" className="text-xs font-bold text-gray-600 dark:text-gray-400 cursor-pointer">
              Mark as Private Note (Clinician eyes only)
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={!notes.trim() || loading}
          >
            Save Note Entry
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default ClinicalNoteForm;
