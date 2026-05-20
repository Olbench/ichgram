import type { InputHTMLAttributes } from 'react';
import styles from './Input.module.css';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export const Input = ({ label, error, className = '', ...props }: InputProps) => (
  <label className={`${styles.field} ${className}`}>
    <span>{label}</span>
    <input className={styles.input} {...props} />
    {error ? <small className={styles.error}>{error}</small> : null}
  </label>
);
