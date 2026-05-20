import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PostCard } from '../../components/PostCard';
import { StatusView } from '../../components/ui/StatusView';
import { backendApi } from '../../features/api/backendApi';
import type { Post } from '../../features/api/types';
import styles from './PostDetailPage.module.css';

export const PostDetailPage = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!postId) {
        setError('Post ID is missing');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const data = await backendApi.getPostById(postId);
        setPost(data);
      } catch (err) {
        setError('Failed to load post');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchPost();
  }, [postId]);

  return (
    <AppLayout>
      <section className={styles.page}>
        <header className={styles.header}>
          <button className={styles.backButton} type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={24} />
            <span>Back</span>
          </button>
        </header>
        {isLoading ? <StatusView title="Loading post..." /> : null}
        {error ? <StatusView title="Could not load post" description={error} /> : null}
        {!isLoading && !error && post ? (
          <div className={styles.postContainer}>
            <PostCard post={post} showActions={true} />
          </div>
        ) : null}
      </section>
    </AppLayout>
  );
};
