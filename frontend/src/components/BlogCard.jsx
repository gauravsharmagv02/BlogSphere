import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, User, Edit2, Trash2, ArrowRight, Clock } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const BlogCard = ({ blog, onDeleteClick }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!blog) return null;

  const authorId = typeof blog.author === 'object' ? blog.author?._id || blog.author?.id : blog.author;
  const authorName = typeof blog.author === 'object' ? blog.author?.name : 'Anonymous';
  const isOwner = user && (user.id === authorId || user._id === authorId);

  const formattedCreatedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const isUpdated = blog.updatedAt && new Date(blog.updatedAt).getTime() - new Date(blog.createdAt).getTime() > 1000;
  const formattedUpdatedDate = isUpdated
    ? new Date(blog.updatedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : null;

  // Truncate content preview
  const contentPreview =
    blog.content?.length > 180 ? `${blog.content.substring(0, 180)}...` : blog.content;

  return (
    <article className="group bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800 hover:border-brand-500/40 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between shadow-lg hover:shadow-brand-500/5 relative">
      <div>
        {/* Author & Date Metadata Header */}
        <div className="flex items-center justify-between text-xs text-slate-400 mb-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center font-semibold text-xs border border-brand-500/30">
              {authorName.charAt(0).toUpperCase()}
            </div>
            <span className="font-medium text-slate-300">{authorName}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {formattedCreatedDate}
            </span>
            {formattedUpdatedDate && (
              <span className="flex items-center gap-1 text-slate-500 italic" title={`Updated ${formattedUpdatedDate}`}>
                <Clock className="w-3 h-3" />
                (Updated)
              </span>
            )}
          </div>
        </div>

        {/* Blog Title */}
        <Link to={`/blogs/${blog._id}`}>
          <h2 className="text-xl font-bold text-slate-100 group-hover:text-brand-400 transition-colors line-clamp-2 mb-3 leading-snug">
            {blog.title}
          </h2>
        </Link>

        {/* Content Snippet */}
        <p className="text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3">
          {contentPreview}
        </p>
      </div>

      {/* Card Actions Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800/60 mt-auto">
        <Link
          to={`/blogs/${blog._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors group/link"
        >
          Read Full Post
          <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
        </Link>

        {/* Owner Only Edit & Delete controls */}
        {isOwner && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/blogs/edit/${blog._id}`)}
              className="p-2 text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 rounded-lg transition-colors"
              title="Edit Blog"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDeleteClick && onDeleteClick(blog)}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Delete Blog"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogCard;
