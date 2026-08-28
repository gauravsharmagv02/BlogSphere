import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Mail, Edit2, Trash2, Clock } from 'lucide-react';
import API from '../services/api';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Modal from '../components/Modal';

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await API.get(`/blogs/${id}`);
        if (res.data.success) {
          setBlog(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Blog not found or unable to load details.');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogDetails();
  }, [id]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await API.delete(`/blogs/${id}`);
      if (res.data.success) {
        navigate('/blogs');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog post');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading story details..." />;
  }

  if (error || !blog) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-6">
        <ErrorMessage message={error || 'Blog post not found'} />
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Blog Feed
        </Link>
      </div>
    );
  }

  const authorId = typeof blog.author === 'object' ? blog.author?._id || blog.author?.id : blog.author;
  const authorName = typeof blog.author === 'object' ? blog.author?.name : 'Anonymous';
  const authorEmail = typeof blog.author === 'object' ? blog.author?.email : '';
  const isOwner = user && (user.id === authorId || user._id === authorId);

  const formattedCreatedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const isUpdated = blog.updatedAt && new Date(blog.updatedAt).getTime() - new Date(blog.createdAt).getTime() > 1000;
  const formattedUpdatedDate = isUpdated
    ? new Date(blog.updatedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Controls */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {isOwner && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/blogs/edit/${blog._id}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600/20 border border-brand-500/30 text-brand-300 hover:bg-brand-600 hover:text-white text-sm font-semibold transition-all"
            >
              <Edit2 className="w-4 h-4" />
              Edit Post
            </button>
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/20 border border-rose-500/30 text-rose-300 hover:bg-rose-600 hover:text-white text-sm font-semibold transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Main Article Container */}
      <article className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 backdrop-blur-xl">
        {/* Title */}
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
          {blog.title}
        </h1>

        {/* Author & Timestamp Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center font-bold text-base shadow-md">
              {authorName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-semibold text-slate-100 flex items-center gap-2">
                {authorName}
              </div>
              {authorEmail && (
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-500" />
                  {authorEmail}
                </div>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-400 space-y-1 text-right">
            <div className="flex items-center gap-1.5 justify-end">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Published on {formattedCreatedDate}
            </div>
            {formattedUpdatedDate && (
              <div className="flex items-center gap-1.5 justify-end text-slate-500 italic">
                <Clock className="w-3 h-3" />
                Updated on {formattedUpdatedDate}
              </div>
            )}
          </div>
        </div>

        {/* Article Body */}
        <div className="text-slate-200 text-base sm:text-lg leading-relaxed whitespace-pre-wrap font-sans space-y-4 pt-2">
          {blog.content}
        </div>
      </article>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Blog Post"
        message="Are you sure you want to permanently delete this blog post? This action cannot be undone."
        confirmText="Delete Blog"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default BlogDetails;
