import React, { useEffect, useState } from 'react';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import Disclaimer from '../components/common/Disclaimer.jsx';
import api from '../services/api.js';
import { Search, Sparkles, BookOpen, HelpCircle, ChevronDown, CheckCircle2 } from 'lucide-react';

export const LearningCenterPage = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  
  const [faqs, setFaqs] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [openFaqIdx, setOpenFaqIdx] = useState(null);

  const loadData = async () => {
    try {
      const faqRes = await api.get('/knowledge/faq');
      setFaqs(faqRes.data.data || []);

      const condRes = await api.get('/knowledge/conditions');
      setConditions(condRes.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setAnswer('');
    setSources([]);
    try {
      const res = await api.post('/knowledge/search', { query });
      const { answer: ans, sources: src } = res.data.data;
      setAnswer(ans);
      setSources(src || []);
    } catch (err) {
      setAnswer('We encountered an error processing your query. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFaqClick = (faq, index) => {
    setOpenFaqIdx(openFaqIdx === index ? null : index);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-white uppercase tracking-wider">
          Learning Center
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Ask clinical questions using our AI semantic Search, or read condition catalogues.
        </p>
      </div>

      {/* Semantic RAG Search Box */}
      <Card className="p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary-400/5 dark:bg-primary-500/5 blur-3xl rounded-full" />
        
        <form onSubmit={handleSearch} className="flex flex-col gap-4 max-w-2xl mx-auto relative">
          <h3 className="text-sm font-bold text-gray-850 dark:text-gray-200 text-center mb-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-4.5 h-4.5 text-primary-500" />
            RAG-Powered AI Health Assistant
          </h3>
          
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 text-xs font-medium px-4 py-3 rounded-2xl bg-gray-50 border border-gray-150 focus:border-primary-500 focus:bg-white dark:bg-surface-darkTertiary dark:border-surface-darkTertiary dark:focus:border-primary-500 dark:focus:bg-surface-darkSecondary focus:outline-none transition text-gray-800 dark:text-white"
              placeholder="e.g. Can PCOS cause sleep apnea or thyroid fluctuations?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button type="submit" variant="primary" loading={loading} disabled={loading || !query.trim()} className="flex items-center gap-1.5">
              <Search className="w-4 h-4" />
              Ask AI
            </Button>
          </div>
        </form>

        {/* AI Answer details */}
        {answer && (
          <div className="mt-8 border-t border-gray-100 dark:border-surface-darkTertiary pt-6 flex flex-col gap-4 max-w-3xl mx-auto">
            <div className="flex gap-2 items-center text-xs font-bold text-primary-600 dark:text-primary-400">
              <Sparkles className="w-4 h-4 text-primary-500" />
              AI Automated Answer
            </div>
            
            <p className="text-xs text-gray-650 dark:text-gray-300 leading-relaxed font-medium bg-gray-50/50 dark:bg-surface-darkTertiary/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/10">
              {answer}
            </p>

            {/* Sources list */}
            {sources.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Knowledge References:</span>
                <div className="flex flex-col gap-1.5">
                  {sources.map((s, idx) => (
                    <div key={idx} className="flex gap-2 items-start text-[11px] text-gray-500">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Split RAG FAQs and Catalogue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Curated FAQs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-primary-500" />
              Curated Educational FAQs
            </h3>

            <div className="flex flex-col gap-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIdx === index;
                return (
                  <div key={index} className="border border-gray-100 dark:border-surface-darkTertiary rounded-2xl overflow-hidden">
                    <button
                      onClick={() => handleFaqClick(faq, index)}
                      className="w-full flex justify-between items-center p-4 bg-gray-50/50 dark:bg-surface-darkTertiary/30 text-xs font-bold text-left text-gray-800 dark:text-white"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <p className="p-4 text-xs text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-surface-darkTertiary font-medium">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Condition Catalogue */}
        <div className="lg:col-span-1">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-secondary-500" />
              Prevalence Catalogue
            </h3>
            
            <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-1">
              {conditions.map((c) => (
                <div key={c.key} className="p-3.5 bg-gray-50/50 dark:bg-surface-darkTertiary/30 border border-gray-100 dark:border-gray-800/10 rounded-2xl flex flex-col gap-1">
                  <h4 className="text-xs font-bold text-gray-800 dark:text-white">{c.name}</h4>
                  <span className="text-[9px] font-bold text-secondary-500 uppercase tracking-wider mt-0.5">
                    Prevalence: {c.prevalence}
                  </span>
                  <p className="text-[11px] text-gray-400 leading-relaxed mt-1">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Disclaimer />
    </div>
  );
};

export default LearningCenterPage;
