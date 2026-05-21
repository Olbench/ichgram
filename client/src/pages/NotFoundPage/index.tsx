import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import styles from './NotFoundPage.module.css';

export const NotFoundPage = () => (
  <AppLayout>
    <main className={styles.page}>
      <div className={styles.content}>
        <div className={styles.imageContainer}>
          <img src="/404-bg.png" alt="404 illustration" className={styles.image} />
        </div>
        <div className={styles.textContent}>
          <h1>Oops! Page Not Found (404 Error)</h1>
          <p>We're sorry, but the page you're looking for doesn't seem to exist.</p>
          <p>If you typed the URL manually, please double-check the spelling.</p>
          <p>If you clicked on a link, it may be outdated or broken.</p>
          <Link className={styles.button} to="/">
            Go to Home
          </Link>
        </div>
      </div>
    </main>
  </AppLayout>
);
