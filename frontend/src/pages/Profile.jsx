import React, { useState, useEffect } from 'react';
import { User, Mail, Calendar, BookOpen, ShieldCheck, PenTool } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const { user } = useAuth();
  const [blogCount, setBlogCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserStats = async () => {
      setLoading(true);
      try {
        const res = await API.get('/blogs');
        if (res.data.success && user) {
          const userId = user.id || user._id;
          const userPosts = res.data.data.filter((blog) => {
            const authorId = typeof blog.author === 'object' ? blog.author?._id || blog.author?.id : blog.author;
            return authorId === userId;
          });
          setBlogCount(userPosts.length);
        }
      } catch (err) {
        console.error('Failed to fetch user blog stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserStats();
  }, [user]);

  if (!user) {
    return <LoadingSpinner fullScreen label="Loading user profile..." />;
  }

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Recently';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Main Profile Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/10 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-8 border-b border-slate-800">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-brand-600 to-indigo-400 text-white flex items-center justify-center text-3xl font-extrabold shadow-xl shadow-brand-600/20 shrink-0">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>

          <div className="space-y-2 text-center sm:text-left flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Authenticated Author
            </div>
            <h1 className="text-3xl font-extrabold text-white">{user.name}</h1>
            <p className="text-slate-400 text-sm flex items-center justify-center sm:justify-start gap-2">
              <Mail className="w-4 h-4 text-slate-500" />
              {user.email}
            </p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Account Created</div>
              <div className="text-lg font-bold text-slate-100 mt-0.5">{formattedDate}</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Blogs Published</div>
              <div className="text-lg font-bold text-slate-100 mt-0.5">
                {loading ? '...' : `${blogCount} ${blogCount === 1 ? 'Article' : 'Articles'}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
