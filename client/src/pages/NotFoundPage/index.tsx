import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

export const NotFoundPage = () => (
  <main className={styles.page}>
    <section className={styles.panel}>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link className={styles.button} to="/">
        Back to feed
      </Link>
    </section>
  </main>
);
