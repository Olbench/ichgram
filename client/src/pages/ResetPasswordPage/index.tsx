import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { backendApi } from '../../features/api/backendApi';
import styles from './ResetPasswordPage.module.css';

type ForgotPasswordValues = {
  identifier: string;
};

type ResetPasswordValues = {
  token: string;
  newPassword: string;
  confirmPassword: string;
};

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const {
    register: registerForgot,
    handleSubmit: handleSubmitForgot,
    formState: { errors: errorsForgot, isSubmitting: isSubmittingForgot },
  } = useForm<ForgotPasswordValues>();

  const {
    register: registerReset,
    handleSubmit: handleSubmitReset,
    watch,
    formState: { errors: errorsReset, isSubmitting: isSubmittingReset },
  } = useForm<ResetPasswordValues>();

  const onSubmitForgot = handleSubmitForgot(async (data) => {
    try {
      setError('');
      setSuccessMessage('');
      const response = await backendApi.forgotPassword(data.identifier);
      setSuccessMessage(response.message);
      
      // If token is returned (dev mode), auto-fill it
      if (response.resetToken) {
        setResetToken(response.resetToken);
        setStep('reset');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link');
    }
  });

  const onSubmitReset = handleSubmitReset(async (data) => {
    try {
      setError('');
      setSuccessMessage('');
      
      if (data.newPassword !== data.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      const response = await backendApi.resetPassword(data.token || resetToken, data.newPassword);
      setSuccessMessage(response.message);
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
    }
  });

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/login" aria-label="ICHGRAM">
          <img src="/auth/logo.svg" alt="" />
        </Link>
      </header>
      <section className={styles.panel} aria-label="Reset password">
        <div className={styles.content}>
          <div className={styles.lock} aria-hidden="true">
            <span />
          </div>
          
          {step === 'request' ? (
            <>
              <h1>Trouble logging in?</h1>
              <p>Enter your email or username and we'll send you a link to get back into your account.</p>
              <form className={styles.form} onSubmit={onSubmitForgot}>
                <label className={styles.field}>
                  <span>Email or Username</span>
                  <input
                    placeholder="Email or Username"
                    aria-invalid={Boolean(errorsForgot.identifier)}
                    {...registerForgot('identifier', { required: 'Email or username is required' })}
                  />
                </label>
                {errorsForgot.identifier?.message ? (
                  <small className={styles.error}>{errorsForgot.identifier.message}</small>
                ) : null}
                {error ? <small className={styles.error}>{error}</small> : null}
                {successMessage ? <small className={styles.success}>{successMessage}</small> : null}
                <button className={styles.submit} type="submit" disabled={isSubmittingForgot}>
                  {isSubmittingForgot ? 'Sending...' : 'Send reset link'}
                </button>
              </form>
              {successMessage && !resetToken ? (
                <button className={styles.linkButton} type="button" onClick={() => setStep('reset')}>
                  I have a reset token
                </button>
              ) : null}
            </>
          ) : (
            <>
              <h1>Reset your password</h1>
              <p>Enter the reset token and your new password.</p>
              <form className={styles.form} onSubmit={onSubmitReset}>
                {!resetToken ? (
                  <label className={styles.field}>
                    <span>Reset Token</span>
                    <input
                      placeholder="Reset Token"
                      aria-invalid={Boolean(errorsReset.token)}
                      {...registerReset('token', { required: 'Reset token is required' })}
                    />
                  </label>
                ) : null}
                {errorsReset.token?.message ? (
                  <small className={styles.error}>{errorsReset.token.message}</small>
                ) : null}
                <label className={styles.field}>
                  <span>New Password</span>
                  <input
                    type="password"
                    placeholder="New Password"
                    aria-invalid={Boolean(errorsReset.newPassword)}
                    {...registerReset('newPassword', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Password must be at least 6 characters' },
                    })}
                  />
                </label>
                {errorsReset.newPassword?.message ? (
                  <small className={styles.error}>{errorsReset.newPassword.message}</small>
                ) : null}
                <label className={styles.field}>
                  <span>Confirm Password</span>
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    aria-invalid={Boolean(errorsReset.confirmPassword)}
                    {...registerReset('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) => value === watch('newPassword') || 'Passwords do not match',
                    })}
                  />
                </label>
                {errorsReset.confirmPassword?.message ? (
                  <small className={styles.error}>{errorsReset.confirmPassword.message}</small>
                ) : null}
                {error ? <small className={styles.error}>{error}</small> : null}
                {successMessage ? <small className={styles.success}>{successMessage}</small> : null}
                <button className={styles.submit} type="submit" disabled={isSubmittingReset}>
                  {isSubmittingReset ? 'Resetting...' : 'Reset password'}
                </button>
              </form>
              <button className={styles.linkButton} type="button" onClick={() => setStep('request')}>
                Back to request reset
              </button>
            </>
          )}
          
          <div className={styles.divider}>
            <span />
            <strong>OR</strong>
            <span />
          </div>
          <Link className={styles.create} to="/register">
            Create new account
          </Link>
        </div>
        <Link className={styles.back} to="/login">
          Back to login
        </Link>
      </section>
    </main>
  );
};
