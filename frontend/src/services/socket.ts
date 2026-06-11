import io, { Socket } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export const initializeSocket = (userId: string): Socket => {
  if (socket) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: localStorage.getItem('token'),
    },
  });

  socket.emit('user:join', userId);

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const sendMessage = (receiverId: string, content: string): void => {
  if (socket) {
    socket.emit('message:send', { receiverId, content });
  }
};

export const sendVoiceNote = (
  receiverId: string,
  voiceNoteUrl: string,
  duration: number
): void => {
  if (socket) {
    socket.emit('voice-note:send', { receiverId, voiceNoteUrl, duration });
  }
};

export const markMessageAsRead = (messageId: string): void => {
  if (socket) {
    socket.emit('message:read', messageId);
  }
};

export const emitTyping = (receiverId: string): void => {
  if (socket) {
    socket.emit('user:typing', { receiverId });
  }
};

export const emitStopTyping = (receiverId: string): void => {
  if (socket) {
    socket.emit('user:stop-typing', { receiverId });
  }
};

export const onMessageReceive = (callback: (data: any) => void): void => {
  if (socket) {
    socket.on('message:receive', callback);
  }
};

export const onMessageSent = (callback: (data: any) => void): void => {
  if (socket) {
    socket.on('message:sent', callback);
  }
};

export const onUserStatusChanged = (callback: (data: any) => void): void => {
  if (socket) {
    socket.on('user:status-changed', callback);
  }
};

export const onUserTyping = (callback: (data: any) => void): void => {
  if (socket) {
    socket.on('user:typing', callback);
  }
};

export const onUserStopTyping = (callback: (data: any) => void): void => {
  if (socket) {
    socket.on('user:stop-typing', callback);
  }
};

export const onMessageReadReceipt = (callback: (data: any) => void): void => {
  if (socket) {
    socket.on('message:read-receipt', callback);
  }
};
