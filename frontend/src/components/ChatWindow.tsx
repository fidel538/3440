import React, { useState, useEffect, useRef } from 'react';
import { messageService, voiceNoteService } from '../services/api';
import {
  sendMessage,
  sendVoiceNote,
  onMessageReceive,
  onUserTyping,
  onUserStopTyping,
} from '../services/socket';
import { VoiceRecorder } from './VoiceRecorder';
import { FaPlay, FaDownload, FaTrash } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  _id: string;
  sender: any;
  receiver: any;
  content?: string;
  messageType: 'text' | 'voice-note';
  voiceNoteUrl?: string;
  voiceNoteDuration?: number;
  isRead: boolean;
  createdAt: string;
}

interface ChatWindowProps {
  recipientId: string;
  currentUserId: string;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  recipientId,
  currentUserId,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchMessages();
  }, [recipientId]);

  useEffect(() => {
    onMessageReceive((data) => {
      if (
        data.from === recipientId ||
        (data.message.sender._id === recipientId)
      ) {
        setMessages((prev) => [...prev, data.message]);
        scrollToBottom();
      }
    });

    onUserTyping((data) => {
      if (data.userId === recipientId) {
        setIsTyping(true);
      }
    });

    onUserStopTyping((data) => {
      if (data.userId === recipientId) {
        setIsTyping(false);
      }
    });
  }, [recipientId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      const response = await messageService.getMessages(recipientId);
      setMessages(response.data.messages);
      scrollToBottom();
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const content = messageInput;
    setMessageInput('');

    try {
      sendMessage(recipientId, content);
      
      const newMessage: Message = {
        _id: Date.now().toString(),
        sender: { _id: currentUserId },
        receiver: { _id: recipientId },
        content,
        messageType: 'text',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, newMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessageInput(content);
    }
  };

  const handleSendVoiceNote = async (blob: Blob, duration: number) => {
    try {
      const formData = new FormData();
      formData.append('voiceNote', blob);
      formData.append('receiverId', recipientId);
      formData.append('duration', duration.toString());

      const response = await voiceNoteService.sendVoiceNote(recipientId, formData);
      sendVoiceNote(recipientId, response.data.message.voiceNoteUrl, duration);
      setMessages((prev) => [...prev, response.data.message]);
    } catch (error) {
      console.error('Failed to send voice note:', error);
    }
  };

  const handlePlayVoiceNote = (message: Message) => {
    if (!message.voiceNoteUrl) return;

    if (currentlyPlayingId === message._id && audioRef.current) {
      audioRef.current.pause();
      setCurrentlyPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = message.voiceNoteUrl;
        audioRef.current.play();
        setCurrentlyPlayingId(message._id);
      }
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await messageService.deleteMessage(messageId);
      setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="chat-window">
      <audio
        ref={audioRef}
        onEnded={() => setCurrentlyPlayingId(null)}
      />
      
      <div className="messages-container">
        {isLoading ? (
          <div className="loading">Loading messages...</div>
        ) : (
          messages.map((message) => (
            <div
              key={message._id}
              className={`message ${
                message.sender._id === currentUserId ? 'sent' : 'received'
              }`}
            >
              <div className="message-header">
                <span className="sender">
                  {message.sender._id === currentUserId ? 'You' : 'Them'}
                </span>
                <span className="timestamp">
                  {formatDistanceToNow(new Date(message.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>

              {message.messageType === 'text' ? (
                <p className="message-content">{message.content}</p>
              ) : (
                <div className="voice-note">
                  <button onClick={() => handlePlayVoiceNote(message)}>
                    <FaPlay /> {formatTime(message.voiceNoteDuration || 0)}
                  </button>
                  {currentlyPlayingId === message._id && (
                    <span className="playing">Playing...</span>
                  )}
                </div>
              )}

              <button
                className="delete-btn"
                onClick={() => handleDeleteMessage(message._id)}
                title="Delete message"
              >
                <FaTrash />
              </button>
            </div>
          ))
        )}
        {isTyping && <div className="typing-indicator">Typing...</div>}
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-area">
        <form onSubmit={handleSendMessage}>
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            disabled={isLoading}
          />
          <button type="submit" disabled={!messageInput.trim() || isLoading}>
            Send
          </button>
        </form>
      </div>

      <div className="voice-recorder-area">
        <VoiceRecorder
          onSendVoiceNote={handleSendVoiceNote}
          disabled={isLoading}
        />
      </div>
    </div>
  );
};
