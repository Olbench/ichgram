import { LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../../../features/auth/authSlice';
import { fetchConversations } from '../../../features/messages/thunkMessages';
import { fetchNotifications } from '../../../features/notifications/thunkNotifications';
import { useAppDispatch, useAppSelector } from '../../../features/store';
import { Button } from '../../ui/Button';
import { SearchPanel } from '../SearchPanel';
import { NotificationsPanel } from '../NotificationsPanel';
import { CreateModal } from '../CreateModal';
import { Overlay } from '../Overlay';
import styles from './AppLayout.module.css';

type AppLayoutProps = {
  children: React.ReactNode;
};

export const AppLayout = ({ children }: AppLayoutProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const unreadNotifications = useAppSelector((state) =>
    (state.notifications.items || []).filter((n) => !n.read).length,
  );
  const unreadMessages = useAppSelector((state) =>
    (state.messages.conversations || []).reduce((sum, conv) => sum + conv.unreadCount, 0),
  );

  // Panel state management (Task 6.1)
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [notificationsPanelOpen, setNotificationsPanelOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    void dispatch(fetchNotifications());
    void dispatch(fetchConversations());
  }, [dispatch]);

  // Task 6.1 & 6.2: Handle panel state changes with navigation interception
  const handleSearchClick = (e: React.MouseEvent) => {
    try {
      // Only intercept navigation on desktop (>= 900px)
      const isDesktop = window.innerWidth >= 900;
      if (isDesktop) {
        e.preventDefault();
        setNotificationsPanelOpen(false); // Close other panel
        setSearchPanelOpen(true);
      }
      // On mobile, allow default navigation to /search
    } catch (error) {
      console.error('Failed to open search panel:', error);
      // Allow default navigation to /search on error
    }
  };

  const handleNotificationsClick = (e: React.MouseEvent) => {
    try {
      // Only intercept navigation on desktop (>= 900px)
      const isDesktop = window.innerWidth >= 900;
      if (isDesktop) {
        e.preventDefault();
        setSearchPanelOpen(false); // Close other panel
        setNotificationsPanelOpen(true);
      }
      // On mobile, allow default navigation to /notifications
    } catch (error) {
      console.error('Failed to open notifications panel:', error);
      // Allow default navigation to /notifications on error
    }
  };

  const handleClosePanel = () => {
    setSearchPanelOpen(false);
    setNotificationsPanelOpen(false);
  };

  const handleCreateClick = (e: React.MouseEvent) => {
    const isDesktop = window.innerWidth >= 900;
    if (isDesktop) {
      e.preventDefault();
      setCreateModalOpen(true);
    }
  };

  const handleCloseCreateModal = () => {
    setCreateModalOpen(false);
  };

  // Task 6.3: Viewport resize handling
  useEffect(() => {
    const handleResize = () => {
      const isDesktop = window.innerWidth >= 900;

      // Close panels when switching to mobile
      if (!isDesktop && (searchPanelOpen || notificationsPanelOpen)) {
        setSearchPanelOpen(false);
        setNotificationsPanelOpen(false);
      }
    };

    // Debounce resize events
    let timeoutId: number;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(handleResize, 150);
    };

    window.addEventListener('resize', debouncedResize);
    return () => {
      window.removeEventListener('resize', debouncedResize);
      clearTimeout(timeoutId);
    };
  }, [searchPanelOpen, notificationsPanelOpen]);

  // Task 6.4: Escape key handler
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (createModalOpen) {
          handleCloseCreateModal();
        } else if (searchPanelOpen || notificationsPanelOpen) {
          handleClosePanel();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [searchPanelOpen, notificationsPanelOpen, createModalOpen]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <div className={styles.shell}>
      {/* Task 10.3: Screen reader live region for panel state announcements */}
      <div role="status" aria-live="polite" className={styles.srOnly}>
        {searchPanelOpen ? 'Search panel opened' : ''}
        {notificationsPanelOpen ? 'Notifications panel opened' : ''}
        {!searchPanelOpen && !notificationsPanelOpen ? 'Panel closed' : ''}
      </div>

      {/* Task 6.5: Render panel components */}
      <SearchPanel isOpen={searchPanelOpen} onClose={handleClosePanel} />
      <NotificationsPanel isOpen={notificationsPanelOpen} onClose={handleClosePanel} />
      <CreateModal isOpen={createModalOpen} onClose={handleCloseCreateModal} />
      <Overlay isVisible={searchPanelOpen || notificationsPanelOpen || createModalOpen} onClick={() => {
        if (createModalOpen) {
          handleCloseCreateModal();
        } else {
          handleClosePanel();
        }
      }} />

      <aside className={`${styles.sidebar} ${searchPanelOpen || notificationsPanelOpen ? styles.collapsed : ''}`}>
        <NavLink to="/" className={styles.brand}>
          <img src="/auth/logo.svg" alt="ICHGRAM" />
        </NavLink>
        <nav className={styles.nav}>
          <NavLink to="/" className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}>
            <img className={styles.icon} src="/sidebar/home.svg" alt="" />
            <span>Home</span>
          </NavLink>
          {/* Task 6.2: Navigation interception for Search */}
          <NavLink
            to="/search"
            className={({ isActive }) => (isActive || searchPanelOpen ? styles.activeLink : styles.link)}
            onClick={handleSearchClick}
            aria-expanded={searchPanelOpen}
            aria-controls="search-panel"
          >
            <img className={styles.icon} src="/sidebar/search.svg" alt="" />
            <span>Search</span>
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `${isActive ? styles.activeLink : styles.link} ${styles.desktopOnly}`}>
            <img className={styles.icon} src="/sidebar/explore.svg" alt="" />
            <span>Explore</span>
          </NavLink>
          <NavLink to="/messages" className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}>
            <div className={styles.iconWrapper}>
              <img className={styles.icon} src="/sidebar/messages.svg" alt="" />
              {unreadMessages > 0 ? <span className={styles.badge}>{unreadMessages}</span> : null}
            </div>
            <span>Messages</span>
          </NavLink>
          {/* Task 6.2: Navigation interception for Notifications */}
          <NavLink
            to="/notifications"
            className={({ isActive }) => (isActive || notificationsPanelOpen ? styles.activeLink : styles.link)}
            onClick={handleNotificationsClick}
            aria-expanded={notificationsPanelOpen}
            aria-controls="notifications-panel"
          >
            <div className={styles.iconWrapper}>
              <img className={styles.icon} src="/sidebar/notification.svg" alt="" />
              {unreadNotifications > 0 ? <span className={styles.badge}>{unreadNotifications}</span> : null}
            </div>
            <span>Notification</span>
          </NavLink>
          <NavLink to="/create" className={({ isActive }) => (isActive ? styles.activeLink : styles.link)} onClick={handleCreateClick}>
            <img className={styles.icon} src="/sidebar/create.svg" alt="" />
            <span>Create</span>
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `${isActive ? styles.activeLink : styles.link} ${styles.profileLink}`}
          >
            <span className={styles.profileAvatar}>
              {user?.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                <span>{user?.username?.slice(0, 1).toUpperCase() ?? 'I'}</span>
              )}
            </span>
            <span>Profile</span>
          </NavLink>
        </nav>
        <Button className={styles.logoutButton} type="button" variant="ghost" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </Button>
      </aside>
      <div className={styles.content}>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <nav className={styles.footerNav} aria-label="Footer navigation">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/search">Search</NavLink>
            <NavLink to="/explore">Explore</NavLink>
            <NavLink to="/messages">Messages</NavLink>
            <NavLink to="/notifications">Notifications</NavLink>
            <NavLink to="/create">Create</NavLink>
          </nav>
          <p>© 2024 ICHgram</p>
        </footer>
      </div>
    </div>
  );
};
