import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  MessageSquare, Trash2, Send, Plus, Sparkles, Copy, Check, Info, Bot, User, Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ChatbotPage = () => {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Typewriter states
  const [typingMessageId, setTypingMessageId] = useState(null);
  const [displayedText, setDisplayedText] = useState('');
  
  // Suggested follow-ups states
  const [suggestedFollowUpsState, setSuggestedFollowUpsState] = useState([]);
  const [revealFollowUps, setRevealFollowUps] = useState(false);

  const chatBottomRef = useRef(null);

  const loadSessions = async (autoSelect = true) => {
    try {
      const res = await api.get('/chat/sessions');
      const data = res.data.data || [];
      setSessions(data);
      if (autoSelect && data.length > 0 && !activeSessionId) {
        setActiveSessionId(data[0]._id);
      }
    } catch (err) {
      console.error('[ChatbotPage] Error loading sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const loadMessages = async (sessId) => {
    if (!sessId) return;
    setLoadingMessages(true);
    try {
      const res = await api.get(`/chat/sessions/${sessId}/messages`);
      setMessages(res.data.data || []);
      setTypingMessageId(null);
      setDisplayedText('');
      setSuggestedFollowUpsState([]);
      setRevealFollowUps(false);
    } catch (err) {
      console.error('[ChatbotPage] Error loading messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (activeSessionId) {
      loadMessages(activeSessionId);
    } else {
      setMessages([]);
    }
  }, [activeSessionId]);

  // Scroll to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, displayedText]);

  const handleCreateSession = async () => {
    try {
      const res = await api.post('/chat/sessions', { title: 'New Chat' });
      const newSession = res.data.data;
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSession._id);
    } catch (err) {
      console.error('[ChatbotPage] Error creating session:', err);
    }
  };

  const handleDeleteSession = async (sessId, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/chat/sessions/${sessId}`);
      setSessions(prev => prev.filter(s => s._id !== sessId));
      if (activeSessionId === sessId) {
        setActiveSessionId(null);
      }
    } catch (err) {
      console.error('[ChatbotPage] Error deleting session:', err);
    }
  };

  // Typewriter streaming effect simulation
  const typeText = (text, messageId) => {
    setTypingMessageId(messageId);
    setDisplayedText('');
    let idx = 0;
    const interval = setInterval(() => {
      setDisplayedText(prev => prev + text.charAt(idx));
      idx++;
      if (idx >= text.length) {
        clearInterval(interval);
        // After finishing, commit to messages array and clear typing states
        setMessages(prev => 
          prev.map(m => m._id === messageId ? { ...m, content: text } : m)
        );
        setTypingMessageId(null);
        setDisplayedText('');
        setRevealFollowUps(true);
      }
    }, 12); // Speed of characters
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim() || !activeSessionId || sendingMessage) return;

    setInputText('');
    setSendingMessage(true);
    setSuggestedFollowUpsState([]);
    setRevealFollowUps(false);

    // Add temporary user message
    const tempUserMsg = {
      _id: 'temp-user',
      role: 'user',
      content: text,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const res = await api.post(`/chat/sessions/${activeSessionId}/messages`, { content: text });
      const { userMessage, assistantMessage, suggestedFollowUps } = res.data.data;

      // Save follow-ups returned by the API
      setSuggestedFollowUpsState(suggestedFollowUps || []);

      // Update user message with final DB version and add temporary blank assistant message
      setMessages(prev => [
        ...prev.filter(m => m._id !== 'temp-user'),
        userMessage,
        { ...assistantMessage, content: '' } // blank content to fill with typewriter
      ]);

      // Stream the assistant message
      typeText(assistantMessage.content, assistantMessage._id);
      
      // Update session title list if it updated on server
      loadSessions(false);

    } catch (err) {
      console.error('[ChatbotPage] Send failed:', err);
      // Remove temp message on error
      setMessages(prev => prev.filter(m => m._id !== 'temp-user'));
    } finally {
      setSendingMessage(false);
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const suggestedQuestions = [
    'What are the primary symptoms of PCOS?',
    'How do I test my TSH levels for thyroid?',
    'What is a Rotterdam diagnostic criteria?',
    'Suggest a low-GI breakfast replacement.'
  ];

  if (loadingSessions) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Waking Health Assistant...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-8.5rem)] md:h-[calc(100vh-8rem)]">
      {/* Title */}
      <div className="shrink-0">
        <SectionHeader 
          eyebrow="RAG-Powered Chatbot"
          title="Clinical Health Assistant"
          subtitle="Query preventive health concepts grounded in vetted medical guidelines. HIPAA secure."
        />
      </div>

      {/* Two-Panel Box */}
      <div className="flex-1 min-h-0 flex border border-gray-150 dark:border-surface-darkTertiary rounded-3xl overflow-hidden bg-white/20 dark:bg-surface-darkSecondary/20 backdrop-blur-xl shadow-lg">
        
        {/* LEFT PANEL: Sessions Sidebar */}
        <div className="w-60 md:w-64 border-r border-gray-150 dark:border-surface-darkTertiary flex flex-col justify-between shrink-0 bg-white/40 dark:bg-surface-darkSecondary/40">
          
          {/* New Chat CTA */}
          <div className="p-4 border-b border-gray-150 dark:border-surface-darkTertiary">
            <GradientButton 
              variant="secondary" 
              fullWidth 
              icon={<Plus className="w-4 h-4" />}
              onClick={handleCreateSession}
            >
              New Chat
            </GradientButton>
          </div>

          {/* Session list */}
          <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-1.5 scrollbar-thin">
            {sessions.map((sess) => {
              const isActive = activeSessionId === sess._id;
              return (
                <div
                  key={sess._id}
                  onClick={() => setActiveSessionId(sess._id)}
                  className={`group flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all duration-200 border ${
                    isActive
                      ? 'bg-secondary-50 border-secondary-100 dark:bg-secondary-950/20 dark:border-secondary-950/40 text-secondary-700 dark:text-secondary-300'
                      : 'bg-transparent border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50/50 dark:hover:bg-surface-darkSecondary/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageSquare className="w-4 h-4 shrink-0 text-gray-400" />
                    <span className="text-xs font-bold truncate pr-1">
                      {sess.title}
                    </span>
                  </div>
                  
                  <button
                    onClick={(e) => handleDeleteSession(sess._id, e)}
                    className="p-1 hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-400 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0"
                    title="Delete Chat"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Sidebar Footer info */}
          <div className="p-4 border-t border-gray-100 dark:border-surface-darkTertiary bg-gray-50/35 dark:bg-surface-darkSecondary/30 text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">
            Private Chat History
          </div>
        </div>

        {/* RIGHT PANEL: Active Chat Screen */}
        <div className="flex-1 flex flex-col min-w-0 bg-white/20 dark:bg-surface-darkSecondary/20">
          
          {activeSessionId ? (
            <>
              {/* Messages viewport */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-4.5 scrollbar-thin">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isTypingActive = typingMessageId === msg._id;
                  const currentText = isTypingActive ? displayedText : msg.content;
                  const isCopied = copiedId === msg._id;

                  return (
                    <div 
                      key={msg._id}
                      className={`flex gap-3 max-w-[85%] md:max-w-[75%] ${
                        isUser ? 'self-end flex-row-reverse' : 'self-start'
                      }`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm ${
                        isUser 
                          ? 'bg-primary-50 border-primary-200 text-primary-600' 
                          : 'bg-secondary-50 border-secondary-200 text-secondary-600'
                      }`}>
                        {isUser ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
                      </div>

                      {/* Text Bubble */}
                      <div className="flex flex-col gap-1">
                        <div className={`p-4 rounded-3xl text-xs font-medium leading-relaxed group relative border ${
                          isUser
                            ? 'bg-primary-500 border-primary-500 text-white shadow-primary-500/10 rounded-tr-none'
                            : 'bg-white/70 dark:bg-surface-darkSecondary/70 border-gray-150 dark:border-surface-darkTertiary text-gray-700 dark:text-gray-200 shadow-sm rounded-tl-none'
                        }`}>
                          <p className="whitespace-pre-line">{currentText}</p>

                          {/* Copy-on-hover button for AI messages */}
                          {!isUser && !isTypingActive && msg.content && (
                            <button
                              onClick={() => handleCopyText(msg.content, msg._id)}
                              className="absolute top-2.5 right-2.5 p-1 bg-white dark:bg-surface-darkSecondary hover:bg-gray-50 border border-gray-100 dark:border-surface-darkTertiary rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                              title="Copy response"
                            >
                              {isCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Loading state indicator */}
                {sendingMessage && !typingMessageId && (
                  <div className="flex gap-3 self-start max-w-[75%]">
                    <div className="w-8 h-8 rounded-full bg-secondary-50 border border-secondary-200 text-secondary-600 flex items-center justify-center shrink-0 shadow-sm">
                      <Bot className="w-4.5 h-4.5" />
                    </div>
                    <div className="p-4 bg-white/70 dark:bg-surface-darkSecondary/70 border border-gray-150 dark:border-surface-darkTertiary text-gray-400 rounded-3xl rounded-tl-none flex items-center gap-1.5 text-xs font-bold">
                      <Loader size="sm" />
                      Synthesizing clinical knowledge...
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Input Area */}
              <div className="shrink-0 p-4 border-t border-gray-150 dark:border-surface-darkTertiary bg-white/50 dark:bg-surface-darkSecondary/50 flex flex-col gap-3">
                {/* 4 Suggested Pills (Only shown when session is empty/new) */}
                {messages.length === 0 && (
                  <div className="flex flex-wrap gap-2 justify-center mb-1">
                    {suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(q)}
                        className="px-3 py-1.5 bg-white hover:bg-gray-50 dark:bg-surface-darkSecondary dark:hover:bg-surface-darkTertiary text-[10px] font-bold text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white rounded-full border border-gray-150 dark:border-surface-darkTertiary transition-all duration-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {/* AI Suggested Follow-up Pills */}
                {revealFollowUps && suggestedFollowUpsState.length > 0 && (
                  <div className="flex flex-wrap gap-2 justify-center mb-1 animate-fadeIn">
                    {suggestedFollowUpsState.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(q)}
                        className="px-3 py-1.5 bg-secondary-50 hover:bg-secondary-100 dark:bg-secondary-950/20 dark:hover:bg-secondary-950/40 text-[10px] font-bold text-secondary-600 hover:text-secondary-800 dark:text-secondary-300 dark:hover:text-white rounded-full border border-secondary-200/50 dark:border-secondary-950/30 transition-all duration-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {/* Form input */}
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex gap-3 items-center"
                >
                  <input
                    type="text"
                    placeholder="Ask about PCOS, thyroid guidelines, food parameters, or exercise advice..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    disabled={sendingMessage || typingMessageId}
                    className="flex-1 px-4 py-3 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-2xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-medium transition-all duration-200"
                  />
                  <button
                    type="submit"
                    disabled={sendingMessage || typingMessageId || !inputText.trim()}
                    className="p-3 bg-secondary-500 hover:bg-secondary-600 disabled:bg-gray-100 disabled:dark:bg-surface-darkTertiary text-white disabled:text-gray-400 rounded-2xl transition-all duration-200 shadow-md shadow-secondary-500/10 shrink-0"
                  >
                    <Send className="w-4.5 h-4.5" />
                  </button>
                </form>

                {/* Medical Disclaimer */}
                <div className="flex gap-2 items-start text-[9px] text-gray-400 font-medium leading-normal select-none">
                  <Info className="w-3.5 h-3.5 shrink-0 text-gray-400 mt-0.5" />
                  <span>
                    Educational guidance only. Not diagnostic advice. Grounded in clinical data structures.
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="p-4 bg-secondary-50 dark:bg-secondary-950/20 border border-secondary-100 dark:border-secondary-950/30 text-secondary-600 dark:text-secondary-400 rounded-3xl mb-4">
                <Bot className="w-10 h-10 animate-bounce" />
              </div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider">
                Select or Start a Chat
              </h3>
              <p className="text-xs text-gray-400 mt-1.5 max-w-xs leading-relaxed">
                Choose an existing dialogue session from the left drawer panel, or click the "New Chat" button to compile fresh inquiries.
              </p>
              <GradientButton 
                variant="secondary" 
                icon={<Plus className="w-4 h-4" />}
                className="mt-6"
                onClick={handleCreateSession}
              >
                Start Dialogue
              </GradientButton>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default ChatbotPage;
