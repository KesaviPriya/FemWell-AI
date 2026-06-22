import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles, Maximize2 } from 'lucide-react';
import GlassCard from './GlassCard.jsx';
import GradientButton from './GradientButton.jsx';

export const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello! I am your FemWell AI Assistant. Ask me anything about women\'s preventive health, cycles, or symptoms.', isUser: false }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleToggle = () => setIsOpen(!isOpen);

  const handleSend = async (text) => {
    if (!text.trim()) return;

    // Append User message
    const userMsg = { id: Date.now(), text, isUser: true };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Temporary simple Q&A matching before the full chatbot page integration in Phase 5
      setTimeout(() => {
        let aiResponse = 'Thank you for reaching out. For comprehensive disease screening and hormone analysis, please complete a formal assessment or upload your blood work, or open the Full Chat for details.';
        
        const query = text.toLowerCase();
        if (query.includes('pcos') || query.includes('pcod')) {
          aiResponse = 'Polycystic Ovary Syndrome (PCOS) is a hormonal disorder common among women of reproductive age. Common symptoms include irregular periods, excess hair growth (hirsutism), acne, and weight gain. Early preventive screening and low-GI dietary changes can help manage symptoms.';
        } else if (query.includes('thyroid') || query.includes('hypo') || query.includes('hyper')) {
          aiResponse = 'Thyroid disorders can disrupt metabolic functions. Hypothyroidism (underactive) often causes fatigue, weight gain, and cold intolerance, while hyperthyroidism (overactive) causes rapid heart rate, weight loss, and heat intolerance. A standard TSH blood panel is recommended.';
        } else if (query.includes('cycle') || query.includes('period')) {
          aiResponse = 'Healthy menstrual cycles typically range from 21 to 35 days, with bleeding lasting 3 to 7 days. Tracking cycle variations, flow, and standard deviation of lengths helps evaluate endocrine regularity.';
        }

        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, text: aiResponse, isUser: false }
        ]);
        setLoading(false);
      }, 1000);
    } catch (err) {
      setLoading(false);
    }
  };

  const handlePillClick = (query) => {
    handleSend(query);
  };

  const navigateToFullChat = () => {
    setIsOpen(false);
    navigate('/chatbot');
  };

  const quickPills = [
    'PCOS symptoms',
    'Thyroid health',
    'Cycle irregularity'
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      {/* Floating Action Button */}
      <motion.button
        onClick={handleToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gradient-hero text-white shadow-glow-primary hover:shadow-glow-secondary flex items-center justify-center focus:outline-none"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <MessageSquare className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-accent rounded-full border border-white animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Mini Chat Drawer Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className="absolute bottom-16 right-0 w-[340px] md:w-[360px]"
          >
            <GlassCard className="p-0 border-primary/20 shadow-glass-hover flex flex-col h-[480px] overflow-hidden" hoverable={false}>
              {/* Header */}
              <div className="px-5 py-4 border-b border-primary/10 bg-primary/5 dark:bg-surfaceDark-tertiary flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-hero flex items-center justify-center text-white">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-text dark:text-white flex items-center gap-1.5 font-display">
                      FemWell Assistant
                    </h4>
                    <span className="text-[9px] font-bold text-accent uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-accent rounded-full animate-ping" />
                      Online
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={navigateToFullChat}
                    title="Maximize chat"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5 transition"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleToggle}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 hide-scrollbar">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`
                        max-w-[80%] text-xs px-3.5 py-2.5 rounded-2xl leading-relaxed font-medium
                        ${
                          msg.isUser
                            ? 'bg-gradient-primary text-white rounded-tr-none shadow-sm'
                            : 'bg-white dark:bg-surfaceDark-tertiary text-text dark:text-gray-100 rounded-tl-none border border-primary/10 shadow-sm'
                        }
                      `}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-surfaceDark-tertiary text-text dark:text-gray-100 rounded-2xl rounded-tl-none px-3.5 py-2.5 border border-primary/10 shadow-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Action Pills (Only visible when input is clean) */}
              {inputText.trim() === '' && (
                <div className="px-4 py-2 flex gap-1.5 overflow-x-auto shrink-0 hide-scrollbar bg-gray-50/20 dark:bg-transparent">
                  {quickPills.map((pill, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePillClick(pill)}
                      className="shrink-0 text-[10px] font-bold text-secondary dark:text-secondary-light border border-secondary/20 hover:border-secondary/50 rounded-full px-3 py-1 bg-white/40 dark:bg-surfaceDark-tertiary hover:bg-secondary/5 transition duration-200"
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              )}

              {/* Footer Input */}
              <div className="p-4 border-t border-primary/10 shrink-0 bg-white/40 dark:bg-transparent">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend(inputText);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a wellness question..."
                    className="flex-1 text-xs font-medium px-4 py-2.5 rounded-full border border-primary/15 bg-white/80 dark:bg-surfaceDark-tertiary dark:border-primary/15 text-text dark:text-white focus:outline-none focus:border-primary transition"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="w-9 h-9 rounded-full bg-gradient-primary text-white flex items-center justify-center disabled:opacity-50 disabled:pointer-events-none hover:shadow-glow-primary active:scale-95 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
                <p className="text-[8px] text-center text-text-muted dark:text-gray-500 mt-2 tracking-wide font-medium">
                  FemWell AI provides wellness screening guidance. Always consult a clinician.
                </p>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FloatingChatbot;
