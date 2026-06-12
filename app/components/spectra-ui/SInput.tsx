// app/components/spectra-ui/SInput.tsx
import React, { useState } from 'react';

interface SInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  mono?: boolean;
  error?: boolean;
}

export const SInput = React.forwardRef<HTMLInputElement, SInputProps>(
  ({ label, mono = false, error = false, value, onChange, onFocus, onBlur, ...props }, ref) => {
    const [focused, setFocused] = useState(false);
    const hasValue = value !== undefined && value !== null && value !== '';

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setFocused(true);
      if (onFocus) onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setFocused(false);
      if (onBlur) onBlur(e);
    };

    return (
      <div className="sp-input-wrapper" data-active={focused || hasValue ? 'true' : 'false'}>
        <input
          ref={ref}
          className="sp-input"
          data-mono={mono ? 'true' : 'false'}
          data-error={error ? 'true' : 'false'}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder=" " // Required for :placeholder-shown trick
          {...props}
        />
        <label className="sp-input-label">{label}</label>
      </div>
    );
  }
);

SInput.displayName = 'SInput';
