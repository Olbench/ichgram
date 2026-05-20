import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../features/store';
import { login } from '../../features/auth/thunkAuth';
import styles from './LoginPage.module.css';

type LoginFormValues = {
  email: string;
  password: string;
};

export const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading, error } = useAppSelector((state) => state.auth);
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>();

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [from, navigate, user]);

  const onSubmit = handleSubmit((values) => {
    void dispatch(login(values));
  });

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.preview} aria-hidden="true">
          <img src="/auth/login-picture.png" alt="" />
        </section>

        <section className={styles.authArea} aria-label="Log in">
          <div className={styles.panel}>
            <h1 className={styles.logo}>
              <img src="/auth/logo.svg" alt="ICHGRAM" />
            </h1>
            <form className={styles.form} onSubmit={onSubmit}>
              <label className={styles.field}>
                <span>Username, or email</span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="Username, or email"
                  aria-invalid={Boolean(errors.email)}
                  {...register('email', { required: 'Email is required' })}
                />
              </label>
              <label className={styles.field}>
                <span>Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Password"
                  aria-invalid={Boolean(errors.password)}
                  {...register('password', { required: 'Password is required' })}
                />
              </label>
              {errors.email?.message || errors.password?.message ? (
                <p className={styles.error}>{errors.email?.message ?? errors.password?.message}</p>
              ) : null}
              {error ? <p className={styles.error}>{error}</p> : null}
              <button className={styles.submit} type="submit" disabled={isLoading}>
                {isLoading ? 'Logging in...' : 'Log in'}
              </button>
            </form>
            <div className={styles.divider}>
              <span />
              <strong>OR</strong>
              <span />
            </div>
            <Link className={styles.forgot} to="/reset-password">
              Forgot password?
            </Link>
          </div>
          <div className={styles.switchPanel}>
            <p>
              Don't have an account? <Link to="/register">Sign up</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};
