import { Heart, MoreHorizontal, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Post } from '../../features/api/types';
import { addComment, deleteComment, fetchPostComments, toggleCommentLike } from '../../features/comments/thunkComments';
import { fetchFollowStatus, toggleFollow } from '../../features/follows/thunkFollows';
import { deletePost, togglePostLike, updatePost } from '../../features/posts/thunkPosts';
import { useAppDispatch, useAppSelector } from '../../features/store';
import { formatCompactRelativeTime } from '../../utils/formatRelativeTime';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import styles from './PostCard.module.css';

type PostCardProps = {
  post: Post;
  showActions?: boolean; // Show edit/delete buttons only on detail page
};

const getAuthor = (post: Post) => {
  if (typeof post.author === 'string') {
    return { _id: post.author, username: 'user', avatar: '' };
  }

  return post.author;
};

export const PostCard = ({ post, showActions = false }: PostCardProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [commentText, setCommentText] = useState('');
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption || '');
  const currentUser = useAppSelector((state) => state.auth.user);
  const comments = useAppSelector((state) => state.comments.byPostId[post._id] ?? []);
  const author = getAuthor(post);
  const canDeletePost = currentUser?._id === author._id;
  const canEditPost = currentUser?._id === author._id;
  const isOwnPost = currentUser?._id === author._id;
  
  // Get follow status for this user
  const followStatus = useAppSelector((state) => 
    state.follows.statusByUserId[author._id]
  );
  const shouldShowFollowButton = !isOwnPost && followStatus?.isFollowing === false;

  useEffect(() => {
    if (commentsOpen) {
      void dispatch(fetchPostComments(post._id));
    }
  }, [commentsOpen, dispatch, post._id]);

  useEffect(() => {
    if (!isOwnPost) {
      void dispatch(fetchFollowStatus(author._id));
    }
  }, [author._id, dispatch, isOwnPost]);

  const handleAddComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = commentText.trim();

    if (!text) {
      return;
    }

    void dispatch(addComment({ postId: post._id, text }));
    setCommentText('');
  };

  const handleEditPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const caption = editCaption.trim();

    await dispatch(updatePost({ postId: post._id, caption }));
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditCaption(post.caption || '');
    setIsEditing(false);
  };

  const handleFollowToggle = () => {
    void dispatch(toggleFollow(author._id));
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/posts/${post._id}`);
    } catch {
      console.error('Failed to copy post link');
    } finally {
      setMenuOpen(false);
    }
  };

  const handleDeletePost = async () => {
    await dispatch(deletePost(post._id));
    setMenuOpen(false);
    if (showActions) {
      navigate('/');
    }
  };

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <Link to={`/users/${author.username}`} className={styles.author}>
          <div className={styles.avatarWithRing}>
            <Avatar src={author.avatar} username={author.username} size="sm" />
          </div>
          <div className={styles.authorMeta}>
            <strong>{author.username}</strong>
            <small>{formatCompactRelativeTime(post.createdAt)}</small>
            {shouldShowFollowButton ? (
              <>
                <span>•</span>
                <button 
                  type="button" 
                  className={styles.followButton}
                  onClick={(e) => {
                    e.preventDefault();
                    handleFollowToggle();
                  }}
                >
                  follow
                </button>
              </>
            ) : null}
          </div>
        </Link>
        {showActions && (
          <div className={styles.headerActions}>
            <button
              className={styles.iconButton}
              type="button"
              aria-label="Post menu"
              onClick={() => setMenuOpen(true)}
            >
              <MoreHorizontal size={20} />
            </button>
            {menuOpen ? (
              <div className={styles.menuOverlay} role="presentation" onClick={() => setMenuOpen(false)}>
                <div className={styles.menuPanel} role="menu" onClick={(event) => event.stopPropagation()}>
                  {canEditPost ? (
                    <button type="button" className={styles.menuAction} onClick={() => {
                      setIsEditing(true);
                      setMenuOpen(false);
                    }}>
                      Edit
                    </button>
                  ) : null}
                  {canDeletePost ? (
                    <button type="button" className={styles.deleteAction} onClick={handleDeletePost}>
                      Delete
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
          </div>
        )}
      </header>
      <Link to={`/posts/${post._id}`}>
        <img className={styles.image} src={post.image} alt={post.caption || `Post by ${author.username}`} />
      </Link>
      <div className={styles.actions}>
        <button
          className={`${styles.iconButton} ${post.likedByMe ? styles.liked : ''}`}
          type="button"
          aria-label="Toggle post like"
          onClick={() => dispatch(togglePostLike(post._id))}
        >
          <Heart size={24} fill={post.likedByMe ? 'currentColor' : 'none'} />
        </button>
        <button
          className={styles.iconButton}
          type="button"
          aria-label="Show comments"
          onClick={() => setCommentsOpen((value) => !value)}
        >
          <img src="/feed/comment.svg" alt="" />
        </button>
      </div>
      <div className={styles.body}>
        <strong>{post.likesCount.toLocaleString('en-US').replace(/,/g, ' ')} likes</strong>
        {isEditing ? (
          <form className={styles.editForm} onSubmit={handleEditPost}>
            <input
              value={editCaption}
              onChange={(event) => setEditCaption(event.target.value)}
              placeholder="Write a caption..."
              maxLength={2200}
              autoFocus
            />
            <div className={styles.editActions}>
              <Button type="submit" variant="primary">
                Save
              </Button>
              <Button type="button" variant="secondary" onClick={handleCancelEdit}>
                Cancel
              </Button>
            </div>
          </form>
        ) : post.caption ? (
          <p className={styles.caption}>
            <Link to={`/users/${author.username}`}>{author.username}</Link>
            <span>{post.caption}</span>
          </p>
        ) : null}
        <button className={styles.commentsToggle} type="button" onClick={() => setCommentsOpen((value) => !value)}>
          View all {post.commentsCount || comments.length} comments
        </button>
      </div>
      {commentsOpen ? (
        <section className={styles.comments}>
          {comments.map((comment) => {
            const commentAuthor =
              typeof comment.author === 'string' ? { _id: comment.author, username: 'user', avatar: '' } : comment.author;
            const canDeleteComment = currentUser?._id === commentAuthor._id;

            return (
              <div className={styles.comment} key={comment._id}>
                <Avatar src={commentAuthor.avatar} username={commentAuthor.username} size="sm" />
                <p>
                  <strong>{commentAuthor.username}</strong> {comment.text}
                </p>
                <button
                  className={styles.iconButton}
                  type="button"
                  aria-label="Toggle comment like"
                  onClick={() => dispatch(toggleCommentLike({ postId: post._id, commentId: comment._id }))}
                >
                  <Heart size={16} fill={comment.likedByMe ? 'currentColor' : 'none'} />
                </button>
                <span>{comment.likesCount}</span>
                {canDeleteComment ? (
                  <button
                    className={styles.iconButton}
                    type="button"
                    aria-label="Delete comment"
                    onClick={() => dispatch(deleteComment({ postId: post._id, commentId: comment._id }))}
                  >
                    <Trash2 size={16} />
                  </button>
                ) : null}
              </div>
            );
          })}
          <form className={styles.commentForm} onSubmit={handleAddComment}>
            <input
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Add a comment..."
              maxLength={1000}
            />
            <Button type="submit" variant="ghost" disabled={!commentText.trim()}>
              Post
            </Button>
          </form>
        </section>
      ) : null}
    </article>
  );
};
