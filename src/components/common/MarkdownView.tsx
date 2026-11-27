import React, { useMemo } from 'react';
import { renderMarkdownToHtml } from '../../utils/markdown';

interface MarkdownViewProps {
  content: string;
  className?: string;
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({
  content,
  className = ''
}) => {
  const html = useMemo(() => renderMarkdownToHtml(content), [content]);

  return (
    <div
      className={`prose-hw break-words ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
