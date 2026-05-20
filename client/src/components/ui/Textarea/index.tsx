import type { TextareaHTMLAttributes } from 'react';
import styles from './Textarea.module.css';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export const Textarea = ({ label, error, className = '', ...props }: TextareaProps) => (
  <label className={`${styles.field} ${className}`}>
    <span>{label}</span>
    <textarea className={styles.textarea} {...props} />
    {error ? <small className={styles.error}>{error}</small> : null}
  </label>
);
