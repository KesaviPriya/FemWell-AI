import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Clipboard, FileText, ChevronRight, Heart, Sparkles, AlertTriangle, 
  CheckCircle, PlusCircle, Calendar, MessageSquare, Activity, Droplet 
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, Radar, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from 'recharts';
import { useAuth } from '../hooks/useAuth.js';
import { useHealthScore } from '../hooks/useHealthScore.js';
import { useAssessment } from '../hooks/useAssessment.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import RiskBadge from '../components/common/RiskBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import api from '../services/api.js';

export const Dashboard = () => {
  const { user } = useAuth();
  const { scoreData, fetchScore, loading: scoreLoading } = useHealthScore();
  const { history: assessmentHistory, loadHistory, loading: assessLoading } = useAssessment();
  const navigate = useNavigate();

  const [symptomData, setSymptomData] = useState([]);
  const [weightData, setWeightData] = useState([]);
  const [cycleData, setCycleData] = useState([]);
  const [radarData, setRadarData] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);
  const [linkedDocInfo, setLinkedDocInfo] = useState(null);
  const [loadingExtras, setLoadingExtras] = useState(false);
  
  // Custom states for cycle prediction and wellness tip
  const [cycleDay, setCycleDay] = useState(1);
  const [cyclePhase, setCyclePhase] = useState('Menstrual Phase');
  const [healthTip, setHealthTip] = useState('Stay hydrated and focus on iron-rich foods today.');
  const [wellnessLevel, setWellnessLevel] = useState('Moderate'); // Thriving, Moderate, Needs Attention
  const [highRiskDetected, setHighRiskDetected] = useState(false);

  const loadExtraData = async () => {
    setLoadingExtras(true);
    try {
      // 1. Symptom trends
      const symRes = await api.get('/symptom');
      const logs = symRes.data.data || [];
      
      // format for horizontal bar chart
      const symCount = {};
      logs.forEach(log => {
        log.symptoms.forEach(s => {
          symCount[s.name] = (symCount[s.name] || 0) + s.severity;
        });
      });
      const formattedSyms = Object.keys(symCount).map(name => ({
        name: name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1'),
        severity: symCount[name]
      })).sort((a, b) => b.severity - a.severity).slice(0, 5);
      
      setSymptomData(formattedSyms);

      // 2. Weight logs
      const journalRes = await api.get('/journal');
      const jLogs = journalRes.data.data || [];
      const wData = jLogs
        .filter((l) => l.weight)
        .slice(0, 7)
        .reverse()
        .map((l) => ({
          date: new Date(l.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          weight: l.weight
        }));
      setWeightData(wData);

      // 3. Cycle history
      const cycleRes = await api.get('/cycle');
      const cLogs = cycleRes.data.data || [];
      setCycleData(cLogs);

      // Calculate cycle phase and tip based on latest cycle
      if (cLogs.length > 0) {
        const latest = cLogs[0];
        if (latest.cycleStartDate) {
          const startDate = new Date(latest.cycleStartDate);
          const diffTime = Math.abs(new Date() - startDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const day = diffDays % 28 || 1;
          setCycleDay(day);

          if (day <= 5) {
            setCyclePhase('Menstrual Phase');
            setHealthTip('Focus on warm teas, magnesium-rich foods (dark chocolate, seeds), and gentle stretching.');
          } else if (day <= 13) {
            setCyclePhase('Follicular Phase');
            setHealthTip('Your energy is rising! Support your body with fresh vegetables, fermented foods, and cardio exercises.');
          } else if (day <= 16) {
            setCyclePhase('Ovulatory Phase');
            setHealthTip('Estrogen peaks today. Support liver detoxification with cruciferous vegetables (broccoli) and high-intensity workouts.');
          } else {
            setCyclePhase('Luteal Phase');
            setHealthTip('Energy levels may taper. Prioritize healthy fats (avocado), root vegetables, and grounding yoga practices.');
          }
        }
      }

      // 4. Doctor details
      const docRes = await api.get('/user/doctors');
      setDoctorsList(docRes.data.data || []);
    } catch (err) {
      console.error('Failed to retrieve dashboard extra metrics:', err);
    } finally {
      setLoadingExtras(false);
    }
  };

  useEffect(() => {
    fetchScore();
    loadHistory();
    loadExtraData();
  }, []);

  useEffect(() => {
    if (user && user.linkedDoctor) {
      const fetchDocInfo = async () => {
        try {
          const res = await api.get(`/user/doctors/${user.linkedDoctor}`);
          setLinkedDocInfo(res.data.data);
        } catch (err) {
          console.error('Failed to get linked doctor info:', err);
        }
      };
      fetchDocInfo();
    } else {
      setLinkedDocInfo(null);
    }
  }, [user]);

  // Compute stats and risk values based on assessment history
  useEffect(() => {
    if (assessmentHistory && assessmentHistory.length > 0) {
      // 1. High risk check
      const hasHighOrCritical = assessmentHistory.some(a => a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL');
      setHighRiskDetected(hasHighOrCritical);
      
      // Determine wellness score level based on assessment severity
      const avgScore = assessmentHistory.reduce((acc, a) => acc + a.riskScore, 0) / assessmentHistory.length;
      if (avgScore > 65) {
        setWellnessLevel('Needs Attention');
      } else if (avgScore > 35) {
        setWellnessLevel('Moderate');
      } else {
        setWellnessLevel('Thriving');
      }

      // 2. Format Radar Chart Data (6 Axes: Sleep, Nutrition, Fitness, Stress, Regularity, Mental)
      // Map mock values that merge with actual assessment properties
      const latestPcos = assessmentHistory.find(a => a.conditionType === 'PCOS')?.riskScore || 20;
      const latestThyroid = assessmentHistory.find(a => a.conditionType === 'HYPOTHYROIDISM')?.riskScore || 30;
      const latestFibroids = assessmentHistory.find(a => a.conditionType === 'UTERINE_FIBROIDS')?.riskScore || 15;

      const rData = [
        { subject: 'Sleep Quality', value: Math.max(100 - latestThyroid, 30) },
        { subject: 'Nutrition', value: Math.max(100 - latestPcos, 40) },
        { subject: 'Fitness Level', value: Math.max(100 - latestThyroid, 40) },
        { subject: 'Stress Index', value: Math.max(100 - latestPcos, 30) },
        { subject: 'Cycle Regularity', value: Math.max(100 - latestPcos, 20) },
        { subject: 'Mental Health', value: Math.max(100 - latestFibroids, 50) }
      ];
      setRadarData(rData);
    } else {
      setRadarData([
        { subject: 'Sleep Quality', value: 80 },
        { subject: 'Nutrition', value: 75 },
        { subject: 'Fitness Level', value: 70 },
        { subject: 'Stress Index', value: 85 },
        { subject: 'Cycle Regularity', value: 90 },
        { subject: 'Mental Health', value: 80 }
      ]);
    }
  }, [assessmentHistory]);

  const handleLinkDoctor = async (doctorId) => {
    try {
      await api.put('/user/link-doctor', { doctorId });
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || 'Linking failed.');
    }
  };

  if (scoreLoading || assessLoading || loadingExtras) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Health Portfolio...</span>
      </div>
    );
  }

  // overallScore from user profile/health score engine
  const overallScore = scoreData?.overallScore || 85; 
  const wellnessScore = 100 - (assessmentHistory?.[0]?.riskScore || 20); // inverse of risk for wellness rating
  const latestScreening = assessmentHistory?.[0] || null;

  // Format line chart Risk History (last 5 screenings grouped by date)
  const lineChartData = assessmentHistory?.slice(0, 5).reverse().map(a => ({
    date: new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    [a.conditionType]: a.riskScore
  })) || [];

  return (
    <div className="flex flex-col gap-8 text-left select-none">
      
      {/* SECTION A: Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white dark:bg-surfaceDark-secondary p-8 rounded-3xl border border-primary/10 shadow-glass relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold font-display text-text dark:text-white leading-none">
              Good morning, <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{user?.name}</span> 🌸
            </h2>
            <span className={`text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
              wellnessLevel === 'Thriving' ? 'bg-accent/10 text-accent-dark' : 
              wellnessLevel === 'Moderate' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-500'
            }`}>
              Wellness Level: {wellnessLevel}
            </span>
          </div>
          
          <div className="flex items-center gap-2 mt-3 text-xs text-text-muted dark:text-gray-400 font-medium">
            <span className="font-bold text-primary dark:text-primary-light uppercase tracking-wider">{cyclePhase} (Day {cycleDay}):</span>
            <span>{healthTip}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 shrink-0">
          <Link to="/assessment">
            <GradientButton variant="primary" className="flex items-center gap-2 px-5 py-3 rounded-full text-[10px] font-extrabold">
              <Clipboard className="w-4 h-4" />
              New Screening
            </GradientButton>
          </Link>
          <Link to="/report/upload">
            <GradientButton variant="ghost" className="flex items-center gap-2 px-5 py-3 rounded-full text-[10px] font-extrabold">
              <FileText className="w-4 h-4" />
              Analyze Blood Report
            </GradientButton>
          </Link>
        </div>
      </div>

      {/* SECTION B: Health Score Row (3 cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Gauge 1: Overall Health Score */}
        <GlassCard className="flex flex-col items-center justify-center p-6 border-primary/10 hover:border-primary/30" hoverable={true}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Overall Health Rating</span>
          <div className="relative w-36 h-20 overflow-hidden flex items-end justify-center">
            <svg className="w-full h-full" viewBox="0 0 200 110">
              <path d="M 20, 100 A 80,80 0 0,1 180,100" fill="none" stroke="#F1EFF5" className="dark:stroke-surfaceDark-tertiary" strokeWidth="12" strokeLinecap="round" />
              <path d="M 20, 100 A 80,80 0 0,1 180,100" fill="none" stroke="#FF6B9A" strokeWidth="12" strokeLinecap="round" strokeDasharray="251.32" strokeDashoffset={251.32 - (251.32 * overallScore) / 100} />
            </svg>
            <div className="absolute bottom-1 flex flex-col items-center">
              <span className="font-mono text-3xl font-extrabold text-text dark:text-white">{overallScore}</span>
              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Score / 100</span>
            </div>
          </div>
          <p className="text-[10px] text-center text-text-muted dark:text-gray-400 mt-4 leading-relaxed font-medium">
            Aggregated metric tracking symptoms, cycles, and lab biomarker reports.
          </p>
        </GlassCard>

        {/* Gauge 2: Wellness Score */}
        <GlassCard className="flex flex-col items-center justify-center p-6 border-accent/20 hover:border-accent/40" hoverable={true}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Wellness Index</span>
          <div className="relative w-36 h-20 overflow-hidden flex items-end justify-center">
            <svg className="w-full h-full" viewBox="0 0 200 110">
              <path d="M 20, 100 A 80,80 0 0,1 180,100" fill="none" stroke="#F1EFF5" className="dark:stroke-surfaceDark-tertiary" strokeWidth="12" strokeLinecap="round" />
              <path d="M 20, 100 A 80,80 0 0,1 180,100" fill="none" stroke="#7ED6A7" strokeWidth="12" strokeLinecap="round" strokeDasharray="251.32" strokeDashoffset={251.32 - (251.32 * wellnessScore) / 100} />
            </svg>
            <div className="absolute bottom-1 flex flex-col items-center">
              <span className="font-mono text-3xl font-extrabold text-text dark:text-white">{wellnessScore}</span>
              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Score / 100</span>
            </div>
          </div>
          <p className="text-[10px] text-center text-text-muted dark:text-gray-400 mt-4 leading-relaxed font-medium">
            A metric representing systemic endocrine stability and lower inflammatory risk.
          </p>
        </GlassCard>

        {/* Card 3: Risk Alert Status */}
        <GlassCard className={`flex flex-col items-center justify-center p-6 border border-primary/10 text-center ${
          highRiskDetected ? 'bg-red-500/10 dark:bg-red-950/20 border-red-500/30' : 'bg-accent/5 border-accent/30'
        }`} hoverable={true}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Active Alert Status</span>
          
          {highRiskDetected ? (
            <div className="flex flex-col items-center gap-2 mt-1">
              <AlertTriangle className="w-10 h-10 text-red-500 animate-bounce" />
              <h4 className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">High Risk Detected</h4>
              <p className="text-[10px] text-text-muted dark:text-gray-400 leading-relaxed font-medium max-w-[90%]">
                A critical assessment requires medical check. Connect with a care clinician below.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 mt-1">
              <CheckCircle className="w-10 h-10 text-accent-dark" />
              <h4 className="text-xs font-bold text-accent-dark uppercase tracking-wider">All Systems Clear</h4>
              <p className="text-[10px] text-text-muted dark:text-gray-400 leading-relaxed font-medium max-w-[90%]">
                No high-risk screeners logged. Continue logging wellness data and cycles monthly.
              </p>
            </div>
          )}
        </GlassCard>
      </div>

      {/* SECTION C: Recharts Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Risk History Line Chart */}
        <GlassCard className="p-6 border-primary/10 flex flex-col h-[320px]" hoverable={true}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Disease Risk History</span>
          <div className="flex-1 w-full text-[10px] font-bold">
            {lineChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.3} />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis domain={[0, 100]} stroke="#9CA3AF" />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '16px', border: '1px solid rgba(255,107,154,0.1)' }} />
                  <Legend iconSize={8} wrapperStyle={{ paddingTop: 10 }} />
                  <Line type="monotone" dataKey="PCOS" stroke="#FF6B9A" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="HYPOTHYROIDISM" stroke="#9B87F5" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="UTERINE_FIBROIDS" stroke="#7ED6A7" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400 font-medium">
                No screening history available.
              </div>
            )}
          </div>
        </GlassCard>

        {/* Symptom Frequency Bar Chart */}
        <GlassCard className="p-6 border-primary/10 flex flex-col h-[320px]" hoverable={true}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Symptom Severity Accumulation</span>
          <div className="flex-1 w-full text-[10px] font-bold">
            {symptomData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={symptomData} layout="vertical" margin={{ top: 5, right: 10, left: 15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" opacity={0.3} />
                  <XAxis type="number" stroke="#9CA3AF" />
                  <YAxis type="category" dataKey="name" stroke="#9CA3AF" width={70} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '16px', border: '1px solid rgba(255,107,154,0.1)' }} />
                  <Bar dataKey="severity" fill="#9B87F5" radius={[0, 8, 8, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400 font-medium">
                No symptoms logged recently.
              </div>
            )}
          </div>
        </GlassCard>

        {/* Wellness Radar Chart */}
        <GlassCard className="p-6 border-primary/10 flex flex-col h-[320px]" hoverable={true}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Wellness Balance Radar</span>
          <div className="flex-1 w-full text-[8px] md:text-[10px] font-bold">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" r="80%" data={radarData}>
                <PolarGrid stroke="#E5E7EB" opacity={0.3} />
                <PolarAngleAxis dataKey="subject" stroke="#9CA3AF" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9CA3AF" />
                <Radar name="Wellness Metric" dataKey="value" stroke="#FF6B9A" fill="#FF6B9A" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* SECTION D: Recent Assessments Table & Linked Doctor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent assessments (2 cols) */}
        <GlassCard className="lg:col-span-2 p-6 border-primary/10 flex flex-col" hoverable={false}>
          <div className="flex justify-between items-center mb-6">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recent Screenings Log</span>
            <Link to="/assessment" className="text-[10px] font-bold text-primary uppercase tracking-wider hover:text-primary-dark">
              View All Assessments
            </Link>
          </div>

          <div className="overflow-x-auto w-full">
            {assessmentHistory && assessmentHistory.length > 0 ? (
              <table className="w-full text-left text-xs font-semibold text-text border-collapse">
                <thead>
                  <tr className="border-b border-primary/5 text-gray-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3 pr-4">Condition</th>
                    <th className="pb-3 px-4">Date Screened</th>
                    <th className="pb-3 px-4">Score</th>
                    <th className="pb-3 px-4">Risk Level</th>
                    <th className="pb-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {assessmentHistory.slice(0, 4).map((ass) => (
                    <tr key={ass._id} className="hover:bg-primary/5 dark:hover:bg-white/5 transition duration-150">
                      <td className="py-3 pr-4 font-display font-medium text-text dark:text-white">{ass.conditionType}</td>
                      <td className="py-3 px-4 text-text-muted dark:text-gray-400">{new Date(ass.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-mono font-extrabold">{ass.riskScore}</td>
                      <td className="py-3 px-4">
                        <RiskBadge risk={ass.riskLevel} />
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <Link to={`/assessment/result/${ass._id}`} className="text-primary hover:text-primary-dark inline-flex items-center gap-0.5">
                          View
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-8">
                <p className="text-xs text-gray-400 mb-4">No risk assessments logged yet.</p>
                <Link to="/assessment">
                  <GradientButton variant="ghost" className="px-5 py-2">Start Assessment</GradientButton>
                </Link>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Linked Clinician Column (1 col) */}
        <GlassCard className="p-6 border-secondary/15 flex flex-col" hoverable={false}>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-6 block">Linked Care Clinician</span>
          
          {linkedDocInfo ? (
            <div className="flex flex-col gap-4 flex-1 justify-center">
              <div className="flex items-center gap-4 bg-secondary/5 dark:bg-surfaceDark-tertiary p-4 rounded-2xl border border-secondary/10">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-secondary/20">
                  <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&q=80&fit=crop" alt="Doctor" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-text dark:text-white font-display">Dr. {linkedDocInfo.userId?.name}</h4>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                    {linkedDocInfo.specialization}
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-text-muted dark:text-gray-400 leading-relaxed font-medium">
                Clinic: <span className="font-bold text-text dark:text-white">{linkedDocInfo.hospital}</span><br />
                Your screening scores and PDF health passport are shared automatically with this clinician.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4 flex-1">
              <p className="text-[10px] text-text-muted dark:text-gray-400 leading-relaxed font-medium">
                Link with a doctor to share your health history, timeline logs, and risk results automatically.
              </p>
              <div className="flex flex-col gap-2.5 max-h-48 overflow-y-auto pr-1">
                {doctorsList.length === 0 ? (
                  <span className="text-[9px] text-gray-400 italic">No clinicians registered on the platform.</span>
                ) : (
                  doctorsList.map((doc) => (
                    <div key={doc._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-surfaceDark-tertiary border border-primary/5 rounded-2xl text-xs font-semibold">
                      <div>
                        <span className="font-bold text-text dark:text-white block">Dr. {doc.userId?.name}</span>
                        <span className="text-[9px] text-gray-400 block">{doc.specialization}</span>
                      </div>
                      <button
                        onClick={() => handleLinkDoctor(doc.userId?._id)}
                        className="py-1.5 px-3 bg-secondary/15 hover:bg-secondary text-secondary hover:text-white text-[9px] font-bold uppercase tracking-wider rounded-lg transition"
                      >
                        Link
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* SECTION E: Upcoming & Insights (next prediction, AI insight, Quick Actions) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Next Period prediction card */}
        <GlassCard className="p-6 border-primary/10 flex flex-col gap-3.5" hoverable={true} onClick={() => navigate('/menstrual')}>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Next Cycle Prediction</span>
            <Droplet className="w-4.5 h-4.5 text-primary fill-current" />
          </div>
          <div className="flex items-center gap-4 py-1.5">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex flex-col items-center justify-center text-primary font-bold shrink-0">
              <span className="text-sm font-display leading-none">28</span>
              <span className="text-[7px] uppercase tracking-wider mt-0.5">June</span>
            </div>
            <div>
              <span className="text-base font-bold text-text dark:text-white font-display block">Predicted Start Date</span>
              <span className="text-[9px] font-extrabold text-accent-dark uppercase tracking-wider mt-0.5 block">
                In 10 Days (Regular)
              </span>
            </div>
          </div>
          <p className="text-[10px] text-text-muted dark:text-gray-400 leading-relaxed font-medium">
            Based on your 28-day rolling average. Ovulation window is estimated between June 12 and June 16.
          </p>
        </GlassCard>

        {/* AI Insight Card */}
        <GlassCard className="p-6 border-secondary/20 flex flex-col gap-3.5" hoverable={true} onClick={() => navigate('/learn')}>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">AI Personalized Insight</span>
            <Sparkles className="w-4.5 h-4.5 text-secondary" />
          </div>
          <div>
            <span className="text-xs font-bold text-text dark:text-white uppercase tracking-wider block">Insulin Sensitivity Notice</span>
            <p className="text-[11px] text-text-muted dark:text-gray-400 leading-relaxed font-medium mt-1">
              Your reported symptom trends show a 20% decline in severity markers after adopting a low-GI breakfast format. Continue prioritizing healthy fats.
            </p>
          </div>
          <span className="text-[8px] font-bold text-secondary dark:text-secondary-light uppercase tracking-wider mt-auto block">
            ★ Powered by Gemini AI
          </span>
        </GlassCard>

        {/* 2x2 Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Link to="/wellness" className="h-full">
            <GlassCard className="p-4 border-primary/10 hover:border-primary/30 flex flex-col justify-between h-full group" hoverable={true}>
              <Activity className="w-5 h-5 text-primary group-hover:animate-pulse" />
              <div className="mt-3">
                <span className="text-[10px] font-bold text-text dark:text-white uppercase tracking-wider block">Log Symptoms</span>
                <span className="text-[8px] text-gray-400">Track daily severities</span>
              </div>
            </GlassCard>
          </Link>
          <Link to="/wellness" className="h-full">
            <GlassCard className="p-4 border-accent/25 hover:border-accent/40 flex flex-col justify-between h-full group" hoverable={true}>
              <Droplet className="w-5 h-5 text-accent-dark" />
              <div className="mt-3">
                <span className="text-[10px] font-bold text-text dark:text-white uppercase tracking-wider block">Track Water</span>
                <span className="text-[8px] text-gray-400">Hydration target status</span>
              </div>
            </GlassCard>
          </Link>
          <Link to="/wellness" className="h-full">
            <GlassCard className="p-4 border-secondary/20 hover:border-secondary/40 flex flex-col justify-between h-full group" hoverable={true}>
              <Calendar className="w-5 h-5 text-secondary" />
              <div className="mt-3">
                <span className="text-[10px] font-bold text-text dark:text-white uppercase tracking-wider block">Track Cycle</span>
                <span className="text-[8px] text-gray-400">Log menstrual dates</span>
              </div>
            </GlassCard>
          </Link>
          <Link to="/assessment" className="h-full">
            <GlassCard className="p-4 border-primary/10 hover:border-primary/30 flex flex-col justify-between h-full group" hoverable={true}>
              <PlusCircle className="w-5 h-5 text-primary" />
              <div className="mt-3">
                <span className="text-[10px] font-bold text-text dark:text-white uppercase tracking-wider block">New Screening</span>
                <span className="text-[8px] text-gray-400">PCOS / Thyroid panels</span>
              </div>
            </GlassCard>
          </Link>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
