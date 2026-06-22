import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  BookOpen, Clock, Eye, Sparkles, ChevronRight, Filter, BookOpenCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const BlogPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('ALL');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const navigate = useNavigate();

  const categories = ['ALL', 'PCOS', 'PCOD', 'THYROID', 'FIBROIDS', 'ENDOMETRIAL', 'GENERAL'];

  const fetchBlogs = async (cat = category, pg = 1, append = false) => {
    try {
      const catQuery = cat === 'ALL' ? '' : `&category=${cat}`;
      const res = await api.get(`/blog?page=${pg}&limit=6${catQuery}`);
      const list = res.data.data || [];
      const pagination = res.data.meta || {};
      
      if (append) {
        setBlogs(prev => [...prev, ...list]);
      } else {
        setBlogs(list);
      }
      
      setHasMore(list.length === 6 && (pagination.page * pagination.limit) < pagination.total);
    } catch (err) {
      console.error('[BlogPage] Error loading posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setPage(1);
    fetchBlogs(category, 1, false);
  }, [category]);

  const handleLoadMore = () => {
    const nextPg = page + 1;
    setPage(nextPg);
    fetchBlogs(category, nextPg, true);
  };

  // Hero post is the very first one
  const heroPost = blogs[0];
  const secondaryPosts = blogs.slice(1);

  if (loading && page === 1) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Opening Learning Center Archives...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <SectionHeader 
        eyebrow="Clinical Knowledge Base"
        title="Learning Center & Articles"
        subtitle="Empower your health journey with articles written by medical experts, aligned with diagnostic guidelines."
      />

      {/* Category Pills Filter */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1.5 scrollbar-thin">
        <div className="flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-200 border ${
                category === cat
                  ? 'bg-primary-500 border-primary-500 text-white shadow-sm'
                  : 'bg-white dark:bg-surface-darkSecondary border-gray-150 dark:border-surface-darkTertiary text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {blogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BookOpenCheck className="w-12 h-12 text-gray-300 dark:text-gray-600 animate-pulse" />
          <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mt-4">No Articles Found</h4>
          <p className="text-[11px] text-gray-400 max-w-xs mt-1.5 leading-relaxed">
            We couldn't locate any published pieces in this condition category at this time.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          
          {/* HERO POST CARD (Only shown on Page 1) */}
          {page === 1 && heroPost && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              onClick={() => navigate(`/blog/${heroPost.slug}`)}
              className="group cursor-pointer overflow-hidden border border-gray-150 dark:border-surface-darkTertiary bg-white/40 dark:bg-surface-darkSecondary/40 backdrop-blur-xl rounded-3xl shadow-md transition-all duration-300 flex flex-col lg:flex-row"
            >
              {/* Left 60% cover image */}
              <div className="w-full lg:w-[50%] h-64 lg:h-96 relative overflow-hidden shrink-0">
                <img 
                  src={heroPost.coverImageUrl || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800'} 
                  alt={heroPost.title} 
                  className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-primary-500 text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
                  {heroPost.category}
                </div>
              </div>

              {/* Right 40% Text info */}
              <div className="p-6 md:p-8 flex flex-col justify-between flex-1">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-4 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {heroPost.readTimeMinutes} min read</span>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {heroPost.views} views</span>
                  </div>
                  
                  <h3 className="text-xl md:text-2xl font-display font-extrabold text-gray-800 dark:text-white leading-tight group-hover:text-primary-500 transition-colors">
                    {heroPost.title}
                  </h3>
                  
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                    {heroPost.excerpt}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-gray-100 dark:border-surface-darkTertiary flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-surface-darkTertiary bg-primary-50 text-primary-500 flex items-center justify-center font-bold text-xs uppercase">
                      {heroPost.authorId?.name?.slice(0, 2) || 'Dr'}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-700 dark:text-gray-200 block">{heroPost.authorId?.name || 'FemWell Clinician'}</span>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-primary-400">{heroPost.authorId?.role || 'Clinician'}</span>
                    </div>
                  </div>

                  <span className="flex items-center gap-1 text-[10px] font-bold text-primary-500 uppercase tracking-widest group-hover:translate-x-1.5 transition-transform">
                    Read Article <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* MASONRY/GRID SECONDARY POSTS */}
          {secondaryPosts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {secondaryPosts.map((blog) => (
                <motion.div
                  key={blog._id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3 }}
                  onClick={() => navigate(`/blog/${blog.slug}`)}
                  className="group cursor-pointer bg-white/40 dark:bg-surface-darkSecondary/40 backdrop-blur-xl border border-gray-100 dark:border-surface-darkTertiary rounded-3xl p-5 flex flex-col justify-between hover:shadow-lg hover:border-primary-100 transition-all duration-200"
                >
                  <div>
                    {/* Cover image */}
                    <div className="h-44 w-full rounded-2xl overflow-hidden mb-4 relative">
                      <img 
                        src={blog.coverImageUrl || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400'} 
                        alt={blog.title} 
                        className="w-full h-full object-cover object-center group-hover:scale-102 transition duration-300"
                      />
                      <div className="absolute top-3 left-3 bg-secondary-500 text-white text-[8px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow">
                        {blog.category}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-2.5">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {blog.readTimeMinutes} min</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {blog.views} views</span>
                    </div>

                    <h4 className="text-sm font-bold text-gray-800 dark:text-white leading-snug group-hover:text-primary-500 transition-colors">
                      {blog.title}
                    </h4>

                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-gray-100 dark:border-surface-darkTertiary flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-secondary-50 text-secondary-500 flex items-center justify-center font-bold text-[10px] uppercase">
                        {blog.authorId?.name?.slice(0, 2) || 'Dr'}
                      </div>
                      <span className="text-[9px] font-bold text-gray-600 dark:text-gray-300">{blog.authorId?.name || 'FemWell Staff'}</span>
                    </div>

                    <span className="text-[9px] font-bold text-primary-500 uppercase tracking-widest flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                      Read <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center mt-4">
              <GradientButton 
                variant="ghost" 
                onClick={handleLoadMore}
                disabled={loading}
              >
                Load More Articles
              </GradientButton>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default BlogPage;
