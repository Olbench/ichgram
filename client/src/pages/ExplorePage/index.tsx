import { useEffect, useRef, useCallback, useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PostModal } from '../../components/PostModal';
import { fetchExplorePosts } from '../../features/explore/thunkExplore';
import { useAppDispatch, useAppSelector } from '../../features/store';
import type { Post } from '../../features/api/types';
import styles from './ExplorePage.module.css';

export const ExplorePage = () => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error, hasMore, nextCursor } = useAppSelector((state) => state.explore);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  useEffect(() => {
    // Load initial posts if not already loaded
    if (items.length === 0 && !isLoading) {
      void dispatch(fetchExplorePosts({ limit: 20 }));
    }
  }, [dispatch, items.length, isLoading]);

  const handleLoadMore = useCallback(() => {
    if (nextCursor && !isLoading && hasMore) {
      void dispatch(fetchExplorePosts({ cursor: nextCursor, limit: 20 }));
    }
  }, [dispatch, nextCursor, isLoading, hasMore]);

  // Infinite scroll observer
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          handleLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, isLoading, handleLoadMore]);

  const handlePostClick = (postId: string) => {
    setSelectedPostId(postId);
  };

  const handleCloseModal = () => {
    setSelectedPostId(null);
  };

  // Grid pattern from the drawing:
  // 3 columns, each column can have 2 squares OR 1 tall
  // Pattern 1 (posts 0-4): Col1=[S,S], Col2=[S,S], Col3=[T]
  // Pattern 2 (posts 5-9): Col1=[T], Col2=[S,S], Col3=[S,S]
  // Then repeats...
  // 
  // In linear order: S, S, S, S, T, T, S, S, S, S, and repeat
  // Positions: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
  // Where 4 and 5 are tall tiles
  const getItemClass = (index: number): string => {
    const positionInPattern = index % 10;
    
    // Pattern 1: positions 0-4 (tall at position 4, right side)
    // Pattern 2: positions 5-9 (tall at position 5, left side)
    if (positionInPattern === 4 || positionInPattern === 5) {
      return styles.tall;
    }
    
    return '';
  };

  // Filter posts that have images and shuffle for random order
  const postsWithImages = items.filter(post => post.image);
  
  // Shuffle posts for random display (only on initial load)
  const [shuffledPosts, setShuffledPosts] = useState<Post[]>([]);
  
  useEffect(() => {
    if (postsWithImages.length > 0) {
      // Create a shuffled copy using Fisher-Yates algorithm
      const shuffled = [...postsWithImages];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setShuffledPosts(shuffled);
    }
  }, [items.length]); // Only re-shuffle when items length changes

  const renderPost = (post: Post, index: number) => {
    const itemClass = getItemClass(index);
    const gridStyle = getGridStyle(index);
    
    return (
      <div
        key={post._id}
        className={`${styles.gridItem} ${itemClass}`}
        style={gridStyle}
        onClick={() => handlePostClick(post._id)}
      >
        <img src={post.image} alt={post.caption || 'Post'} />
        <div className={styles.overlay}>
          <div className={styles.stat}>
            <Heart fill="white" />
            <span>{post.likesCount || 0}</span>
          </div>
          <div className={styles.stat}>
            <MessageCircle fill="white" />
            <span>{post.commentsCount || 0}</span>
          </div>
        </div>
      </div>
    );
  };

  // Calculate explicit grid position for each item
  const getGridStyle = (index: number): React.CSSProperties => {
    const positionInPattern = index % 10;
    const patternNumber = Math.floor(index / 10);
    const baseRow = patternNumber * 4 + 1; // Each pattern takes 4 rows (2 rows × 2 patterns)
    
    // Pattern 1 (posts 0-4): Tall on right
    if (positionInPattern === 0) return { gridColumn: 1, gridRow: baseRow };
    if (positionInPattern === 1) return { gridColumn: 1, gridRow: baseRow + 1 };
    if (positionInPattern === 2) return { gridColumn: 2, gridRow: baseRow };
    if (positionInPattern === 3) return { gridColumn: 2, gridRow: baseRow + 1 };
    if (positionInPattern === 4) return { gridColumn: 3, gridRow: `${baseRow} / span 2` };
    
    // Pattern 2 (posts 5-9): Tall on left
    if (positionInPattern === 5) return { gridColumn: 1, gridRow: `${baseRow + 2} / span 2` };
    if (positionInPattern === 6) return { gridColumn: 2, gridRow: baseRow + 2 };
    if (positionInPattern === 7) return { gridColumn: 2, gridRow: baseRow + 3 };
    if (positionInPattern === 8) return { gridColumn: 3, gridRow: baseRow + 2 };
    if (positionInPattern === 9) return { gridColumn: 3, gridRow: baseRow + 3 };
    
    return {};
  };

  return (
    <AppLayout>
      <section className={styles.page}>
        {isLoading && postsWithImages.length === 0 ? (
          <div className={styles.loader}>Loading...</div>
        ) : null}
        
        {error ? (
          <div className={styles.endState}>
            <h2>Could not load posts</h2>
            <p>{error}</p>
          </div>
        ) : null}
        
        {!isLoading && !error && postsWithImages.length === 0 ? (
          <div className={styles.endState}>
            <h2>No posts to explore</h2>
            <p>Check back later for new content.</p>
          </div>
        ) : null}

        {postsWithImages.length > 0 && shuffledPosts.length > 0 ? (
          <>
            <div className={styles.grid}>
              {shuffledPosts.map((post, index) => renderPost(post, index))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} style={{ height: '20px' }} />

            {isLoading && postsWithImages.length > 0 ? (
              <div className={styles.loader}>Loading...</div>
            ) : null}

            {!isLoading && !hasMore ? (
              <section className={styles.endState} aria-label="Explore end state">
                <img src="/feed/seen-all.svg" alt="" />
                <h2>You've seen everything</h2>
                <p>You have viewed all available posts</p>
              </section>
            ) : null}
          </>
        ) : null}
      </section>

      {selectedPostId ? (
        <PostModal 
          postId={selectedPostId} 
          isOpen={!!selectedPostId} 
          onClose={handleCloseModal} 
        />
      ) : null}
    </AppLayout>
  );
};
