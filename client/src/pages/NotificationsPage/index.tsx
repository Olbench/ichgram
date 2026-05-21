import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { useNotifications } from '../../hooks/useNotifications';
import styles from './NotificationsPage.module.css';

export const NotificationsPage = () => {
  const {
    items,
    isLoading,
    error,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
    getNotificationText,
  } = useNotifications();

  return (
    <AppLayout>
      <section className={styles.page}>
        <div className={styles.header}>
          <h1>Notifications</h1>
          {unreadCount > 0 ? (
            <Button type="button" variant="secondary" onClick={handleMarkAllAsRead}>
              Mark all as read
            </Button>
          ) : null}
        </div>
        {isLoading ? <p className={styles.state}>Loading...</p> : null}
        {error ? <p className={styles.state}>{error}</p> : null}
        {!isLoading && !error && items.length === 0 ? (
          <div className={styles.emptyState}>
            <h2>No notifications</h2>
            <p>You'll see notifications here when someone interacts with you</p>
          </div>
        ) : null}
        <div className={styles.list}>
          {items.map((notification) => {
            const relatedUser = notification.relatedUser || {
              _id: 'unknown',
              username: 'user',
              avatar: '',
            };

            return (
              <div
                key={notification._id}
                className={`${styles.notification} ${!notification.read ? styles.unread : ''}`}
                onClick={() => !notification.read && handleMarkAsRead(notification._id)}
              >
                <Link to={`/users/${relatedUser.username}`} className={styles.avatar}>
                  <Avatar src={relatedUser.avatar} username={relatedUser.username} size="sm" />
                </Link>
                <div className={styles.content}>
                  <p>
                    <Link
                      to={`/users/${relatedUser.username}`}
                      className={styles.username}
                      onClick={(event) => event.stopPropagation()}
                    >
                      {relatedUser.username}
                    </Link>{' '}
                    {getNotificationText(notification).replace(`${relatedUser.username} `, '')}
                  </p>
                  <small>{new Date(notification.createdAt).toLocaleDateString()}</small>
                </div>
                {!notification.read ? <span className={styles.dot} /> : null}
              </div>
            );
          })}
        </div>
      </section>
    </AppLayout>
  );
};
