import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../../features/auth/thunkAuth';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './RegisterPage.module.css';

type RegisterFormValues = {
  username: string;
  fullName: string;
  email: string;
  password: string;
};

export const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isLoading, error } = useAppSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>();

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [navigate, user]);

  const onSubmit = handleSubmit((values) => {
    void dispatch(registerUser(values));
  });

  const usernameError = errors.username?.message ?? (error?.toLowerCase().includes('username') ? error : null);
  const formError = error && !usernameError ? error : null;

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.panel} aria-label="Sign up">
          <h1 className={styles.logo}>
            <img src="/auth/logo.svg" alt="ICHGRAM" />
          </h1>
          <p className={styles.subtitle}>Sign up to see photos and videos from your friends.</p>
          <form className={styles.form} onSubmit={onSubmit}>
            <label className={styles.field}>
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="Email"
                aria-invalid={Boolean(errors.email)}
                {...register('email', { required: 'Email is required' })}
              />
            </label>
            <label className={styles.field}>
              <span>Full Name</span>
              <input placeholder="Full Name" aria-invalid={Boolean(errors.fullName)} {...register('fullName')} />
            </label>
            <label className={styles.field}>
              <span>Username</span>
              <input
                autoComplete="username"
                placeholder="Username"
                aria-invalid={Boolean(usernameError)}
                {...register('username', {
                  required: 'Username is required',
                  minLength: { value: 3, message: 'Minimum 3 characters' },
                })}
              />
              {usernameError ? <small className={styles.fieldError}>{usernameError}</small> : null}
            </label>
            <label className={styles.field}>
              <span>Password</span>
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Password"
                aria-invalid={Boolean(errors.password)}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Minimum 6 characters' },
                })}
              />
            </label>
            {errors.email?.message || errors.password?.message ? (
              <p className={styles.error}>{errors.email?.message ?? errors.password?.message}</p>
            ) : null}
            {formError ? <p className={styles.error}>{formError}</p> : null}
            <p className={styles.notice}>
              People who use our service may have uploaded your contact information to Instagram.{' '}
              <a href="https://help.instagram.com/" target="_blank" rel="noreferrer">
                Learn More
              </a>
            </p>
            <p className={styles.terms}>
              By signing up, you agree to our <a href="/terms">Terms</a> , <a href="/privacy">Privacy Policy</a> and{' '}
              <a href="/cookies">Cookies Policy</a> .
            </p>
            <button className={styles.submit} type="submit" disabled={isLoading}>
              {isLoading ? 'Signing up...' : 'Sign up'}
            </button>
          </form>
        </section>
        <section className={styles.switchPanel} aria-label="Log in">
          <p>
            Have an account? <Link to="/login">Log in</Link>
          </p>
        </section>
      </div>
    </main>
  );
};
