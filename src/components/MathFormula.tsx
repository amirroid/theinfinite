import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  label?: string;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  tex,
  display = false,
  label,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  if (display) {
    return (
      <div
        className={`equation-block ${className}`}
        role="math"
        aria-label={label || tex}
      >
        <div dangerouslySetInnerHTML={{ __html: html }} />
        {label && (
          <div
            className="font-mono"
            style={{
              fontSize: '0.72rem',
              color: 'var(--ink-silver)',
              marginTop: '0.65rem',
              letterSpacing: '0.04em',
            }}
          >
            {label}
          </div>
        )}
      </div>
    );
  }

  return (
    <span
      className={className}
      role="math"
      aria-label={label || tex}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
