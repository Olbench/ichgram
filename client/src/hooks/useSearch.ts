import { useEffect, useState } from 'react';
import { clearSearch } from '../features/search/searchSlice';
import { searchUsers } from '../features/search/thunkSearch';
import { useAppDispatch, useAppSelector } from '../features/store';
import type { User } from '../features/api/types';

export type RecentSearchItem = {
  user: User;
  searchedAt: string;
};

const recentSearchKey = 'ichgram:recent-search-users';
const recentSearchLimit = 8;

const readRecentUsers = (): RecentSearchItem[] => {
  try {
    const storedValue = localStorage.getItem(recentSearchKey);
    if (!storedValue) return [];
    
    const parsed = JSON.parse(storedValue);
    
    // Handle legacy format (array of User objects)
    if (Array.isArray(parsed) && parsed.length > 0) {
      if ('user' in parsed[0] && 'searchedAt' in parsed[0]) {
        return parsed as RecentSearchItem[];
      } else {
        // Migrate legacy format to new format
        return (parsed as User[]).map(user => ({
          user,
          searchedAt: new Date().toISOString(),
        }));
      }
    }
    
    return [];
  } catch {
    return [];
  }
};

const writeRecentUsers = (items: RecentSearchItem[]) => {
  localStorage.setItem(recentSearchKey, JSON.stringify(items));
};

export const useSearch = () => {
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>(() => readRecentUsers());
  const { results, isLoading, error } = useAppSelector((state) => state.search);
  
  const hasQuery = Boolean(query.trim());
  const displayedUsers = hasQuery ? (results || []) : recentSearches.map(item => item.user);

  const clearQuery = () => {
    setQuery('');
    dispatch(clearSearch());
  };

  const saveRecentUser = (user: User) => {
    setRecentSearches((currentItems) => {
      const newItem: RecentSearchItem = {
        user,
        searchedAt: new Date().toISOString(),
      };
      const nextItems = [
        newItem,
        ...currentItems.filter((item) => item.user._id !== user._id)
      ].slice(0, recentSearchLimit);
      writeRecentUsers(nextItems);
      return nextItems;
    });
  };

  const removeRecentUser = (userId: string) => {
    setRecentSearches((currentItems) => {
      const nextItems = currentItems.filter((item) => item.user._id !== userId);
      writeRecentUsers(nextItems);
      return nextItems;
    });
  };

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      dispatch(clearSearch());
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void dispatch(searchUsers(trimmedQuery));
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [dispatch, query]);

  return {
    query,
    setQuery,
    recentSearches,
    results,
    isLoading,
    error,
    hasQuery,
    displayedUsers,
    clearQuery,
    saveRecentUser,
    removeRecentUser,
  };
};
