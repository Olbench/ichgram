import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { StatusView } from '../../components/ui/StatusView';
import { fetchConversations, sendMessage } from '../../features/messages/thunkMessages';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './MessagesPage.module.css';

export const MessagesPage = () => {
  const dispatch = useAppDispatch();
  const { conversations, isLoading, error } = useAppSelector((state) => state.messages);
  const currentUser = useAppSelector((state) => state.auth.user);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    void dispatch(fetchConversations());
  }, [dispatch]);

  const selectedConv = (conversations || []).find((conv) => conv.otherUser._id === selectedConversation);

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
            <h2>Messages</h2>
            {isLoading ? <StatusView title="Loading..." /> : null}
            {error ? <StatusView title="Error" description={error} /> : null}
            {!isLoading && !error && (conversations || []).length === 0 ? (
              <StatusView title="No messages" description="Start a conversation" />
            ) : null}
            <div className={styles.conversationList}>
              {(conversations || []).map((conv) => (
                <button
                  key={conv.otherUser._id}
                  className={`${styles.conversationItem} ${selectedConversation === conv.otherUser._id ? styles.active : ''}`}
                  onClick={() => setSelectedConversation(conv.otherUser._id)}
                >
                  <Avatar src={conv.otherUser.avatar} username={conv.otherUser.username} size="sm" />
                  <div className={styles.conversationInfo}>
                    <strong>{conv.otherUser.username}</strong>
                    <p>{conv.lastMessage.text}</p>
                  </div>
                  {conv.unreadCount > 0 ? <span className={styles.badge}>{conv.unreadCount}</span> : null}
                </button>
              ))}
            </div>
          </aside>
          <main className={styles.chatArea}>
            {selectedConv ? (
              <>
                <header className={styles.chatHeader}>
                  <Link to={`/users/${selectedConv.otherUser.username}`} className={styles.chatUser}>
                    <Avatar src={selectedConv.otherUser.avatar} username={selectedConv.otherUser.username} size="sm" />
                    <strong>{selectedConv.otherUser.username}</strong>
                  </Link>
                </header>
                <div className={styles.messages}>
                  {selectedConv.messages.map((msg) => {
                    const isMine = msg.sender === currentUser?._id;
                    return (
                      <div key={msg._id} className={`${styles.message} ${isMine ? styles.mine : styles.theirs}`}>
                        <p>{msg.text}</p>
                      </div>
                    );
                  })}
                </div>
                <form className={styles.messageForm} onSubmit={handleSendMessage}>
                  <input
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder="Type a message..."
                    maxLength={1000}
                  />
                  <Button type="submit" variant="primary" disabled={!messageText.trim()}>
                    Send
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
