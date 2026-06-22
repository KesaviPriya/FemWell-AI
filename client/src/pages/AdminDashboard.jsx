import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  Users, Clipboard, FileText, CheckCircle2, ShieldAlert, Cpu, 
  Trash2, ShieldX, BookOpen, PenTool, LayoutDashboard, BarChart3, Plus, X, Search, Eye
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, BarChart, Bar 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, users, analytics, editor
  const [analytics, setAnalytics] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [blogsList, setBlogsList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search state
  const [userSearch, setUserSearch] = useState('');
  
  // Action state
  const [submitting, setSubmitting] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuspendModal, setShowSuspendModal] = useState(false);

  // Blog Editor State
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSlug, setBlogSlug] = useState('');
  const [blogCategory, setBlogCategory] = useState('PCOS');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogCover, setBlogCover] = useState('https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80&fit=crop');
  const [blogTags, setBlogTags] = useState('pcos, health, insulin');
  const [editorMode, setEditorMode] = useState('edit'); // edit, preview

  const loadAdminData = async () => {
    try {
      const analyticRes = await api.get('/admin/analytics');
      setAnalytics(analyticRes.data.data);

      const statusRes = await api.get('/admin/system/status');
      setSystemStatus(statusRes.data.data);

      const pendingRes = await api.get('/admin/doctors/pending');
      setPendingDoctors(pendingRes.data.data || []);

      const usersRes = await api.get('/admin/users?limit=30');
      setUsersList(usersRes.data.data || []);

      const blogsRes = await api.get('/blog?all=true&limit=20');
      setBlogsList(blogsRes.data.data || []);
    } catch (err) {
      console.error('[AdminPage] Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleVerifyDoctor = async (profileId) => {
    setSubmitting(true);
    try {
      await api.put(`/admin/doctors/${profileId}/verify`);
      await loadAdminData();
    } catch (err) {
      console.error('[AdminPage] Doctor verification failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateUser = async () => {
    if (!selectedUser) return;
    setSubmitting(true);
    try {
      await api.put(`/admin/users/${selectedUser._id}/deactivate`);
      setShowSuspendModal(false);
      setSelectedUser(null);
      await loadAdminData();
    } catch (err) {
      console.error('[AdminPage] Suspend user failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishBlog = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const tagArr = blogTags.split(',').map(t => t.trim()).filter(t => t !== '');
      await api.post('/blog', {
        title: blogTitle,
        slug: blogSlug || blogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        excerpt: blogExcerpt,
        content: blogContent,
        category: blogCategory,
        coverImageUrl: blogCover,
        tags: tagArr,
        isPublished: true
      });
      
      // Reset editor
      setBlogTitle('');
      setBlogSlug('');
      setBlogExcerpt('');
      setBlogContent('');
      
      setActiveTab('overview');
      await loadAdminData();
    } catch (err) {
      console.error('[AdminPage] Blog publishing failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Recharts Math
  const donutColors = ['#FF6B9A', '#FF8FB3', '#9B87F5', '#7ED6A7', '#EA4335', '#FBBC05'];
  
  const pieData = [
    { name: 'PCOS', value: 45 },
    { name: 'PCOD', value: 25 },
    { name: 'Thyroid', value: 35 },
    { name: 'Fibroids', value: 15 },
    { name: 'Endometriosis', value: 20 }
  ];

  // User search filter
  const filteredUsers = usersList.filter(user => 
    user.name?.toLowerCase().includes(userSearch.toLowerCase()) || 
    user.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Waking Administrator Command Console...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Title */}
      <SectionHeader 
        eyebrow="Platform Administration"
        title="Admin Control Panel"
        subtitle="Manage user roles, verify clinical professionals, review aggregates, and publish articles."
      />

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-surface-darkTertiary gap-2 shrink-0 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
            activeTab === 'overview'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Platform Overview
        </button>
        
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
            activeTab === 'users'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          User Management
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
            activeTab === 'analytics'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Diagnostic Analytics
        </button>

        <button
          onClick={() => setActiveTab('editor')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
            activeTab === 'editor'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white'
          }`}
        >
          <PenTool className="w-4 h-4" />
          Clinical Blog Writer
        </button>
      </div>

      {/* Content panel switch */}
      <AnimatePresence mode="wait">
        
        {/* TAB 1: Platform Overview */}
        {activeTab === 'overview' && (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <GlassCard className="p-5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Platform Users</span>
                  <h3 className="text-3xl font-extrabold font-mono text-gray-800 dark:text-white mt-1">{analytics?.totalUsers}</h3>
                </div>
                <div className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-2xl">
                  <Users className="w-5 h-5" />
                </div>
              </GlassCard>

              <GlassCard className="p-5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Screening Calculations</span>
                  <h3 className="text-3xl font-extrabold font-mono text-gray-800 dark:text-white mt-1">{analytics?.totalAssessments}</h3>
                </div>
                <div className="p-3 bg-secondary-50 dark:bg-secondary-950/20 text-secondary-600 dark:text-secondary-400 rounded-2xl">
                  <Clipboard className="w-5 h-5" />
                </div>
              </GlassCard>

              <GlassCard className="p-5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Clinical Articles</span>
                  <h3 className="text-3xl font-extrabold font-mono text-gray-800 dark:text-white mt-1">{blogsList.length}</h3>
                </div>
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-2xl">
                  <BookOpen className="w-5 h-5" />
                </div>
              </GlassCard>

              <GlassCard className="p-5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Medical Documents</span>
                  <h3 className="text-3xl font-extrabold font-mono text-gray-800 dark:text-white mt-1">{analytics?.totalReports}</h3>
                </div>
                <div className="p-3 bg-accent-50 dark:bg-accent-950/20 text-accent-600 dark:text-accent-400 rounded-2xl">
                  <FileText className="w-5 h-5" />
                </div>
              </GlassCard>
            </div>

            {/* Split row: System diagnostics & Doctor approvals */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Uptime and Services */}
              <GlassCard className="p-5 lg:col-span-1">
                <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-primary-500" />
                  Service Health
                </h3>
                <div className="flex flex-col gap-3.5 text-xs font-medium">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                    <span className="text-gray-400">Database Ready</span>
                    <span className={`font-bold px-2.5 py-0.5 rounded-full text-[9px] ${systemStatus?.database === 'CONNECTED' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{systemStatus?.database}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                    <span className="text-gray-400">Gemini Key Active</span>
                    <span className={`font-bold px-2.5 py-0.5 rounded-full text-[9px] ${systemStatus?.gemini ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>{systemStatus?.gemini ? 'ACTIVE' : 'MISSING'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                    <span className="text-gray-400">OpenAI Key Active</span>
                    <span className={`font-bold px-2.5 py-0.5 rounded-full text-[9px] ${systemStatus?.openai ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>{systemStatus?.openai ? 'ACTIVE' : 'MISSING'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-400">System Uptime</span>
                    <span className="font-bold text-gray-700 dark:text-gray-200 font-mono">{Math.round(systemStatus?.uptime / 60 || 0)} mins</span>
                  </div>
                </div>
              </GlassCard>

              {/* Pending Doctors approvals */}
              <GlassCard className="p-5 lg:col-span-2">
                <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-secondary-500" />
                  Clinician Validation Requests
                </h3>

                <div className="flex flex-col gap-3">
                  {pendingDoctors.length > 0 ? (
                    pendingDoctors.map((doc) => (
                      <div key={doc._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 border border-gray-100 dark:border-surface-darkTertiary rounded-2xl bg-white/40 dark:bg-surface-darkSecondary/40 gap-3 text-xs">
                        <div>
                          <span className="font-bold text-gray-800 dark:text-white block">{doc.userId?.name}</span>
                          <span className="text-gray-400 block">{doc.userId?.email}</span>
                          <span className="text-[10px] text-secondary-500 mt-1 block">License: {doc.licenseNumber} ({doc.specialization})</span>
                        </div>
                        <GradientButton
                          variant="primary"
                          onClick={() => handleVerifyDoctor(doc._id)}
                          loading={submitting}
                          disabled={submitting}
                        >
                          Verify & Upgrade
                        </GradientButton>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 flex flex-col items-center justify-center text-center text-gray-400 font-bold uppercase tracking-widest text-[10px]">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                      All clinicians verified
                    </div>
                  )}
                </div>
              </GlassCard>

            </div>
          </motion.div>
        )}

        {/* TAB 2: User Directory */}
        {activeTab === 'users' && (
          <motion.div 
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            {/* Search Header */}
            <div className="relative w-full max-w-md">
              <input
                type="text"
                placeholder="Search database by email or name..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
              />
              <Search className="absolute left-3.5 bottom-3 text-gray-400 w-4 h-4" />
            </div>

            {/* User Table */}
            <GlassCard className="overflow-x-auto p-0 border border-gray-150 dark:border-surface-darkTertiary">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 dark:bg-surface-darkTertiary/20 border-b border-gray-150 dark:border-surface-darkTertiary text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-surface-darkTertiary/50 font-medium">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50/35 dark:hover:bg-surface-darkTertiary/20 text-gray-700 dark:text-gray-200">
                      <td className="p-4 font-bold">{user.name}</td>
                      <td className="p-4 font-mono">{user.email}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                          user.role === 'admin' ? 'bg-red-50 text-red-650' : user.role === 'doctor' ? 'bg-secondary-50 text-secondary-650' : 'bg-gray-50 text-gray-505'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`font-bold ${user.isActive ? 'text-emerald-500' : 'text-gray-400'}`}>
                          {user.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="p-4 flex gap-2 justify-center">
                        {user.isActive && (
                          <button
                            onClick={() => { setSelectedUser(user); setShowSuspendModal(true); }}
                            className="p-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-lg"
                            title="Suspend User"
                          >
                            <ShieldX className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => { setSelectedUser(user); setShowDeleteModal(true); }}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          </motion.div>
        )}

        {/* TAB 3: Diagnostic Analytics */}
        {activeTab === 'analytics' && (
          <motion.div 
            key="analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Donut of Disease distribution */}
            <GlassCard className="p-6">
              <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
                Clinical Condition Screening Distribution (%)
              </h3>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={donutColors[index % donutColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Risk Index Distribution stacked bars */}
            <GlassCard className="p-6">
              <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">
                Risk Index Frequency Distribution
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'PCOS', low: 10, mod: 20, high: 15 },
                    { name: 'Thyroid', low: 22, mod: 8, high: 5 },
                    { name: 'Fibroids', low: 8, mod: 5, high: 2 },
                    { name: 'Endo', low: 12, mod: 6, high: 2 }
                  ]} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#A3A3A3" fontSize={10} tickLine={false} />
                    <YAxis stroke="#A3A3A3" fontSize={10} tickLine={false} />
                    <Tooltip />
                    <Legend verticalAlign="top" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                    <Bar dataKey="low" stackId="a" fill="#7ED6A7" name="Low Risk" />
                    <Bar dataKey="mod" stackId="a" fill="#9B87F5" name="Moderate" />
                    <Bar dataKey="high" stackId="a" fill="#FF6B9A" name="High Risk" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* TAB 4: Blog Writer */}
        {activeTab === 'editor' && (
          <motion.div 
            key="editor"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            <form onSubmit={handlePublishBlog} className="flex flex-col gap-5">
              
              {/* Blog Details Header Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Article Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Managing Endocrine Flares"
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    required
                    className="px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Condition Category</label>
                  <select
                    value={blogCategory}
                    onChange={(e) => setBlogCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                  >
                    <option value="PCOS">PCOS</option>
                    <option value="PCOD">PCOD</option>
                    <option value="THYROID">THYROID</option>
                    <option value="FIBROIDS">FIBROIDS</option>
                    <option value="ENDOMETRIAL">ENDOMETRIAL</option>
                    <option value="GENERAL">GENERAL</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tags (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="diet, insulin, pcos"
                    value={blogTags}
                    onChange={(e) => setBlogTags(e.target.value)}
                    className="px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                  />
                </div>
              </div>

              {/* Cover Image and Slug */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cover Image URL</label>
                  <input
                    type="text"
                    value={blogCover}
                    onChange={(e) => setBlogCover(e.target.value)}
                    className="px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Custom Slug (Optional)</label>
                  <input
                    type="text"
                    placeholder="managing-endocrine-flares"
                    value={blogSlug}
                    onChange={(e) => setBlogSlug(e.target.value)}
                    className="px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                  />
                </div>
              </div>

              {/* Excerpt */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Short Excerpt</label>
                <input
                  type="text"
                  placeholder="Provide a brief summary snippet of this article..."
                  value={blogExcerpt}
                  onChange={(e) => setBlogExcerpt(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-medium transition-all duration-200"
                />
              </div>

              {/* Editor Workspace split split */}
              <div className="flex flex-col gap-2.5">
                <div className="flex justify-between items-center bg-gray-50 dark:bg-surface-darkTertiary/30 border border-gray-150 dark:border-surface-darkTertiary px-4 py-2.5 rounded-t-2xl -mb-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Article body editor (HTML / Markdown format supported)
                  </span>
                  
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditorMode('edit')}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${editorMode === 'edit' ? 'bg-secondary-500 text-white' : 'text-gray-400'}`}
                    >
                      Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('preview')}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${editorMode === 'preview' ? 'bg-secondary-500 text-white' : 'text-gray-400'}`}
                    >
                      Live Preview
                    </button>
                  </div>
                </div>

                {editorMode === 'edit' ? (
                  <textarea
                    rows="12"
                    placeholder="<h2>Write clinical article content here...</h2>"
                    value={blogContent}
                    onChange={(e) => setBlogContent(e.target.value)}
                    required
                    className="w-full p-4 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-b-2xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-mono transition-all duration-200 resize-y"
                  />
                ) : (
                  <div className="w-full min-h-[270px] max-h-[400px] overflow-y-auto p-4 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary rounded-b-2xl">
                    <div 
                      className="prose dark:prose-invert prose-pink max-w-none text-xs leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: blogContent || '<p class="text-gray-400 italic">Body is currently blank. Start writing to preview content...</p>' }}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3.5 mt-2">
                <GradientButton 
                  type="submit" 
                  variant="primary"
                  loading={submitting}
                  disabled={submitting}
                >
                  Publish Article
                </GradientButton>
              </div>

            </form>
          </motion.div>
        )}

      </AnimatePresence>

      {/* Suspend user Modal */}
      <AnimatePresence>
        {showSuspendModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSuspendModal(false)}
              className="absolute inset-0 bg-black"
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-surface-darkSecondary border border-gray-150 dark:border-surface-darkTertiary rounded-3xl p-6 shadow-2xl z-10"
            >
              <h3 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-2">Deactivate Account</h3>
              <p className="text-xs text-gray-400 leading-normal">
                Are you sure you want to deactivate <span className="font-bold text-gray-700 dark:text-gray-200">{selectedUser.name}</span>? They will lose dashboard access instantly.
              </p>

              <div className="flex gap-3 justify-end mt-6">
                <button 
                  onClick={() => setShowSuspendModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-surface-darkTertiary text-gray-500 rounded-xl text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <GradientButton
                  variant="primary"
                  onClick={handleDeactivateUser}
                  loading={submitting}
                  disabled={submitting}
                >
                  Confirm Deactivation
                </GradientButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
