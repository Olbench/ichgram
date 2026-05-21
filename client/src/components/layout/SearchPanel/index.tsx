import { useEffect, useRef, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../../../hooks/useSearch';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { Avatar } from '../../ui/Avatar';
import { Input } from '../../ui/Input';
import { StatusView } from '../../ui/StatusView';
import { formatRelativeTime } from '../../../utils/formatRelativeTime';
import styles from './SearchPanel.module.css';
import type { User } from '../../../features/api/types';

type SearchPanelProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const SearchPanel = memo(({ isOpen, onClose }: SearchPanelProps) => {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLElement>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const {
    query,
    setQuery,
    recentSearches,
    results,
    isLoading,
    error,
    hasQuery,
    saveRecentUser,
    removeRecentUser,
  } = useSearch();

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

  const handleUserClick = (user: User) => {
    saveRecentUser(user);
    onClose();
    navigate(`/users/${user.username}`);
  };

  const handleRemoveRecent = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeRecentUser(userId);
  };

  return (
    <>
      <aside
        id="search-panel"
        ref={panelRef}
        className={`${styles.panel} ${isOpen ? styles.open : ''}`}
        role="complementary"
        aria-label="Search panel"
        aria-hidden={!isOpen}
        tabIndex={-1}
      >
        {/* Conditional rendering: only render content when panel is open */}
        {isOpen && (
          <div className={styles.content}>
            {/* <h2 className={styles.heading}>Search</h2> */}

            <div className={styles.searchInputWrapper}>
              <Input
                label="Search"
                type="text"
                placeholder="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            {!hasQuery && (
              <>
                <h3 className={styles.sectionLabel}>Recent</h3>
                {recentSearches.length === 0 ? (
                  <p className={styles.emptyMessage}>No recent searches</p>
                ) : (
                  <div className={styles.userList}>
                    {recentSearches.map((item) => (
                      <div
                        key={item.user._id}
                        className={styles.userItem}
                        onClick={() => handleUserClick(item.user)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleUserClick(item.user);
                          }
                        }}
                      >
                        <Avatar src={item.user.avatar} alt={item.user.username} size={40} />
                        <div className={styles.userInfo}>
                          <div className={styles.username}>{item.user.username}</div>
                          <div className={styles.actionText}>
                            {item.user.fullName || 'Searched'} • {formatRelativeTime(item.searchedAt)}
                          </div>
                        </div>
                        <button
                          className={styles.removeButton}
                          onClick={(e) => handleRemoveRecent(item.user._id, e)}
                          aria-label={`Remove ${item.user.username} from recent searches`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {hasQuery && (
              <>
                {isLoading && <StatusView title="Searching..." />}
                {error && <StatusView title="Error" description={error} />}
                {!isLoading && !error && results && results.length === 0 && (
                  <StatusView title="No results found" description="Try searching for something else" />
                )}
                {!isLoading && !error && results && results.length > 0 && (
                  <div className={styles.userList}>
                    {results.map((user) => (
                      <div
                        key={user._id}
                        className={styles.userItem}
                        onClick={() => handleUserClick(user)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleUserClick(user);
                          }
                        }}
                      >
                        <Avatar src={user.avatar} alt={user.username} size={40} />
                        <div className={styles.userInfo}>
                          <div className={styles.username}>{user.username}</div>
                          {user.fullName && <div className={styles.fullName}>{user.fullName}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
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
        {isOpen ? 'Search panel opened' : ''}
      </div>
    </>
  );
});

SearchPanel.displayName = 'SearchPanel';
