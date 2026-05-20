import { useEffect } from 'react';
import { fetchNotifications, markAllAsRead, markAsRead } from '../features/notifications/thunkNotifications';
import { useAppDispatch, useAppSelector } from '../features/store';
import type { Notification } from '../features/api/types';

/**
 * Hook for managing notifications data and interactions
 * Provides notifications list, loading state, and mark as read functionality
 * Integrates with Redux store for notifications state management
 */
export const useNotifications = () => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector((state) => state.notifications);

  // Fetch notifications on mount
  useEffect(() => {
    void dispatch(fetchNotifications());
  }, [dispatch]);

  // Calculate unread count from items
  const unreadCount = (items || []).filter((n) => !n.read).length;

  // Mark a single notification as read
  const handleMarkAsRead = (notificationId: string) => {
    void dispatch(markAsRead(notificationId));
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = () => {
    void dispatch(markAllAsRead());
  };

  // Helper function to get notification text based on type
  const getNotificationText = (notification: Notification): string => {
    const username = notification.relatedUser?.username || 'Someone';
    
    switch (notification.type) {
      case 'like':
        return `${username} liked your post`;
      case 'comment':
        return `${username} commented on your post`;
      case 'follow':
        return `${username} started following you`;
      default:
        return `${username} interacted with you`;
    }
  };

  return {
    items: items || [],
    isLoading,
    error,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
    getNotificationText,
  };
};
