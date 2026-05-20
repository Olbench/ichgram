import { useEffect } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PostCard } from '../../components/PostCard';
import { Button } from '../../components/ui/Button';
import { StatusView } from '../../components/ui/StatusView';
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
        {isLoading && (items || []).length === 0 ? <StatusView title="Loading posts..." /> : null}
        {error ? <StatusView title="Could not load posts" description={error} /> : null}
        {!isLoading && !error && (items || []).length === 0 ? (
          <StatusView title="No posts yet" description="Create the first post and it will appear here." />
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
