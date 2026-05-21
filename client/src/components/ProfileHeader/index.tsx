import { Link } from 'react-router-dom';
import type { User } from '../../features/api/types';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import styles from './ProfileHeader.module.css';

type ProfileHeaderProps = {
  user: User;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isOwnProfile?: boolean;
  isFollowing?: boolean;
  onFollowToggle?: () => void;
  onEditProfile?: () => void;
  showMessageButton?: boolean;
};

export const ProfileHeader = ({
  user,
  followersCount = 0,
  followingCount = 0,
  postsCount = 0,
  isOwnProfile = false,
  isFollowing = false,
  onFollowToggle,
  onEditProfile,
  showMessageButton = false,
}: ProfileHeaderProps) => (
  <section className={styles.header}>
    <div className={styles.avatarRing}>
      <Avatar src={user.avatar} username={user.username} size={220} />
    </div>
    <div className={styles.content}>
      <div className={styles.topline}>
        <h1>{user.username}</h1>
        {isOwnProfile ? (
          <Button type="button" variant="secondary" onClick={onEditProfile}>
            Edit profile
          </Button>
        ) : (
          <>
            <Button type="button" variant={isFollowing ? 'secondary' : 'primary'} onClick={onFollowToggle}>
              {isFollowing ? 'Following' : 'Follow'}
            </Button>
            {showMessageButton ? (
              <Link className={styles.messageButton} to="/messages" state={{ selectedUser: user }}>
                Message
              </Link>
            ) : null}
          </>
        )}
      </div>
      <div className={styles.stats}>
        <span className={styles.statItem}>
          <strong>{postsCount}</strong> posts
        </span>
        <Link to={`/users/${user._id}/followers`} className={styles.statLink}>
          <strong>{followersCount}</strong> followers
        </Link>
        <Link to={`/users/${user._id}/following`} className={styles.statLink}>
          <strong>{followingCount}</strong> following
        </Link>
      </div>
      <div className={styles.bio}>
        <strong>{user.fullName}</strong>
        <p>{user.bio || 'No bio yet.'}</p>
      </div>
    </div>
  </section>
);
