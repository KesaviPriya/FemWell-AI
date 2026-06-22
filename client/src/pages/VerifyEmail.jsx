import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api.js';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import Loader from '../components/common/Loader.jsx';
import { CheckCircle2, XCircle } from 'lucide-react';

export const VerifyEmail = () => {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    const doVerify = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        setSuccess(res.data.message || 'Email verified successfully. You can now log in.');
      } catch (error) {
        setErr(error.response?.data?.message || 'Verification link is invalid or has expired.');
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      doVerify();
    }
  }, [token]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      {loading ? (
        <div className="flex flex-col items-center gap-4">
          <Loader size="lg" />
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
            Verifying your account...
          </p>
        </div>
      ) : (
        <div className="w-full max-w-sm text-center flex flex-col gap-6">
          {success ? (
            <div className="flex flex-col items-center gap-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950/50 rounded-3xl p-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                Email Verified!
              </h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
                {success}
              </p>
              <Link to="/login" className="w-full mt-4">
                <Button variant="primary" className="w-full">
                  Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-950/50 rounded-3xl p-6">
              <XCircle className="w-12 h-12 text-red-500" />
              <h3 className="text-sm font-bold text-red-800 dark:text-red-300">
                Verification Failed
              </h3>
              <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed">
                {err}
              </p>
              <Link to="/register" className="w-full mt-4">
                <Button variant="outline" className="w-full">
                  Back to Registration
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyEmail;
