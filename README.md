# Messaging System with Voice Notes

A full-featured real-time messaging application with voice note support.

## Features

- **Text Messaging**: Send and receive text messages instantly
- **Voice Notes**: Record, send, and play voice messages
- **Real-time Communication**: WebSocket-based real-time messaging
- **User Authentication**: Secure login with JWT tokens
- **Message History**: Persistent message storage
- **User Status**: Online/offline status tracking
- **Read Receipts**: Know when messages are read

## Tech Stack

### Backend
- Node.js with Express
- MongoDB for data storage
- Socket.io for real-time communication
- JWT for authentication

### Frontend
- React with TypeScript
- Socket.io Client
- Axios for HTTP requests
- Web Audio API for voice recording

## Project Structure

```
messaging-system/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Message.js
│   │   │   └── Conversation.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── messageController.js
│   │   │   └── voiceNoteController.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── messages.js
│   │   │   └── voiceNotes.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   └── socket/
│   │       └── socketEvents.js
│   ├── .env.example
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.tsx
│   │   │   └── VoiceRecorder.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── socket.ts
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useVoiceRecorder.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.tsx
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   ├── .env.example
│   ├── package.json
│   ├── Dockerfile
│   └── tsconfig.json
├── docker-compose.yml
└── .gitignore
```

## Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB
- npm or yarn

### Local Development

1. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your configuration
npm run dev
```

2. **Frontend Setup** (in another terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

The application will be available at `http://localhost:3000`

### Docker Setup

```bash
docker-compose up -d
```

Access the application at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Messages
- `POST /api/messages` - Send a text message
- `GET /api/messages/:receiverId` - Get message history
- `GET /api/messages/conversations` - Get all conversations
- `PUT /api/messages/:messageId/read` - Mark message as read
- `DELETE /api/messages/:messageId` - Delete a message

### Voice Notes
- `POST /api/voice-notes` - Upload voice note
- `GET /api/voice-notes/:filename` - Download voice note
- `DELETE /api/voice-notes/:messageId` - Delete voice note

## WebSocket Events

### Client → Server
- `user:join` - User comes online
- `message:send` - Send a text message
- `voice-note:send` - Send a voice note
- `message:read` - Mark message as read
- `user:typing` - User is typing
- `user:stop-typing` - User stopped typing

### Server → Client
- `message:receive` - Receive a message
- `message:sent` - Message delivered confirmation
- `user:status-changed` - User online/offline status
- `user:typing` - Someone is typing
- `user:stop-typing` - Someone stopped typing
- `message:read-receipt` - Message read confirmation

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/messaging-system
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
VOICE_NOTES_DIR=./uploads/voice-notes
MAX_VOICE_NOTE_SIZE=5242880
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## Usage

1. **Register** a new account
2. **Login** with your credentials
3. **Select a contact** to start messaging
4. **Send messages** via text or voice notes
5. **Voice Recording**: Click the microphone icon and record your message
6. **Playback**: Click the play button on voice notes to listen

## Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- CORS protection
- Input validation
- Protected API routes
- File upload security with multer

## Future Enhancements

- [ ] Group conversations
- [ ] Message search functionality
- [ ] User profiles with avatars
- [ ] Message reactions/emojis
- [ ] End-to-end encryption
- [ ] Message forwarding
- [ ] Video calls
- [ ] Image sharing
- [ ] Message pinning
- [ ] User blocking

## License

ISC
