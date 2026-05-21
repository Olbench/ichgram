import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { ProfilePostGrid } from '../../components/ProfilePostGrid';
import { ProfileHeader } from '../../components/ProfileHeader';
import { PostModal } from '../../components/PostModal';
import { fetchFollowStatus, toggleFollow } from '../../features/follows/thunkFollows';
import { fetchUserPosts } from '../../features/posts/thunkPosts';
import { fetchUserProfile } from '../../features/profile/thunkProfile';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './UserProfilePage.module.css';

export const UserProfilePage = () => {
  const { username } = useParams();
  const dispatch = useAppDispatch();
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const currentUser = useAppSelector((state) => state.auth.user);
  const { currentProfile, isLoading, error } = useAppSelector((state) => state.profile);
  const { userPosts, isLoading: postsLoading, error: postsError } = useAppSelector((state) => state.posts);
  const followStatus = useAppSelector((state) =>
    currentProfile ? state.follows.statusByUserId[currentProfile._id] : undefined,
  );

  useEffect(() => {
    if (username) {
      void dispatch(fetchUserProfile(username));
      void dispatch(fetchUserPosts(username));
      setSelectedPostId(null);
    }
  }, [dispatch, username]);

  useEffect(() => {
    if (currentProfile) {
      void dispatch(fetchFollowStatus(currentProfile._id));
    }
  }, [currentProfile, dispatch]);

  return (
    <AppLayout>
      <section className={styles.page}>
        {isLoading ? <p className={styles.state}>Loading...</p> : null}
        {error ? <p className={styles.state}>{error}</p> : null}
        {currentProfile ? (
          <>
            <ProfileHeader
              user={currentProfile}
              isOwnProfile={currentUser?._id === currentProfile._id}
              followersCount={followStatus?.followersCount}
              followingCount={followStatus?.followingCount}
              isFollowing={followStatus?.isFollowing}
              onFollowToggle={() => dispatch(toggleFollow(currentProfile._id))}
              postsCount={userPosts?.length || 0}
              showMessageButton={currentUser?._id !== currentProfile._id}
            />
            {postsLoading ? <p className={styles.state}>Loading...</p> : null}
            {postsError ? <p className={styles.state}>{postsError}</p> : null}
            {!postsLoading && (userPosts || []).length > 0 ? (
              <ProfilePostGrid posts={userPosts || []} onPostClick={(post) => setSelectedPostId(post._id)} />
            ) : null}
            {!postsLoading && !postsError && (userPosts || []).length === 0 ? <p className={styles.state}>No posts yet</p> : null}
            {selectedPostId ? (
              <PostModal postId={selectedPostId} isOpen={!!selectedPostId} onClose={() => setSelectedPostId(null)} />
            ) : null}
          </>
        ) : null}
      </section>
    </AppLayout>
  );
};
