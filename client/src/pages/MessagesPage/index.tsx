import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AppLayout } from '../../components/layout/AppLayout';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { StatusView } from '../../components/ui/StatusView';
import type { Message, User } from '../../features/api/types';
import { receiveMessage } from '../../features/messages/messagesSlice';
import { fetchConversation, fetchConversations, sendMessage } from '../../features/messages/thunkMessages';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './MessagesPage.module.css';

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
  const { conversations, currentConversation, isLoading, isSending, error } = useAppSelector((state) => state.messages);
  const currentUser = useAppSelector((state) => state.auth.user);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void dispatch(fetchConversations());
  }, [dispatch]);

  useEffect(() => {
    if (!selectedConversation && conversations.length > 0) {
      setSelectedConversation(conversations[0].user._id);
    }
  }, [conversations, selectedConversation]);

  useEffect(() => {
    if (!selectedConversation) {
      return;
    }

    void dispatch(fetchConversation(selectedConversation));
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
      void dispatch(fetchConversations());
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

  const selectedConv = conversations.find((conv) => conv.user._id === selectedConversation);
  const chatUser = selectedConv?.user as Pick<User, '_id' | 'username' | 'avatar'> | undefined;
  const firstMessageDate = currentConversation[0]?.createdAt;

  const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = messageText.trim();

    if (!text || !selectedConversation) {
      return;
    }

    await dispatch(sendMessage({ receiverId: selectedConversation, text }));
    setMessageText('');
    void dispatch(fetchConversations());
  };

  return (
    <AppLayout>
      <section className={styles.page}>
        <div className={styles.container}>
          <aside className={styles.sidebar}>
            <h2>{currentUser?.username ?? 'Messages'}</h2>
            {isLoading ? <StatusView title="Loading..." /> : null}
            {error ? <StatusView title="Error" description={error} /> : null}
            {!isLoading && !error && conversations.length === 0 ? (
              <StatusView title="No messages" description="Start a conversation" />
            ) : null}
            <div className={styles.conversationList}>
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
                  <input
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder="Write message"
                    maxLength={1000}
                  />
                  <Button type="submit" variant="primary" disabled={!messageText.trim() || isSending}>
                    <Send size={18} />
                  </Button>
                </form>
              </>
            ) : (
              <StatusView title="Select a conversation" description="Choose a conversation from the list" />
            )}
          </main>
        </div>
      </section>
    </AppLayout>
  );
};
