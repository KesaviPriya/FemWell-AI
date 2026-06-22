import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  ArrowLeft, Clock, Eye, Sparkles, MessageSquare, Heart, Bookmark, Share2, Plus, Check
} from 'lucide-react';
import { motion } from 'framer-motion';

export const BlogPostDetailPage = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  
  const navigate = useNavigate();

  // Scroll listener for reading progress bar
  useEffect(() => {
    const updateProgress = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', updateProgress);
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  useEffect(() => {
    const fetchBlogPost = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/blog/${slug}`);
        const data = res.data.data;
        setBlog(data);
        setLikes(data.views ? Math.round(data.views * 0.25) : 12);

        // Fetch related blogs from same category
        const relRes = await api.get(`/blog?limit=4&category=${data.category}`);
        const relList = relRes.data.data || [];
        setRelatedBlogs(relList.filter(b => b.slug !== slug));
      } catch (err) {
        console.error('[BlogDetail] Error loading post:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogPost();
  }, [slug]);

  const handleLike = () => {
    if (liked) {
      setLikes(prev => prev - 1);
    } else {
      setLikes(prev => prev + 1);
    }
    setLiked(!liked);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Retrieving Article Drafts...</span>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
        <h3 className="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider">Article Not Found</h3>
        <Link to="/blog">
          <GradientButton variant="primary">Return to Library</GradientButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-8 pb-16">
      
      {/* STICKY READING PROGRESS LINE (Fixed top) */}
      <div className="fixed top-0 left-0 w-full h-1 z-50 bg-gray-100 dark:bg-surface-darkTertiary">
        <div 
          className="h-full bg-primary-500 transition-all duration-75 ease-out" 
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Back button */}
      <div className="shrink-0">
        <Link 
          to="/blog" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Library
        </Link>
      </div>

      {/* Main Grid: Content and Related Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Article Content */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          <article className="bg-white/40 dark:bg-surface-darkSecondary/40 backdrop-blur-xl border border-gray-100 dark:border-surface-darkTertiary rounded-3xl p-6 md:p-10 shadow-md">
            
            {/* Category badge & Metadata */}
            <div className="flex items-center justify-between mb-4">
              <span className="bg-primary-500 text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
                {blog.category}
              </span>
              <div className="flex items-center gap-3.5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {blog.readTimeMinutes} min read</span>
                <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {blog.views} views</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-2xl md:text-4xl font-display font-extrabold text-gray-800 dark:text-white leading-tight mb-6">
              {blog.title}
            </h1>

            {/* Author Block */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-y border-gray-100 dark:border-surface-darkTertiary/50 py-5 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-50 text-secondary-500 border border-secondary-200 flex items-center justify-center font-bold text-sm uppercase shrink-0">
                  {blog.authorId?.name?.slice(0, 2) || 'Dr'}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 dark:text-white">{blog.authorId?.name || 'FemWell Clinician'}</h4>
                  <p className="text-[10px] text-gray-400 font-medium">Published in capstone learning center</p>
                </div>
              </div>

              <button
                onClick={() => setIsFollowing(!isFollowing)}
                className={`px-4 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all duration-200 flex items-center gap-1 ${
                  isFollowing
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-transparent border-gray-200 dark:border-surface-darkTertiary text-gray-600 dark:text-gray-300 hover:border-primary-500'
                }`}
              >
                {isFollowing ? (
                  <><Check className="w-3.5 h-3.5" /> Following</>
                ) : (
                  <><Plus className="w-3.5 h-3.5" /> Follow Author</>
                )}
              </button>
            </div>

            {/* Main Cover Image */}
            <div className="w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-8 border border-gray-100 dark:border-surface-darkTertiary">
              <img 
                src={blog.coverImageUrl || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800'} 
                alt={blog.title} 
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Tailwind Prose Content */}
            <div 
              className="prose dark:prose-invert prose-pink max-w-none text-xs md:text-sm font-sans font-medium text-gray-600 dark:text-gray-300 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            {/* Action Bar (Like, Save, Share) */}
            <div className="flex justify-between items-center mt-12 pt-6 border-t border-gray-100 dark:border-surface-darkTertiary/50">
              <div className="flex gap-4">
                <button 
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 text-xs font-bold font-mono transition ${
                    liked ? 'text-primary-500' : 'text-gray-400 hover:text-primary-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${liked ? 'fill-primary-500' : ''}`} />
                  {likes}
                </button>
                <button className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-secondary-400 transition">
                  <Bookmark className="w-4 h-4" />
                  Save
                </button>
              </div>
              <button className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-accent-500 transition">
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>

          </article>

          {/* BOTTOM CHATBOT PROMPT CTA */}
          <GlassCard variant="rose" className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-md text-center md:text-left">
              <span className="text-[8px] font-bold uppercase tracking-widest text-primary-500 bg-primary-50 dark:bg-primary-950/20 px-2 py-0.5 rounded-full border border-primary-200/50">
                Dialogue Assistance
              </span>
              <h3 className="text-sm font-bold text-gray-800 dark:text-white mt-2">
                Have specific concerns regarding {blog.category}?
              </h3>
              <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                Ask our RAG-grounded AI Wellness Assistant for diagnostic citations or lifestyle modifications about this condition.
              </p>
            </div>
            
            <GradientButton 
              variant="primary"
              icon={<MessageSquare className="w-4 h-4" />}
              onClick={() => navigate('/chatbot')}
              className="shrink-0"
            >
              Ask AI Assistant
            </GradientButton>
          </GlassCard>

        </div>

        {/* Right 1 Column: Related Sidebar */}
        <div className="flex flex-col gap-6">
          <GlassCard className="p-5">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest border-b border-gray-100 dark:border-surface-darkTertiary pb-3.5 mb-4">
              Related Articles
            </h3>

            <div className="flex flex-col gap-4">
              {relatedBlogs.length > 0 ? (
                relatedBlogs.map((rel) => (
                  <Link 
                    key={rel._id} 
                    to={`/blog/${rel.slug}`}
                    className="group flex gap-3.5 items-center hover:opacity-90"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-surface-darkTertiary">
                      <img 
                        src={rel.coverImageUrl || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400'} 
                        alt={rel.title} 
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[11px] font-bold text-gray-700 dark:text-white line-clamp-2 leading-tight group-hover:text-primary-500 transition-colors">
                        {rel.title}
                      </h4>
                      <span className="text-[9px] font-bold text-gray-400 mt-1 block font-mono">{rel.readTimeMinutes} min read</span>
                    </div>
                  </Link>
                ))
              ) : (
                <span className="text-[10px] text-gray-400 italic py-2">No other articles in this category.</span>
              )}
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default BlogPostDetailPage;
