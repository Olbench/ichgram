import { useEffect, useRef, memo } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../../hooks/useNotifications';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import { StatusView } from '../../ui/StatusView';
import styles from './NotificationsPanel.module.css';

type NotificationsPanelProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const NotificationsPanel = memo(({ isOpen, onClose }: NotificationsPanelProps) => {
  const panelRef = useRef<HTMLElement>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const {
    items,
    isLoading,
    error,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
    getNotificationText,
  } = useNotifications();

  // Enable focus trap when panel is open
  useFocusTrap(panelRef, isOpen);

  // Handle Escape key to close panel
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Focus management - move focus to panel when opened, return when closed
  useEffect(() => {
    if (isOpen && panelRef.current) {
      // Save the element that triggered the panel opening
      triggerElementRef.current = document.activeElement as HTMLElement;
      
      // Move focus to the panel
      panelRef.current.focus();
    } else if (!isOpen && triggerElementRef.current) {
      // Return focus to the trigger element when panel closes
      triggerElementRef.current.focus();
      triggerElementRef.current = null;
    }
  }, [isOpen]);

  // Separate unread and read notifications
  const unreadNotifications = items.filter((n) => !n.read);
  const readNotifications = items.filter((n) => n.read);

  return (
    <>
      <aside
        id="notifications-panel"
        ref={panelRef}
        className={`${styles.panel} ${isOpen ? styles.open : ''}`}
        role="complementary"
        aria-label="Notifications panel"
        aria-hidden={!isOpen}
        tabIndex={-1}
      >
      {/* Conditional rendering: only render content when panel is open */}
      {isOpen && (
        <div className={styles.content}>
          <div className={styles.header}>
            <h2 className={styles.heading}>Notifications</h2>
            {unreadCount > 0 && (
              <Button type="button" variant="secondary" onClick={handleMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
          </div>

          {isLoading && <StatusView title="Loading notifications..." />}
          {error && <StatusView title="Could not load notifications" description={error} />}
          {!isLoading && !error && items.length === 0 && (
            <StatusView
              title="No notifications"
              description="You'll see notifications here when someone interacts with you"
            />
          )}

          {!isLoading && !error && items.length > 0 && (
            <>
              {unreadNotifications.length > 0 && (
                <>
                  <h3 className={styles.sectionLabel}>New</h3>
                  <div className={styles.notificationList}>
                    {unreadNotifications.map((notification) => {
                      const relatedUser = notification.relatedUser || {
                        _id: 'unknown',
                        username: 'user',
                        avatar: '',
                      };

                      return (
                        <div
                          key={notification._id}
                          className={`${styles.notificationItem} ${styles.unread}`}
                          onClick={() => handleMarkAsRead(notification._id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleMarkAsRead(notification._id);
                            }
                          }}
                        >
                          <Link to={`/users/${relatedUser.username}`} className={styles.avatarLink}>
                            <Avatar src={relatedUser.avatar} username={relatedUser.username} size={40} />
                          </Link>
                          <div className={styles.notificationContent}>
                            <p className={styles.notificationText}>
                              <Link
                                to={`/users/${relatedUser.username}`}
                                className={styles.username}
                                onClick={(event) => event.stopPropagation()}
                              >
                                {relatedUser.username}
                              </Link>{' '}
                              {getNotificationText(notification).replace(`${relatedUser.username} `, '')}
                            </p>
                            <small className={styles.timestamp}>
                              {new Date(notification.createdAt).toLocaleDateString()}
                            </small>
                          </div>
                          {notification.relatedPost && (
                            <Link to={`/posts/${notification.relatedPost._id}`} className={styles.thumbnailLink}>
                              <img
                                src={notification.relatedPost.image}
                                alt="Post thumbnail"
                                className={styles.thumbnail}
                              />
                            </Link>
                          )}
                          <span className={styles.unreadDot} />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {readNotifications.length > 0 && (
                <>
                  {unreadNotifications.length > 0 && <h3 className={styles.sectionLabel}>Earlier</h3>}
                  <div className={styles.notificationList}>
                    {readNotifications.map((notification) => {
                      const relatedUser = notification.relatedUser || {
                        _id: 'unknown',
                        username: 'user',
                        avatar: '',
                      };

                      return (
                        <div
                          key={notification._id}
                          className={styles.notificationItem}
                          role="button"
                          tabIndex={0}
                        >
                          <Link to={`/users/${relatedUser.username}`} className={styles.avatarLink}>
                            <Avatar src={relatedUser.avatar} username={relatedUser.username} size={40} />
                          </Link>
                          <div className={styles.notificationContent}>
                            <p className={styles.notificationText}>
                              <Link
                                to={`/users/${relatedUser.username}`}
                                className={styles.username}
                                onClick={(event) => event.stopPropagation()}
                              >
                                {relatedUser.username}
                              </Link>{' '}
                              {getNotificationText(notification).replace(`${relatedUser.username} `, '')}
                            </p>
                            <small className={styles.timestamp}>
                              {new Date(notification.createdAt).toLocaleDateString()}
                            </small>
                          </div>
                          {notification.relatedPost && (
                            <Link to={`/posts/${notification.relatedPost._id}`} className={styles.thumbnailLink}>
                              <img
                                src={notification.relatedPost.image}
                                alt="Post thumbnail"
                                className={styles.thumbnail}
                              />
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </aside>

    {/* Screen reader announcement for panel state */}
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={styles.srOnly}
    >
      {isOpen ? 'Notifications panel opened' : ''}
    </div>
  </>
  );
});

NotificationsPanel.displayName = 'NotificationsPanel';

