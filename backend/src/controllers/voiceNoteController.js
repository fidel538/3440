const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// Send voice note
exports.sendVoiceNote = async (req, res) => {
  try {
    const { receiverId, duration } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !req.file) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Receiver not found' });
    }

    // Check if sender is blocked by receiver
    if (receiver.blockedUsers.includes(senderId)) {
      return res.status(403).json({ success: false, message: 'You are blocked by this user' });
    }

    // Create voice note URL
    const voiceNoteUrl = `/uploads/voice-notes/${req.file.filename}`;

    // Create message with voice note
    const message = await Message.create({
      sender: senderId,
      receiver: receiverId,
      messageType: 'voice-note',
      voiceNoteUrl,
      voiceNoteDuration: parseInt(duration) || 0,
    });

    // Update or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
        lastMessage: message._id,
      });
    } else {
      conversation.lastMessage = message._id;
      conversation.lastMessageAt = new Date();
      await conversation.save();
    }

    const populatedMessage = await message.populate('sender receiver');

    res.status(201).json({
      success: true,
      message: populatedMessage,
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get voice note
exports.getVoiceNote = async (req, res) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(process.env.VOICE_NOTES_DIR || './uploads/voice-notes', filename);

    // Security: Ensure file is within the voice notes directory
    if (!filepath.startsWith(path.resolve(process.env.VOICE_NOTES_DIR || './uploads/voice-notes'))) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    res.download(filepath);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete voice note
exports.deleteVoiceNote = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    // Check if user is sender or receiver
    if (message.sender.toString() !== userId && message.receiver.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (message.messageType === 'voice-note' && message.voiceNoteUrl) {
      const filepath = path.join(process.env.VOICE_NOTES_DIR || './uploads/voice-notes', 
        path.basename(message.voiceNoteUrl));
      
      // Delete file
      fs.unlink(filepath, (err) => {
        if (err) console.error('Error deleting voice note file:', err);
      });
    }

    // Mark as deleted
    message.deletedBy.push(userId);
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Voice note deleted',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
