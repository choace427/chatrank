import React, { ReactNode } from 'react';

// SVG Icons
export const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export const CircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
  </svg>
);

// Form Components
interface FormGroupProps {
  children: ReactNode;
  className?: string;
}

export const FormGroup: React.FC<FormGroupProps> = ({ children, className = '' }) => (
  <div className={`${className}`}>
    {children}
  </div>
);

interface FormLabelProps {
  children: ReactNode;
  required?: boolean;
  className?: string;
}

export const FormLabel: React.FC<FormLabelProps> = ({ children, required = false, className = '' }) => (
  <label className={`block mb-2 ${className}`}>
    {children} {required && <span className="text-red-500">*</span>}
  </label>
);

interface TextInputProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  className?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  name,
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  className = '',
}) => (
  <>
    <input
      type="text"
      name={name}
      required={required}
      className={`block w-full mt-2 rounded px-4 py-2 ${
        error ? 'border-red-500' : 'border-gray-300'
      } ${className}`}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
    {error && <ErrorMessage message={error} />}
  </>
);

interface TextAreaProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
  error?: string;
  className?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({
  name,
  value,
  onChange,
  placeholder = '',
  rows = 3,
  error = '',
  className = '',
}) => (
  <>
    <textarea
      name={name}
      className={`block w-full mt-2 rounded px-4 py-2 ${
        error ? 'border-red-500' : 'border-gray-300'
      } ${className}`}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
    />
    {error && <ErrorMessage message={error} />}
  </>
);

interface DateInputProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  className?: string;
}

export const DateInput: React.FC<DateInputProps> = ({
  name,
  value,
  onChange,
  error = '',
  className = '',
}) => (
  <input
    type="date"
    name={name}
    value={value}
    onChange={onChange}
    className={`block w-full mt-1 rounded ${
      error ? 'border-red-500' : 'border-gray-300'
    } ${className}`}
  />
);

interface RadioButtonGroupProps {
  options: Array<{ value: string; label: string }>;
  name: string;
  selectedValue: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  idPrefix: string;
  className?: string;
}

export const RadioButtonGroup: React.FC<RadioButtonGroupProps> = ({
  options,
  name,
  selectedValue,
  onChange,
  idPrefix,
  className = '',
}) => (
  <div className={`flex flex-wrap gap-2 ${className}`}>
    {options.map((option) => (
      <RadioButton
        key={option.value}
        name={name}
        value={option.value}
        label={option.label}
        checked={selectedValue === option.value}
        onChange={onChange}
        id={`${idPrefix}-${option.value}`}
      />
    ))}
  </div>
);

interface RadioButtonProps {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id: string;
  className?: string;
}

export const RadioButton: React.FC<RadioButtonProps> = ({
  name,
  value,
  label,
  checked,
  onChange,
  id,
  className = '',
}) => (
  <div className={`relative ${className}`}>
    <input
      type="radio"
      name={name}
      value={value}
      checked={checked}
      onChange={onChange}
      id={id}
      className="sr-only"
    />
    <label 
      htmlFor={id}
      className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border rounded-lg ${
        checked
          ? 'bg-orange-500 text-white border-orange-500'
          : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'
      }`}
    >
      {checked ? <CheckIcon /> : <CircleIcon />}
      {label}
    </label>
  </div>
);

interface ErrorMessageProps {
  message: string;
  className?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, className = '' }) => (
  <p className={`text-red-500 text-sm mt-1 ${className}`}>{message}</p>
);

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEndDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  className?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  error = '',
  className = '',
}) => (
  <>
    <div className={`grid grid-cols-2 gap-4 mt-4 ${error ? 'border-red-500' : ''} ${className}`}>
      <label className="block">
        Start Date:
        <DateInput
          name="startDate"
          value={startDate}
          onChange={onStartDateChange}
          error={error}
        />
      </label>

      <label className="block">
        End Date:
        <DateInput
          name="endDate"
          value={endDate}
          onChange={onEndDateChange}
          error={error}
        />
      </label>
    </div>
    {error && <ErrorMessage message={error} />}
  </>
);

interface SectionTitleProps {
  children: ReactNode;
  className?: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({ children, className = '' }) => (
  <div className={`mb-2 font-semibold ${className}`}>{children}</div>
);

interface HiddenInputProps {
  name: string;
  value: string;
}

export const HiddenInput: React.FC<HiddenInputProps> = ({ name, value }) => (
  <input type="hidden" name={name} value={value} />
);

interface InfoTextProps {
  children: ReactNode;
  className?: string;
}

export const InfoText: React.FC<InfoTextProps> = ({ children, className = '' }) => (
  <div className={`mt-4 ${className}`}>{children}</div>
);