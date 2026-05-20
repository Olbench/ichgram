import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { Avatar } from '../../components/ui/Avatar';
import { StatusView } from '../../components/ui/StatusView';
import { fetchFollowers, fetchFollowing } from '../../features/follows/thunkFollows';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './FollowsPage.module.css';

export const FollowsPage = () => {
  const { userId, type } = useParams();
  const dispatch = useAppDispatch();
  const { followers, following, isLoading, error } = useAppSelector((state) => state.follows);
  const isFollowersPage = type === 'followers';
  const users = isFollowersPage ? (followers || []) : (following || []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    if (isFollowersPage) {
      void dispatch(fetchFollowers(userId));
    } else {
      void dispatch(fetchFollowing(userId));
    }
  }, [dispatch, isFollowersPage, userId]);

  return (
    <AppLayout>
      <section className={styles.page}>
        <div className={styles.title}>
          <h1>{isFollowersPage ? 'Followers' : 'Following'}</h1>
        </div>
        {isLoading ? <StatusView title="Loading users..." /> : null}
        {error ? <StatusView title="Could not load list" description={error} /> : null}
        {!isLoading && users.length === 0 ? <StatusView title="No users here yet" /> : null}
        <div className={styles.list}>
          {users.map((user) => (
            <Link className={styles.user} key={user._id} to={`/users/${user.username}`}>
              <Avatar src={user.avatar} username={user.username} />
              <span>
                <strong>{user.username}</strong>
                <small>{user.fullName || 'No name provided'}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </AppLayout>
  );
};
