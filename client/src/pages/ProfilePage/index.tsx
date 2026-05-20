import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { ProfileHeader } from '../../components/ProfileHeader';
import { ProfilePostGrid } from '../../components/ProfilePostGrid';
import { ProfilePostModal } from '../../components/ProfilePostModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import type { UpdateProfilePayload } from '../../features/api/types';
import { loadCurrentUser } from '../../features/auth/thunkAuth';
import { fetchFollowStatus } from '../../features/follows/thunkFollows';
import { fetchUserPosts } from '../../features/posts/thunkPosts';
import { updateProfile, uploadAvatar } from '../../features/profile/thunkProfile';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './ProfilePage.module.css';

type ProfileFormValues = UpdateProfilePayload & {
  avatar: FileList;
};

export const ProfilePage = () => {
  const dispatch = useAppDispatch();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const user = useAppSelector((state) => state.auth.user);
  const followStatus = useAppSelector((state) => (user ? state.follows.statusByUserId[user._id] : undefined));
  const { userPosts, isLoading: postsLoading, error: postsError } = useAppSelector((state) => state.posts);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>();

  useEffect(() => {
    if (user) {
      reset({
        username: user.username,
        fullName: user.fullName ?? '',
        bio: user.bio ?? '',
        email: user.email,
      });
      void dispatch(fetchFollowStatus(user._id));
      void dispatch(fetchUserPosts(user.username));
    }
  }, [dispatch, reset, user]);

  useEffect(() => {
    if (!isEditOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsEditOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isEditOpen]);

  const onSubmit = handleSubmit(async (values) => {
    await dispatch(
      updateProfile({
        username: values.username,
        fullName: values.fullName,
        bio: values.bio,
        email: values.email,
      }),
    );

    const avatar = values.avatar?.item(0);

    if (avatar) {
      await dispatch(uploadAvatar(avatar));
    }

    void dispatch(loadCurrentUser());
  });

  if (!user) {
    return null;
  }

  const selectedPost = userPosts.find((post) => post._id === selectedPostId) ?? null;

  return (
    <AppLayout>
      <section className={styles.page}>
        <ProfileHeader
          user={user}
          isOwnProfile
          followersCount={followStatus?.followersCount}
          followingCount={followStatus?.followingCount}
          postsCount={userPosts.length}
          onEditProfile={() => setIsEditOpen((value) => !value)}
        />
        {isEditOpen ? (
          <div className={styles.editOverlay} role="presentation" onClick={() => setIsEditOpen(false)}>
            <div className={styles.editModal} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>Edit profile</h2>
                <button
                  type="button"
                  className={styles.closeButton}
                  aria-label="Close edit profile"
                  onClick={() => setIsEditOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form className={styles.form} onSubmit={onSubmit}>
                <Input
                  label="Username"
                  error={errors.username?.message}
                  {...register('username', { required: 'Username is required' })}
                />
                <Input label="Full name" error={errors.fullName?.message} {...register('fullName')} />
                <Input
                  label="Email"
                  type="email"
                  error={errors.email?.message}
                  {...register('email', { required: 'Email is required' })}
                />
                <Textarea label="Bio" maxLength={150} error={errors.bio?.message} {...register('bio')} />
                <Input label="Avatar" type="file" accept="image/*" {...register('avatar')} />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save changes'}
                </Button>
              </form>
            </div>
          </div>
        ) : null}
        {postsLoading ? <p className={styles.state}>Loading posts...</p> : null}
        {postsError ? <p className={styles.state}>{postsError}</p> : null}
        {!postsLoading && !postsError && userPosts.length > 0 ? (
          <ProfilePostGrid posts={userPosts} onPostClick={(post) => setSelectedPostId(post._id)} />
        ) : null}
        {!postsLoading && !postsError && userPosts.length === 0 ? <p className={styles.state}>No posts yet</p> : null}
        {selectedPost ? <ProfilePostModal post={selectedPost} onClose={() => setSelectedPostId(null)} /> : null}
      </section>
    </AppLayout>
  );
};
