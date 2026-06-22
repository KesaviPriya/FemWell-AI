import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../common/Button.jsx';

export const ReportUploader = ({ onUpload, loading }) => {
  const [file, setFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setErrorMsg('');
    if (rejectedFiles && rejectedFiles.length > 0) {
      const reject = rejectedFiles[0];
      if (reject.file.size > 10 * 1024 * 1024) {
        setErrorMsg('File size exceeds 10MB limit.');
      } else {
        setErrorMsg('Invalid file type. Please upload a PDF, PNG, or JPEG.');
      }
      return;
    }
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
    noClick: !!file
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('report', file);
    onUpload(formData);
  };

  const handleClear = () => {
    setFile(null);
    setErrorMsg('');
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
            isDragActive
              ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/20'
              : 'border-gray-200 dark:border-surface-darkTertiary hover:border-primary-400 hover:bg-gray-50/50 dark:hover:bg-surface-darkTertiary/50'
          }`}
        >
          <input {...getInputProps()} />

          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center gap-3"
              >
                <div className="p-4 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-2xl">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-700 dark:text-gray-200">
                    Drag and drop your medical report here
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Supports PDF, PNG, JPEG (up to 10MB)
                  </p>
                </div>
                <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 mt-2 hover:underline">
                  Browse Files
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="selected"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-3 w-full"
              >
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="max-w-[80%]">
                  <p className="text-xs font-bold text-gray-800 dark:text-white truncate">
                    {file.name}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
                <button
                  type="submit"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubmit(e);
                  }}
                  className="flex gap-2 items-center text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-95 px-3 py-1.5 rounded-full border border-emerald-500/20 transition-all cursor-pointer z-20"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready to analyze (Click to start)
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-950/50 rounded-2xl text-xs text-red-600 dark:text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        {file && (
          <div className="flex justify-between items-center mt-2">
            <Button
              variant="outline"
              type="button"
              onClick={handleClear}
              disabled={loading}
            >
              Clear
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={loading}
              disabled={loading}
              className="flex items-center gap-2"
            >
              Start OCR Analysis
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};

export default ReportUploader;
