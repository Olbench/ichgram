import { Heart, MessageCircle, MoreHorizontal } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Post } from '../../features/api/types';
import { addComment, fetchPostComments, toggleCommentLike } from '../../features/comments/thunkComments';
import { deletePost, togglePostLike } from '../../features/posts/thunkPosts';
import { useAppDispatch, useAppSelector } from '../../features/store';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import styles from './ProfilePostModal.module.css';

const EmojiPicker = lazy(() => import('emoji-picker-react'));

type ProfilePostModalProps = {
  post: Post;
  onClose: () => void;
};

const getAuthor = (post: Post) => {
  if (typeof post.author === 'string') {
    return { _id: post.author, username: 'user', avatar: '' };
  }
  return post.author;
};

const formatCommentTime = (timestamp: string): string => {
  const now = new Date();
  const past = new Date(timestamp);
  const diffInMinutes = Math.floor((now.getTime() - past.getTime()) / 60000);

  if (diffInMinutes < 60) {
    return `${Math.max(1, diffInMinutes)} m.`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} h.`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} d.`;
};

export const ProfilePostModal = ({ post, onClose }: ProfilePostModalProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [commentText, setCommentText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const emojiControlRef = useRef<HTMLDivElement | null>(null);
  const comments = useAppSelector((state) => state.comments.byPostId[post._id] ?? []);
  const loadingPostIds = useAppSelector((state) => state.comments.loadingPostIds);
  const currentUser = useAppSelector((state) => state.auth.user);
  const author = getAuthor(post);
  const commentsLoading = loadingPostIds.includes(post._id);
  const canDeletePost = currentUser?._id === author._id;

  useEffect(() => {
    void dispatch(fetchPostComments(post._id));
  }, [dispatch, post._id]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (!isEmojiPickerOpen) {
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!emojiControlRef.current?.contains(event.target as Node)) {
        setIsEmojiPickerOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isEmojiPickerOpen]);

  const handleAddComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) {
      return;
    }
    void dispatch(addComment({ postId: post._id, text }));
    setCommentText('');
    setIsEmojiPickerOpen(false);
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

  const handleDeletePost = async () => {
    await dispatch(deletePost(post._id));
    onClose();
  };

  const handleGoToPost = () => {
    setMenuOpen(false);
    onClose();
    navigate(`/posts/${post._id}`);
  };

  const handleEditPost = () => {
    setMenuOpen(false);
    onClose();
    navigate(`/posts/${post._id}`);
  };

  const handleCopyLink = async () => {
    const link = `${window.location.origin}/posts/${post._id}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      console.error('Failed to copy post link');
    } finally {
      setMenuOpen(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div className={styles.modal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <header className={styles.header}>
          <Link to={`/users/${author.username}`} className={styles.author}>
            <Avatar src={author.avatar} username={author.username} size={32} />
            <strong>{author.username}</strong>
          </Link>
          <div className={styles.menuWrap}>
            <button
              type="button"
              className={styles.menuButton}
              aria-label="Post menu"
              onClick={() => setMenuOpen((value) => !value)}
            >
              <MoreHorizontal size={18} />
            </button>
            {menuOpen ? (
              <div className={styles.menuOverlay} role="presentation" onClick={() => setMenuOpen(false)}>
                <div className={styles.menuPanel} role="menu" onClick={(event) => event.stopPropagation()}>
                  {canDeletePost ? (
                    <button type="button" className={styles.deleteAction} onClick={handleDeletePost}>
                      Delete post
                    </button>
                  ) : null}
                  {canDeletePost ? (
                    <button type="button" className={styles.menuAction} onClick={handleEditPost}>
                      Edit
                    </button>
                  ) : null}
                  <button type="button" className={styles.menuAction} onClick={handleGoToPost}>
                    Go to post
                  </button>
                  <button type="button" className={styles.menuAction} onClick={handleCopyLink}>
                    Copy link
                  </button>
                  <button type="button" className={styles.menuAction} onClick={() => setMenuOpen(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </header>

        <section className={styles.imageWrap}>
          <img src={post.image} alt={post.caption || 'Post image'} />
        </section>

        <section className={styles.side}>
          <div className={styles.details}>
            {post.caption?.trim() ? (
              <div className={styles.captionBlock}>
                <Link to={`/users/${author.username}`} className={styles.inlineUser}>
                  <Avatar src={author.avatar} username={author.username} size={32} />
                </Link>
                <p>
                  <Link to={`/users/${author.username}`} className={styles.inlineUserName}>
                    <strong>{author.username}</strong>
                  </Link>{' '}
                  {post.caption}
                </p>
              </div>
            ) : null}

            <div className={styles.comments}>
              {commentsLoading ? <p className={styles.note}>Loading comments...</p> : null}
              {!commentsLoading && comments.length === 0 ? <p className={styles.note}>No comments yet.</p> : null}
              {comments.map((comment) => {
                const commentAuthor =
                  typeof comment.author === 'string' ? { _id: comment.author, username: 'user', avatar: '' } : comment.author;
                return (
                  <div key={comment._id} className={styles.commentRow}>
                    <Link to={`/users/${commentAuthor.username}`} className={styles.inlineUser}>
                      <Avatar src={commentAuthor.avatar} username={commentAuthor.username} size={28} />
                    </Link>
                    <div className={styles.commentBody}>
                      <p>
                        <Link to={`/users/${commentAuthor.username}`} className={styles.inlineUserName}>
                          <strong>{commentAuthor.username}</strong>
                        </Link>{' '}
                        {comment.text}
                      </p>
                      <div className={styles.commentMeta}>
                        <span>{formatCommentTime(comment.createdAt)}</span>
                        <span>Likes: {comment.likesCount}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`${styles.commentLikeButton} ${comment.likedByMe ? styles.liked : ''}`}
                      onClick={() => dispatch(toggleCommentLike({ postId: post._id, commentId: comment._id }))}
                      aria-label="Like comment"
                    >
                      <Heart size={13} fill={comment.likedByMe ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <footer className={styles.footer}>
            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.iconButton} ${post.likedByMe ? styles.liked : ''}`}
                onClick={() => dispatch(togglePostLike(post._id))}
                aria-label="Like post"
              >
                <Heart size={22} fill={post.likedByMe ? 'currentColor' : 'none'} />
              </button>
              <button type="button" className={styles.iconButton} aria-label="Comment" onClick={() => inputRef.current?.focus()}>
                <MessageCircle size={22} />
              </button>
            </div>
            <strong className={styles.likes}>{post.likesCount} likes</strong>
            <form className={styles.commentForm} onSubmit={handleAddComment}>
              <div className={styles.commentInputShell}>
                <div className={styles.emojiControl} ref={emojiControlRef}>
                  <button
                    className={styles.emojiButton}
                    type="button"
                    aria-label="Choose emoji"
                    aria-expanded={isEmojiPickerOpen}
                    onClick={() => setIsEmojiPickerOpen((isOpen) => !isOpen)}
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
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="Add a comment..."
                  maxLength={1000}
                />
              </div>
              <Button type="submit" variant="ghost" disabled={!commentText.trim() || !currentUser}>
                Send
              </Button>
            </form>
          </footer>
        </section>
      </div>
    </div>
  );
};
