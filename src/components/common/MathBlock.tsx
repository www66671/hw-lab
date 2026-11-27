import React, { useMemo } from 'react';
import katex from 'katex';

interface MathBlockProps {
  tex: string;
  inline?: boolean;
  className?: string;
}

export const MathBlock: React.FC<MathBlockProps> = ({
  tex,
  inline = false,
  className = ''
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex.trim(), {
        displayMode: !inline,
        throwOnError: false,
        strict: false
      });
    } catch {
      return tex;
    }
  }, [tex, inline]);

  if (inline) {
    return (
      <span
        className={`inline-block align-middle ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`katex-display overflow-x-auto max-w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
