import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { Avatar } from '../../components/ui/Avatar';
import { StatusView } from '../../components/ui/StatusView';
import { useSearch } from '../../hooks/useSearch';
import styles from './SearchPage.module.css';

export const SearchPage = () => {
  const {
    query,
    setQuery,
    displayedUsers,
    isLoading,
    error,
    hasQuery,
    clearQuery,
    saveRecentUser,
    removeRecentUser,
    recentUsers,
    results,
  } = useSearch();

  return (
    <AppLayout>
      <section className={styles.page}>
        <h1>Search</h1>
        <div className={styles.searchBox}>
          <label className={styles.searchField}>
            <span>Search users</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
          </label>
          {query ? (
            <button className={styles.clearButton} type="button" aria-label="Clear search" onClick={clearQuery}>
              ×
            </button>
          ) : null}
        </div>
        <section className={styles.recent} aria-label="Search results">
          <h2>{hasQuery ? 'Results' : 'Recent'}</h2>
          {isLoading ? <StatusView title="Searching..." /> : null}
          {error ? <StatusView title="Search failed" description={error} /> : null}
          {!isLoading && hasQuery && (results || []).length === 0 ? <p className={styles.empty}>No users found.</p> : null}
          {!hasQuery && recentUsers.length === 0 ? <p className={styles.empty}>No recent searches.</p> : null}
          <div className={styles.results}>
            {displayedUsers.map((user) => (
              <div className={styles.resultRow} key={user._id}>
                <Link 
                  className={styles.result} 
                  to={`/users/${user.username}`} 
                  onClick={() => saveRecentUser(user)}
                >
                  <Avatar src={user.avatar} username={user.username} />
                  <span>
                    <strong>{user.username}</strong>
                    {user.fullName ? <small>{user.fullName}</small> : null}
                  </span>
                </Link>
                {!hasQuery ? (
                  <button
                    className={styles.removeRecent}
                    type="button"
                    aria-label={`Remove ${user.username} from recent searches`}
                    onClick={() => removeRecentUser(user._id)}
                  >
                    ×
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </section>
    </AppLayout>
  );
};
