import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Avatar from '../components/common/Avatar.jsx';
import Toast from '../components/common/Toast.jsx';
import api from '../services/api.js';
import { User, Phone, Calendar, ShieldCheck, Mail, Save } from 'lucide-react';

export const Profile = () => {
  const { user, fetchMe } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [linkedDocInfo, setLinkedDocInfo] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      if (user.dateOfBirth) {
        setDateOfBirth(new Date(user.dateOfBirth).toISOString().split('T')[0]);
      }
    }
  }, [user]);

  useEffect(() => {
    if (user && user.linkedDoctor) {
      const fetchDoc = async () => {
        try {
          const res = await api.get(`/user/doctors/${user.linkedDoctor}`);
          setLinkedDocInfo(res.data.data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchDoc();
    }
  }, [user]);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/user/profile', {
        name,
        phone,
        dateOfBirth: dateOfBirth || null
      });
      showToast('Profile credentials saved successfully.', 'success');
      fetchMe();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage('')}
        />
      )}

      {/* Profile Header */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-white uppercase tracking-wider">
          Profile Settings
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Manage your personal details, access parameters, and health configuration.
        </p>
      </div>

      {/* Main card */}
      <Card className="p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100 dark:border-surface-darkTertiary">
          <Avatar src={user?.avatar} name={name} size="lg" />
          <div className="text-center sm:text-left">
            <h3 className="text-base font-extrabold text-gray-800 dark:text-white">{name}</h3>
            <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 bg-primary-100/50 dark:bg-primary-950/20 px-3 py-1 rounded-full uppercase tracking-wider mt-1.5 inline-block">
              {user?.role === 'user' ? 'Patient Portal' : user?.role === 'doctor' ? 'Clinician' : 'Administrator'}
            </span>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            icon={<User className="w-4 h-4 text-gray-400" />}
          />

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
              Email Address (Cannot change)
            </label>
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 dark:bg-surface-darkTertiary dark:border-surface-darkTertiary text-xs text-gray-500 font-semibold select-none">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>{email}</span>
            </div>
          </div>

          <Input
            label="Phone Number"
            placeholder="e.g. +1 555-0199"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            icon={<Phone className="w-4 h-4 text-gray-400" />}
          />

          <Input
            label="Date of Birth"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            icon={<Calendar className="w-4 h-4 text-gray-400" />}
          />

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={loading}
            className="flex items-center gap-1.5 self-end mt-4 px-6"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </Button>
        </form>
      </Card>

      {/* Linked Doctor card */}
      {user?.role === 'user' && (
        <Card className="p-6">
          <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4">
            Linked Care Clinician
          </h4>
          {linkedDocInfo ? (
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-surface-darkTertiary border border-gray-100 dark:border-gray-800/10 rounded-2xl">
              <div className="flex items-center gap-3">
                <Avatar src={linkedDocInfo.userId?.avatar} name={linkedDocInfo.userId?.name} size="sm" />
                <div>
                  <h4 className="text-xs font-bold text-gray-800 dark:text-white">Dr. {linkedDocInfo.userId?.name}</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {linkedDocInfo.specialization} | {linkedDocInfo.hospital}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Linked
              </span>
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">
              No clinical practitioner has been linked. You can search and link a doctor from the home Dashboard to automatically share report analysis summaries and checkup assessments.
            </p>
          )}
        </Card>
      )}
    </div>
  );
};

export default Profile;
