import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit3, ArrowLeft } from 'lucide-react';
import API from '../services/api';
import useAuth from '../hooks/useAuth';
import InputField from '../components/InputField';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });

  const [initialLoading, setInitialLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      setInitialLoading(true);
      setServerError('');
      try {
        const res = await API.get(`/blogs/${id}`);
        if (res.data.success) {
          const blog = res.data.data;
          const authorId = typeof blog.author === 'object' ? blog.author?._id || blog.author?.id : blog.author;

          // Frontend Ownership Check
          if (user && user.id !== authorId && user._id !== authorId) {
            setServerError('You are not authorized to edit this blog post.');
          } else {
            setFormData({
              title: blog.title || '',
              content: blog.content || ''
            });
          }
        }
      } catch (err) {
        setServerError(err.response?.data?.message || 'Failed to load blog for editing');
      } finally {
        setInitialLoading(false);
      }
    };

    fetchBlog();
  }, [id, user]);

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (errors[id]) {
      setErrors((prev) => ({ ...prev, [id]: null }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitLoading(true);
    setServerError('');

    try {
      const res = await API.put(`/blogs/${id}`, formData);
      if (res.data.success) {
        navigate(`/blogs/${id}`);
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to update blog post');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (initialLoading) {
    return <LoadingSpinner fullScreen label="Loading blog editor..." />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Cancel & Back
      </button>

      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-500/30 text-brand-400 flex items-center justify-center">
            <Edit3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Edit Story</h1>
            <p className="text-slate-400 text-sm">Update title or content of your published post</p>
          </div>
        </div>

        <ErrorMessage message={serverError} onClose={() => setServerError('')} />

        {!serverError.includes('not authorized') && (
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <InputField
              id="title"
              label="Blog Title"
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={handleChange}
              error={errors.title}
              required
            />

            <InputField
              id="content"
              label="Blog Content"
              isTextArea
              rows={12}
              placeholder="Content..."
              value={formData.content}
              onChange={handleChange}
              error={errors.content}
              required
            />

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(`/blogs/${id}`)}
                disabled={submitLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submitLoading}
                className="px-6 shadow-lg shadow-brand-600/20"
              >
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditBlog;
