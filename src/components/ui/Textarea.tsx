import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className = '', ...props }, ref) => {
    const taId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {label && (
          <label htmlFor={taId} style={{
            fontSize: 11, fontWeight: 500, letterSpacing: '0.1em',
            textTransform: 'uppercase', color: 'var(--color-gray-600)'
          }}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={taId}
          rows={4}
          style={{
            width: '100%',
            padding: '12px 0',
            fontSize: 14,
            color: 'var(--color-black)',
            borderBottom: `1px solid ${error ? 'var(--color-error)' : 'var(--color-gray-200)'}`,
            background: 'transparent',
            resize: 'vertical',
            transition: 'border-color var(--transition)',
            fontFamily: 'var(--font-sans)',
          }}
          className={className}
          {...props}
        />
        {error && <span style={{ fontSize: 12, color: 'var(--color-error)' }}>{error}</span>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';
