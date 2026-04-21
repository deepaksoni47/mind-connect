# MindConnect AI Chatbot API

Real-time AI chatbot backend powered by Google Gemini.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your AI_PROVIDER_KEY

# Start server
npm run dev
```

## Configuration

| Variable | Description | Example |
|----------|-------------|---------|
| `AI_PROVIDER_KEY` | Google AI API Key | `AIzaSy...` |
| `AI_PROVIDER_URL` | Gemini API URL | `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` |
| `PORT` | Server port | `4000` |
| `DATABASE_URL` | MongoDB connection | `mongodb://127.0.0.1:27017/mindconnect` |

## API Endpoints

**Base URL:** `http://localhost:4000/api/v1`

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/anonymous` | Create anonymous session |

**Response:**
```json
{
  "sessionToken": "eyJhbG...",
  "role": "anonymous",
  "expiresAt": "2024-..."
}
```

### Chat

All endpoints require: `Authorization: Bearer <sessionToken>`

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/chats` | `{ "type": "ai" }` | Create AI chat |
| `GET` | `/chats/:chatId` | - | Get chat details |
| `POST` | `/chats/:chatId/messages` | `{ "content": "..." }` | Send message |
| `GET` | `/chats/:chatId/messages` | - | Get message history |

### Send Message Response
```json
{
  "messageId": "...",
  "content": "Hello",
  "senderType": "anonymous"
}
```

## Real-time (Socket.IO)

**Namespace:** `/chat`

### Connection
```javascript
import { io } from "socket.io-client";

const socket = io("http://localhost:4000/chat", {
  auth: { token: sessionToken }
});
```

### Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `join-chat` | Emit | `chatId` | Join chat room |
| `message:send` | Emit | `{ chatId, content }` | Send message |
| `message:new` | Listen | Message object | New message received |
| `chat:ended` | Listen | `{ chatId }` | Chat ended |

### Message Object
```json
{
  "id": "msg_123",
  "chatId": "...",
  "senderType": "ai",
  "content": "Hello! How can I help?",
  "createdAt": "2024-..."
}
```

## Architecture

```
src/
├── modules/
│   ├── ai/
│   │   ├── ai.gateway.ts      # Gemini integration
│   │   ├── prompt.templates.ts # System prompts
│   │   └── response.filter.ts  # Safety filtering
│   └── chat/
│       ├── chat.service.ts    # Chat logic
│       └── chat.socket.ts     # Socket.IO
└── config/
    └── index.ts               # Environment config
```

## AI Features

- **Empathetic listener:** Warm, supportive responses
- **Safety filters:** Blocks harmful content
- **Risk assessment:** Monitors conversation risk levels
- **Context awareness:** Maintains conversation history

## Testing

```bash
# Verify AI connection
node verify_ai.js
```
