import React, { useState, useEffect, useRef } from 'react';
import { useUserStore } from '../store';
import { fetchMessages, sendMessage, markMessagesAsRead } from '../services/api';
import { socket } from '../services/socket';
import Toast from './Toast';

const ChatBox = ({ jobId, receiverId, onClose }) => {
  const { user } = useUserStore();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadMessages();
    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [jobId]);

  const loadMessages = async () => {
    try {
      setIsLoading(true);
      const response = await fetchMessages(jobId);
      setMessages(response.data);
      markUnreadMessages(response.data);
      scrollToBottom();
    } catch (error) {
      console.error('Error loading messages:', error);
      Toast.error('Không thể tải tin nhắn');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewMessage = (data) => {
    if (data.jobId === jobId) {
      setMessages(prev => [...prev, data.message]);
      scrollToBottom();
      markUnreadMessages([data.message]);
    }
  };

  const markUnreadMessages = async (msgs) => {
    const unreadIds = msgs
      .filter(msg => !msg.isRead && msg.receiver === user.id)
      .map(msg => msg._id);

    if (unreadIds.length > 0) {
      try {
        await markMessagesAsRead(unreadIds);
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const response = await sendMessage({
        receiverId,
        jobId,
        content: newMessage
      });

      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      console.error('Error sending message:', error);
      Toast.error('Không thể gửi tin nhắn');
    }
  };

  return (
    <div className="fixed bottom-0 right-4 w-80 bg-white shadow-lg rounded-t-lg">
      <div className="flex justify-between items-center p-3 border-b">
        <h3 className="font-semibold">Tin nhắn</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="h-96 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message._id}
              className={`mb-4 ${message.sender === user.id ? 'text-right' : ''}`}
            >
              <div
                className={`inline-block p-3 rounded-lg ${
                  message.sender === user.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {message.content}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {new Date(message.createdAt).toLocaleTimeString()}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Nhập tin nhắn..."
            className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
          >
            Gửi
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBox; 