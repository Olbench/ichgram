import { useEffect } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PostCard } from '../../components/PostCard';
import { Button } from '../../components/ui/Button';
import { fetchPosts } from '../../features/posts/thunkPosts';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './FeedPage.module.css';

export const FeedPage = () => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error, hasMore, nextCursor } = useAppSelector((state) => state.posts);

  useEffect(() => {
    void dispatch(fetchPosts({}));
  }, [dispatch]);

  const handleLoadMore = () => {
    if (nextCursor && !isLoading) {
      void dispatch(fetchPosts({ cursor: nextCursor }));
    }
  };

  return (
    <AppLayout>
      <section className={styles.page}>
        {isLoading && (items || []).length === 0 ? <p className={styles.loading}>Loading...</p> : null}
        {error ? <p className={styles.error}>{error}</p> : null}
        {!isLoading && !error && (items || []).length === 0 ? (
          <div className={styles.emptyState}>
            <h2>No posts yet</h2>
            <p>Create the first post and it will appear here.</p>
          </div>
        ) : null}
        <div className={styles.list}>
          {(items || []).map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
        {!isLoading && !error && (items || []).length > 0 && hasMore ? (
          <div className={styles.loadMore}>
            <Button type="button" variant="secondary" onClick={handleLoadMore} disabled={isLoading}>
              {isLoading ? 'Loading...' : 'Load more posts'}
            </Button>
          </div>
        ) : null}
        {!isLoading && !error && (items || []).length > 0 && !hasMore ? (
          <section className={styles.endState} aria-label="Feed end state">
            <img src="/feed/seen-all.svg" alt="" />
            <h2>You've seen all the updates</h2>
            <p>You have viewed all new publications</p>
          </section>
        ) : null}
      </section>
    </AppLayout>
  );
};
