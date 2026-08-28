import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PenTool, ArrowLeft } from 'lucide-react';
import API from '../services/api';
import InputField from '../components/InputField';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';

const CreateBlog = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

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

    setLoading(true);
    setServerError('');

    try {
      const res = await API.post('/blogs', formData);
      if (res.data.success) {
        navigate('/blogs');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to publish blog post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-500/30 text-brand-400 flex items-center justify-center">
            <PenTool className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Create New Story</h1>
            <p className="text-slate-400 text-sm">Share your thoughts, experiences, or knowledge with the community</p>
          </div>
        </div>

        <ErrorMessage message={serverError} onClose={() => setServerError('')} />

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <InputField
            id="title"
            label="Blog Title"
            type="text"
            placeholder="e.g. Building Scalable Web Apps with React & Node.js"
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
            placeholder="Write your story here... Markdown style formatting or plain text paragraphs."
            value={formData.content}
            onChange={handleChange}
            error={errors.content}
            required
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/blogs')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="px-6 shadow-lg shadow-brand-600/20"
            >
              Publish Blog
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBlog;
