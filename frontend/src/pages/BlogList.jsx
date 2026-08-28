import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, PlusCircle, Sparkles } from 'lucide-react';
import API from '../services/api';
import BlogCard from '../components/BlogCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Button from '../components/Button';

const BlogList = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State for Delete
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchBlogs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/blogs');
      if (res.data.success) {
        setBlogs(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleDeleteClick = (blog) => {
    setBlogToDelete(blog);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!blogToDelete) return;
    setDeleteLoading(true);
    try {
      const res = await API.delete(`/blogs/${blogToDelete._id}`);
      if (res.data.success) {
        setBlogs((prev) => prev.filter((b) => b._id !== blogToDelete._id));
        setDeleteModalOpen(false);
        setBlogToDelete(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog post');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredBlogs = blogs.filter((blog) => {
    const query = searchQuery.toLowerCase();
    const titleMatch = blog.title.toLowerCase().includes(query);
    const contentMatch = blog.content.toLowerCase().includes(query);
    const authorMatch = typeof blog.author === 'object' && blog.author?.name?.toLowerCase().includes(query);
    return titleMatch || contentMatch || authorMatch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-brand-950/60 via-slate-900 to-slate-900 border border-brand-500/20 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Discover & Publish
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Explore All Stories
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl">
            Stay informed with fresh insights, tutorials, and perspectives from authors around the world.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <Button
            onClick={() => navigate('/blogs/create')}
            variant="primary"
            size="lg"
            className="flex items-center gap-2 shadow-xl shadow-brand-600/30"
          >
            <PlusCircle className="w-5 h-5" />
            Write New Blog
          </Button>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search by title, content, or author..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-slate-900/80 border border-slate-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 rounded-2xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-all"
        />
      </div>

      {/* Blog Cards Grid */}
      {loading ? (
        <LoadingSpinner fullScreen label="Fetching latest blog posts..." />
      ) : filteredBlogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} onDeleteClick={handleDeleteClick} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={searchQuery ? 'No matching blogs found' : 'No blogs available yet'}
          description={
            searchQuery
              ? `No articles matched "${searchQuery}". Try a different keyword.`
              : 'Be the pioneer! Create the very first blog post on BlogSphere.'
          }
          actionText="Create Blog"
          actionLink="/blogs/create"
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setBlogToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Blog Post"
        message={`Are you sure you want to permanently delete "${blogToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete Post"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default BlogList;
