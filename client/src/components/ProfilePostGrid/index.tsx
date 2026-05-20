import { memo } from 'react';
import type { Post } from '../../features/api/types';
import styles from './ProfilePostGrid.module.css';

type ProfilePostGridProps = {
  posts: Post[];
  onPostClick: (post: Post) => void;
};

export const ProfilePostGrid = memo(({ posts, onPostClick }: ProfilePostGridProps) => (
  <section className={styles.grid} aria-label="User posts">
    {posts.map((post) => (
      <button
        key={post._id}
        type="button"
        className={styles.tile}
        onClick={() => onPostClick(post)}
        aria-label="Open post"
      >
        <img src={post.image} alt={post.caption || 'Post image'} />
      </button>
    ))}
  </section>
));

ProfilePostGrid.displayName = 'ProfilePostGrid';
