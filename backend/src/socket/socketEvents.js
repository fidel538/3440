const Message = require('../models/Message');
const User = require('../models/User');

const userSockets = new Map();

const setupSocketEvents = (io) => {
  io.on('connection', (socket) => {
    console.log('New connection:', socket.id);

    socket.on('user:join', async (userId) => {
      userSockets.set(userId, socket.id);
      socket.userId = userId;

      await User.findByIdAndUpdate(userId, {
        status: 'online',
        lastSeen: new Date(),
      });

      io.emit('user:status-changed', {
        userId,
        status: 'online',
      });

      console.log(`User ${userId} connected`);
    });

    socket.on('message:send', async (data) => {
      const { receiverId, content } = data;

      try {
        const message = new Message({
          sender: socket.userId,
          receiver: receiverId,
          content,
          messageType: 'text',
        });

        await message.save();
        await message.populate('sender receiver', '-password');

        const receiverSocket = userSockets.get(receiverId);
        if (receiverSocket) {
          io.to(receiverSocket).emit('message:receive', {
            message,
            from: socket.userId,
          });
        }

        socket.emit('message:sent', {
          message,
          status: 'delivered',
        });
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to send message',
          error: error.message,
        });
      }
    });

    socket.on('voice-note:send', async (data) => {
      const { receiverId, voiceNoteUrl, duration } = data;

      try {
        const message = new Message({
          sender: socket.userId,
          receiver: receiverId,
          messageType: 'voice-note',
          voiceNoteUrl,
          voiceNoteDuration: duration,
        });

        await message.save();
        await message.populate('sender receiver', '-password');

        const receiverSocket = userSockets.get(receiverId);
        if (receiverSocket) {
          io.to(receiverSocket).emit('message:receive', {
            message,
            from: socket.userId,
          });
        }

        socket.emit('message:sent', {
          message,
          status: 'delivered',
        });
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to send voice note',
          error: error.message,
        });
      }
    });

    socket.on('message:read', async (messageId) => {
      try {
        const message = await Message.findByIdAndUpdate(
          messageId,
          {
            isRead: true,
            readAt: new Date(),
          },
          { new: true }
        );

        const senderSocket = userSockets.get(message.sender.toString());
        if (senderSocket) {
          io.to(senderSocket).emit('message:read-receipt', {
            messageId,
            readAt: message.readAt,
          });
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    socket.on('user:typing', (data) => {
      const { receiverId } = data;
      const receiverSocket = userSockets.get(receiverId);

      if (receiverSocket) {
        io.to(receiverSocket).emit('user:typing', {
          userId: socket.userId,
        });
      }
    });

    socket.on('user:stop-typing', (data) => {
      const { receiverId } = data;
      const receiverSocket = userSockets.get(receiverId);

      if (receiverSocket) {
        io.to(receiverSocket).emit('user:stop-typing', {
          userId: socket.userId,
        });
      }
    });

    socket.on('disconnect', async () => {
      if (socket.userId) {
        userSockets.delete(socket.userId);

        await User.findByIdAndUpdate(socket.userId, {
          status: 'offline',
          lastSeen: new Date(),
        });

        io.emit('user:status-changed', {
          userId: socket.userId,
          status: 'offline',
        });

        console.log(`User ${socket.userId} disconnected`);
      }
    });
  });
};

module.exports = { setupSocketEvents, userSockets };
