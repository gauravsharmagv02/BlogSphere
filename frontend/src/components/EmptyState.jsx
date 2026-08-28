import React from 'react';
import { FileText } from 'lucide-react';
import Button from './Button';
import { useNavigate } from 'react-router-dom';

const EmptyState = ({
  title = 'No blogs found',
  description = 'Be the first to publish a captivating story or post on BlogSphere.',
  actionText = 'Create Your First Blog',
  actionLink = '/blogs/create'
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/40 border border-slate-800/80 rounded-2xl backdrop-blur-sm my-8">
      <div className="w-16 h-16 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4 shadow-inner">
        <FileText className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold text-slate-100 mb-2">{title}</h3>
      <p className="text-slate-400 max-w-md text-sm mb-6 leading-relaxed">{description}</p>
      {actionText && actionLink && (
        <Button onClick={() => navigate(actionLink)} variant="primary" size="md">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
