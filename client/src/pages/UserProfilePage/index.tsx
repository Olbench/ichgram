import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { ProfilePostGrid } from '../../components/ProfilePostGrid';
import { ProfileHeader } from '../../components/ProfileHeader';
import { ProfilePostModal } from '../../components/ProfilePostModal';
import { StatusView } from '../../components/ui/StatusView';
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

  const selectedPost = (userPosts || []).find((post) => post._id === selectedPostId) ?? null;

  return (
    <AppLayout>
      <section className={styles.page}>
        {isLoading ? <StatusView title="Loading profile..." /> : null}
        {error ? <StatusView title="Profile unavailable" description={error} /> : null}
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
            {postsLoading ? <StatusView title="Loading posts..." /> : null}
            {postsError ? <StatusView title="Could not load posts" description={postsError} /> : null}
            {!postsLoading && (userPosts || []).length > 0 ? (
              <ProfilePostGrid posts={userPosts || []} onPostClick={(post) => setSelectedPostId(post._id)} />
            ) : null}
            {!postsLoading && !postsError && (userPosts || []).length === 0 ? <StatusView title="No posts yet" /> : null}
            {selectedPost ? <ProfilePostModal post={selectedPost} onClose={() => setSelectedPostId(null)} /> : null}
          </>
        ) : null}
      </section>
    </AppLayout>
  );
};
