import React from 'react';
import './FormField.css';

interface BaseFormFieldProps {
  label: string;
  className?: string;
}

interface TextFormFieldProps extends BaseFormFieldProps {
  type: 'text' | 'number' | "password";
  value: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  readOnly?: boolean;
}

interface SelectFormFieldProps extends BaseFormFieldProps {
  type: 'select';
  value: string;
  onChange: (value: string) => void;
  options?: { value: string; label: string }[];
  children?: React.ReactNode;
}

interface CheckboxFormFieldProps extends BaseFormFieldProps {
  type: 'checkbox';
  checked: boolean;
  onChange: (checked: boolean) => void;
}

type FormFieldProps = TextFormFieldProps | SelectFormFieldProps | CheckboxFormFieldProps;

export const FormField: React.FC<FormFieldProps> = (props) => {
  const { label, className = '' } = props;

  const renderInput = () => {
    switch (props.type) {
      case 'text':
      case 'number':
        return (
          <input
            type={props.type}
            value={props.value}
            onChange={(e) => !props.readOnly && props.onChange(props.type === 'number' ? parseInt(e.target.value) || 0 : e.target.value)}
            placeholder={props.placeholder}
            readOnly={props.readOnly}
            className="form-input"
          />
        );
      case 'select':
        return (
          <select
            value={props.value}
            onChange={(e) => props.onChange(e.target.value)}
            className="form-select"
          >
            {props.children ? props.children : (
              props.options?.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            )}
          </select>
        );
      case 'checkbox':
        return (
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={props.checked}
              onChange={(e) => props.onChange(e.target.checked)}
              className="form-checkbox"
            />
            {label}
          </label>
        );
      case 'password':
        return (
          <input
            type="password"
            value={props.value}
            onChange={(e) => props.onChange(e.target.value)}
            placeholder={props.placeholder}
            readOnly={props.readOnly}
            className="form-input"
          />
        );  
      default:
        return null;
    }
  };

  if (props.type === 'checkbox') {
    return (
      <div className={`form-group ${className}`}>
        {renderInput()}
      </div>
    );
  }

  return (
    <div className={`form-group ${className}`}>
      <label className="form-label">{label}:</label>
      {renderInput()}
    </div>
  );
};