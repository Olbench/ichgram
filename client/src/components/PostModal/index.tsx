import { Heart, MessageCircle, Ellipsis } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../ui/Avatar';
import { backendApi } from '../../features/api/backendApi';
import { useAppDispatch, useAppSelector } from '../../features/store';
import { togglePostLike } from '../../features/posts/thunkPosts';
import { toggleCommentLike } from '../../features/comments/thunkComments';
import { formatCompactRelativeTime } from '../../utils/formatRelativeTime';
import type { Post, Comment } from '../../features/api/types';
import styles from './PostModal.module.css';

const EmojiPicker = lazy(() => import('emoji-picker-react'));

type PostModalProps = {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
};

export const PostModal = ({ postId, isOpen, onClose }: PostModalProps) => {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth.user);
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const emojiControlRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen || !postId) return;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [postData, commentsData] = await Promise.all([
          backendApi.getPostById(postId),
          backendApi.getPostComments(postId),
        ]);
        setPost(postData);
        setComments(commentsData);
      } catch (err) {
        setError('Failed to load post');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchData();
  }, [postId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Close emoji picker when clicking outside
  useEffect(() => {
    if (!isEmojiPickerOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!emojiControlRef.current?.contains(event.target as Node)) {
        setIsEmojiPickerOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isEmojiPickerOpen]);

  const handleLike = async () => {
    if (!post) return;
    await dispatch(togglePostLike(post._id));
    // Update local post state
    setPost(prev => prev ? {
      ...prev,
      likedByMe: !prev.likedByMe,
      likesCount: prev.likedByMe ? prev.likesCount - 1 : prev.likesCount + 1
    } : null);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !post || isSubmitting) return;

    try {
      setIsSubmitting(true);
      const newComment = await backendApi.addComment(post._id, commentText);
      setComments(prev => [...prev, newComment]);
      setCommentText('');
      setPost(prev => prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null);
      setIsEmojiPickerOpen(false);
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    const input = inputRef.current;
    const selectionStart = input?.selectionStart ?? commentText.length;
    const selectionEnd = input?.selectionEnd ?? selectionStart;
    const nextText = `${commentText.slice(0, selectionStart)}${emoji}${commentText.slice(selectionEnd)}`.slice(0, 1000);
    const nextCursorPosition = Math.min(selectionStart + emoji.length, nextText.length);

    setCommentText(nextText);
    setIsEmojiPickerOpen(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(nextCursorPosition, nextCursorPosition);
    });
  };

  const handleCommentLike = async (commentId: string) => {
    if (!post) return;
    await dispatch(toggleCommentLike({ postId: post._id, commentId }));
    // Update local comment state
    setComments(prev => prev.map(c => {
      if (c._id === commentId) {
        return {
          ...c,
          likedByMe: !c.likedByMe,
          likesCount: c.likedByMe ? c.likesCount - 1 : c.likesCount + 1
        };
      }
      return c;
    }));
  };

  const handleDeletePost = async () => {
    if (!post) return;
    await backendApi.deletePost(post._id);
    setMenuOpen(false);
    onClose();
  };

  const handleCopyLink = async () => {
    if (!post) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/posts/${post._id}`);
    } catch {
      console.error('Failed to copy post link');
    } finally {
      setMenuOpen(false);
    }
  };

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const author = post && typeof post.author !== 'string' ? post.author : null;
  const canDeletePost = currentUser && author && currentUser._id === author._id;

  return (
    <div className={styles.modalOverlay} onClick={handleOverlayClick}>
      <div className={styles.modalContent}>
        <button 
          className={styles.closeButton} 
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(true);
          }} 
          aria-label="Post menu"
        >
          <Ellipsis size={24} />
        </button>
        
        {menuOpen ? (
          <div className={styles.menuOverlay} onClick={() => setMenuOpen(false)}>
            <div className={styles.menuPanel} onClick={(e) => e.stopPropagation()}>
              {canDeletePost ? (
                <button type="button" className={styles.deleteAction} onClick={handleDeletePost}>
                  Delete post
                </button>
              ) : null}
              <button type="button" className={styles.menuAction} onClick={handleCopyLink}>
                Copy link
              </button>
              <button type="button" className={styles.menuAction} onClick={() => setMenuOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : null}
        
        {isLoading ? (
          <div className={styles.loader}>Loading...</div>
        ) : null}
        
        {error ? (
          <div className={styles.error}>
            <h3>Could not load post</h3>
            <p>{error}</p>
          </div>
        ) : null}
        
        {!isLoading && !error && post && author ? (
          <>
            <div className={styles.imageSection}>
              <img src={post.image} alt={post.caption || 'Post'} />
            </div>
            
            <div className={styles.contentSection}>
              <div className={styles.postHeader}>
                <Link to={`/users/${author.username}`}>
                  <Avatar src={author.avatar} username={author.username} size="sm" />
                  <strong>{author.username}</strong>
                </Link>
              </div>

              <div className={styles.commentsSection}>
                {post.caption ? (
                  <div className={styles.caption}>
                    <Link to={`/users/${author.username}`}>
                      <Avatar src={author.avatar} username={author.username} size="sm" />
                    </Link>
                    <div>
                      <p>
                        <Link to={`/users/${author.username}`}>
                          <strong>{author.username}</strong>
                        </Link>{' '}
                        {post.caption}
                      </p>
                    </div>
                  </div>
                ) : null}

                {comments.map((comment) => {
                  const commentAuthor = typeof comment.author !== 'string' ? comment.author : null;
                  if (!commentAuthor) return null;

                  return (
                    <div key={comment._id} className={styles.comment}>
                      <Link to={`/users/${commentAuthor.username}`}>
                        <Avatar src={commentAuthor.avatar} username={commentAuthor.username} size="sm" />
                      </Link>
                      <div className={styles.commentBody}>
                        <p>
                          <Link to={`/users/${commentAuthor.username}`}>
                            <strong>{commentAuthor.username}</strong>
                          </Link>{' '}
                          {comment.text}
                        </p>
                        <div className={styles.commentMeta}>
                          <span>{formatCompactRelativeTime(comment.createdAt)}</span>
                          {comment.likesCount > 0 ? <span>{comment.likesCount} likes</span> : null}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`${styles.commentLikeButton} ${comment.likedByMe ? styles.liked : ''}`}
                        onClick={() => handleCommentLike(comment._id)}
                        aria-label="Like comment"
                      >
                        <Heart size={13} fill={comment.likedByMe ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className={styles.actionsSection}>
                <div className={styles.actions}>
                  <button
                    className={`${styles.iconButton} ${post.likedByMe ? styles.liked : ''}`}
                    onClick={handleLike}
                    aria-label={post.likedByMe ? 'Unlike' : 'Like'}
                  >
                    <Heart size={24} fill={post.likedByMe ? 'currentColor' : 'none'} />
                  </button>
                  <button className={styles.iconButton} aria-label="Comment">
                    <MessageCircle size={24} />
                  </button>
                </div>
              </div>

              {post.likesCount > 0 ? (
                <div className={styles.likes}>{post.likesCount} likes</div>
              ) : null}

              <div className={styles.timestamp}>
                {formatCompactRelativeTime(post.createdAt)}
              </div>

              <form className={styles.commentForm} onSubmit={handleCommentSubmit}>
                <div className={styles.emojiControl} ref={emojiControlRef}>
                  <button
                    className={styles.emojiButton}
                    type="button"
                    aria-label="Choose emoji"
                    aria-expanded={isEmojiPickerOpen}
                    onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
                  >
                    <img src="/emoji.svg" alt="" />
                  </button>
                  {isEmojiPickerOpen ? (
                    <div className={styles.emojiPicker}>
                      <Suspense fallback={<div className={styles.emojiPickerLoading}>Loading...</div>}>
                        <EmojiPicker
                          height={360}
                          width={320}
                          lazyLoadEmojis
                          previewConfig={{ showPreview: false }}
                          onEmojiClick={(emojiData) => handleEmojiSelect(emojiData.emoji)}
                        />
                      </Suspense>
                    </div>
                  ) : null}
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={isSubmitting}
                />
                <button type="submit" disabled={!commentText.trim() || isSubmitting}>
                  Post
                </button>
              </form>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
