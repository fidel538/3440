const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  sendVoiceNote,
  getVoiceNote,
  deleteVoiceNote,
} = require('../controllers/voiceNoteController');
const { protect } = require('../middleware/auth');

// Ensure upload directory exists
const uploadDir = process.env.VOICE_NOTES_DIR || './uploads/voice-notes';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for audio files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'voice-' + uniqueSuffix + '.webm');
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error('Only audio files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_VOICE_NOTE_SIZE) || 5242880,
  },
});

router.use(protect);

router.post('/', upload.single('voiceNote'), sendVoiceNote);
router.get('/:filename', getVoiceNote);
router.delete('/:messageId', deleteVoiceNote);

module.exports = router;
