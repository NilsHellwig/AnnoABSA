// Small building blocks shared by several components.
import type { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xs border dark:border-gray-700 p-6">{children}</div>
  );
}

export function CardTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-lg font-semibold text-gray-900 dark:text-white ${className}`}>{children}</h2>;
}

/** Label of a form field, with a check mark once the field is filled. */
export function FieldLabel({ label, filled }: { label: string; filled: boolean }) {
  return (
    <label className="flex items-center text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
      {label}
      {filled && (
        <span className="text-blue-500 bg-blue-50 dark:bg-blue-900/50 rounded-full w-4 h-4 flex items-center justify-center ml-2 text-xs">
          ✓
        </span>
      )}
    </label>
  );
}

interface OptionSelectProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  /** Text of an empty first option; without it, there is none. */
  placeholder?: string;
  className: string;
  testId?: string;
}

export function OptionSelect({ value, options, onChange, placeholder, className, testId }: OptionSelectProps) {
  return (
    <select data-testid={testId} value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
