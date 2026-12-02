import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PenTool, PlusCircle, Sparkles } from 'lucide-react';
import API from '../services/api';
import useAuth from '../hooks/useAuth';
import BlogCard from '../components/BlogCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Button from '../components/Button';

const MyBlogs = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [myBlogs, setMyBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchMyBlogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/blogs');
      if (res.data.success && user) {
        const userId = user.id || user._id;
        const userPosts = res.data.data.filter((blog) => {
          const authorId = typeof blog.author === 'object' ? blog.author?._id || blog.author?.id : blog.author;
          return authorId === userId;
        });
        setMyBlogs(userPosts);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your blogs');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchMyBlogs();
  }, [fetchMyBlogs]);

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
        setMyBlogs((prev) => prev.filter((b) => b._id !== blogToDelete._id));
        setDeleteModalOpen(false);
        setBlogToDelete(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog post');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold">
            <PenTool className="w-3.5 h-3.5" />
            Author Dashboard
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">My Published Stories</h1>
          <p className="text-slate-400 text-sm">
            Manage, edit, or remove your personal blog posts on BlogSphere
          </p>
        </div>

        <Button
          onClick={() => navigate('/blogs/create')}
          variant="primary"
          size="md"
          className="flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Post
        </Button>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      {/* Grid of My Blogs */}
      {loading ? (
        <LoadingSpinner fullScreen label="Loading your stories..." />
      ) : myBlogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myBlogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} onDeleteClick={handleDeleteClick} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="You haven't written any blogs yet"
          description="Share your ideas, tech tutorials, or daily reflections with the BlogSphere community."
          actionText="Write Your First Post"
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
        message={`Are you sure you want to delete "${blogToDelete?.title}"?`}
        confirmText="Delete Post"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default MyBlogs;
