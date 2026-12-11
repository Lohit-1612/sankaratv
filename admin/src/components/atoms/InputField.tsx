import React from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  id,
  className = '',
  ...rest
}) => {
  const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className="space-y-1">
      <label
        htmlFor={inputId}
        className="block text-xs font-medium text-ink-soft"
      >
        {label}
      </label>
      <input
        id={inputId}
        className={`w-full rounded-xl border border-maroon/20 bg-white px-3.5 py-2 text-sm text-ink focus:border-maroon focus:outline-none ${className}`}
        {...rest}
      />
    </div>
  );
};
