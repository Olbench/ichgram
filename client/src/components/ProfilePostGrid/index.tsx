import { Heart, MessageCircle } from 'lucide-react';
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
        <span className={styles.overlay} aria-hidden="true">
          <span className={styles.stat}>
            <Heart size={22} fill="currentColor" />
            {post.likesCount}
          </span>
          <span className={styles.stat}>
            <MessageCircle size={22} fill="currentColor" />
            {post.commentsCount}
          </span>
        </span>
      </button>
    ))}
  </section>
));

ProfilePostGrid.displayName = 'ProfilePostGrid';
