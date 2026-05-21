import { Send } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AppLayout } from '../../components/layout/AppLayout';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import type { Message, User } from '../../features/api/types';
import { receiveMessage } from '../../features/messages/messagesSlice';
import {
  fetchConversation,
  fetchConversations,
  markConversationAsRead,
  sendMessage,
} from '../../features/messages/thunkMessages';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './MessagesPage.module.css';

type ChatUser = Pick<User, '_id' | 'username' | 'avatar'>;
type MessagesLocationState = { selectedUser?: ChatUser } | null;

const EmojiPicker = lazy(() => import('emoji-picker-react'));

const getUserId = (user: Message['sender'] | Message['receiver']) => {
  if (typeof user === 'string') {
    return user;
  }

  return user._id;
};

const getRoomId = (currentUserId: string, otherUserId: string) =>
  `chat:${[currentUserId, otherUserId].sort().join(':')}`;

const getSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';
  return apiBaseUrl.replace(/\/api\/?$/, '');
};

const formatMessageDate = (date?: string) => {
  if (!date) {
    return '';
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

export const MessagesPage = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const initialChatUser = (location.state as MessagesLocationState)?.selectedUser;
  const { conversations, currentConversation, isLoading, isSending, error } = useAppSelector((state) => state.messages);
  const currentUser = useAppSelector((state) => state.auth.user);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const emojiControlRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void dispatch(fetchConversations());
  }, [dispatch]);

  useEffect(() => {
    if (initialChatUser?._id) {
      setSelectedConversation(initialChatUser._id);
    }
  }, [initialChatUser?._id]);

  useEffect(() => {
    if (!selectedConversation) {
      return;
    }

    void dispatch(fetchConversation(selectedConversation)).then(() => {
      void dispatch(markConversationAsRead(selectedConversation)).then(() => {
        void dispatch(fetchConversations());
      });
    });
  }, [dispatch, selectedConversation]);

  useEffect(() => {
    if (!selectedConversation || !currentUser?._id) {
      return undefined;
    }

    const socket = io(getSocketUrl());
    const roomId = getRoomId(currentUser._id, selectedConversation);

    socket.emit('joinRoom', roomId);
    socket.on('message', (message: Message) => {
      dispatch(receiveMessage(message));
      void dispatch(markConversationAsRead(selectedConversation)).then(() => {
        void dispatch(fetchConversations());
      });
    });

    return () => {
      socket.emit('leaveRoom', roomId);
      socket.off('message');
      socket.disconnect();
    };
  }, [currentUser?._id, dispatch, selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [currentConversation.length, selectedConversation]);

  useEffect(() => {
    if (!isEmojiPickerOpen) {
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!emojiControlRef.current?.contains(event.target as Node)) {
        setIsEmojiPickerOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isEmojiPickerOpen]);

  const selectedConv = conversations.find((conv) => conv.user._id === selectedConversation);
  const chatUser = selectedConv?.user ?? initialChatUser;
  const shouldShowPendingConversation = Boolean(initialChatUser && !selectedConv);
  const firstMessageDate = currentConversation[0]?.createdAt;

  const handleEmojiSelect = (emoji: string) => {
    const input = inputRef.current;
    const selectionStart = input?.selectionStart ?? messageText.length;
    const selectionEnd = input?.selectionEnd ?? selectionStart;
    const nextText = `${messageText.slice(0, selectionStart)}${emoji}${messageText.slice(selectionEnd)}`.slice(0, 1000);
    const nextCursorPosition = Math.min(selectionStart + emoji.length, nextText.length);

    setMessageText(nextText);
    setIsEmojiPickerOpen(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(nextCursorPosition, nextCursorPosition);
    });
  };

  const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = messageText.trim();

    if (!text || !selectedConversation) {
      return;
    }

    await dispatch(sendMessage({ receiverId: selectedConversation, text }));
    setMessageText('');
    setIsEmojiPickerOpen(false);
    void dispatch(fetchConversations());
  };

  return (
    <AppLayout>
      <section className={styles.page}>
        <div className={`${styles.container} ${chatUser ? styles.hasChat : styles.showChatList}`}>
          <aside className={styles.sidebar}>
            <h2>{currentUser?.username ?? 'Messages'}</h2>
            {isLoading ? <p className={styles.state}>Loading...</p> : null}
            {error ? <p className={styles.state}>{error}</p> : null}
            {!isLoading && !error && !initialChatUser && conversations.length === 0 ? (
              <div className={styles.emptyState}>
                <h3>No messages</h3>
                <p>Start a conversation</p>
              </div>
            ) : null}
            <div className={styles.conversationList}>
              {shouldShowPendingConversation && initialChatUser ? (
                <button
                  key={initialChatUser._id}
                  className={[styles.conversationItem, styles.active].join(' ')}
                  onClick={() => setSelectedConversation(initialChatUser._id)}
                >
                  <Avatar src={initialChatUser.avatar} username={initialChatUser.username} size="sm" />
                  <div className={styles.conversationInfo}>
                    <strong>{initialChatUser.username}</strong>
                    <p>Start a conversation</p>
                  </div>
                </button>
              ) : null}
              {conversations.map((conv) => (
                <button
                  key={conv.user._id}
                  className={`${styles.conversationItem} ${selectedConversation === conv.user._id ? styles.active : ''}`}
                  onClick={() => setSelectedConversation(conv.user._id)}
                >
                  <Avatar src={conv.user.avatar} username={conv.user.username} size="sm" />
                  <div className={styles.conversationInfo}>
                    <strong>{conv.user.username}</strong>
                    <p>{conv.lastMessage.text}</p>
                  </div>
                  {conv.unreadCount > 0 ? <span className={styles.badge}>{conv.unreadCount}</span> : null}
                </button>
              ))}
            </div>
          </aside>
          <main className={styles.chatArea}>
            {chatUser ? (
              <>
                <header className={styles.chatHeader}>
                  <Link to={`/users/${chatUser.username}`} className={styles.chatUser}>
                    <Avatar src={chatUser.avatar} username={chatUser.username} size="sm" />
                    <strong>{chatUser.username}</strong>
                  </Link>
                </header>
                <div className={styles.messages}>
                  <div className={styles.profilePreview}>
                    <Avatar src={chatUser.avatar} username={chatUser.username} size="lg" />
                    <strong>{chatUser.username}</strong>
                    <span>{chatUser.username} · ICHgram</span>
                    <Link to={`/users/${chatUser.username}`} className={styles.profileButton}>
                      View profile
                    </Link>
                  </div>
                  {firstMessageDate ? <time className={styles.dateLabel}>{formatMessageDate(firstMessageDate)}</time> : null}
                  {currentConversation.map((msg) => {
                    const isMine = getUserId(msg.sender) === currentUser?._id;
                    return (
                      <div key={msg._id} className={`${styles.message} ${isMine ? styles.mine : styles.theirs}`}>
                        {!isMine ? <Avatar src={chatUser.avatar} username={chatUser.username} size={28} /> : null}
                        <p>{msg.text}</p>
                        {isMine ? (
                          <Avatar src={currentUser?.avatar} username={currentUser?.username ?? 'me'} size={28} />
                        ) : null}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
                <form className={styles.messageForm} onSubmit={handleSendMessage}>
                  <div className={styles.inputShell}>
                    <div className={styles.emojiControl} ref={emojiControlRef}>
                      <button
                        className={styles.emojiButton}
                        type="button"
                        aria-label="Choose emoji"
                        aria-expanded={isEmojiPickerOpen}
                        onClick={() => setIsEmojiPickerOpen((isOpen) => !isOpen)}
                      >
                        <img src="/emoji.svg" alt="" />
                      </button>
                      {isEmojiPickerOpen ? (
                        <div className={styles.emojiPicker}>
                          <Suspense fallback={<div className={styles.emojiPickerLoading}>Loading...</div>}>
                            <EmojiPicker
                              height={360}
                              width={320}
                              lazyLoadEmojis
                              previewConfig={{ showPreview: false }}
                              onEmojiClick={(emojiData) => handleEmojiSelect(emojiData.emoji)}
                            />
                          </Suspense>
                        </div>
                      ) : null}
                    </div>
                    <input
                      ref={inputRef}
                      value={messageText}
                      onChange={(event) => setMessageText(event.target.value)}
                      placeholder="Write message"
                      maxLength={1000}
                    />
                  </div>
                  <Button type="submit" variant="primary" disabled={!messageText.trim() || isSending}>
                    <Send size={18} />
                  </Button>
                </form>
              </>
            ) : (
              <div className={styles.selectChat}>
                <h3>Select chat</h3>
                <p>Choose a conversation from the list</p>
              </div>
            )}
          </main>
        </div>
      </section>
    </AppLayout>
  );
};
