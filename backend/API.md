# MindConnect API Documentation

Base URL:

- Local: http://localhost:4000/api/v1

All responses are JSON.

## Auth

### Create anonymous session

POST /auth/anonymous

Request body:

```
{}
```

Response 201:

```
{
  "success": true,
  "message": "Anonymous session created",
  "data": {
    "token": "<jwt>",
    "userId": "<uuid>",
    "expiresAt": "2026-02-07T12:00:00.000Z"
  }
}
```

## Headers

For all protected endpoints, include:

```
Authorization: Bearer <jwt>
Content-Type: application/json
```

## Peer Authentication

### Peer login

POST /peer/auth/login

Request body:

```
{
  "email": "peer@example.com",
  "password": "password123"
}
```

Response 200:

```
{
  "authenticated": true,
  "role": "peer"
}
```

Failure (generic):

```
{
  "authenticated": false,
  "message": "Access denied"
}
```

### Peer auth state

GET /peer/auth/me

Response 200:

```
{
  "authenticated": true,
  "role": "peer",
  "trainingVerified": true
}
```

## Peer Dashboard

### Dashboard summary

GET /peer/dashboard

Response 200:

```
{
  "peerId": "<uuid>",
  "currentChats": 2,
  "maxConcurrentChats": 5,
  "canReceiveMoreChats": true
}
```

### Active chats

GET /peer/chats/active

Response 200:

```
{
  "chats": [
    {
      "chatId": "<uuid>",
      "startedAt": "2026-02-09T12:00:00.000Z",
      "type": "peer"
    }
  ]
}
```

### Training resources

GET /peer/training/resources

Response 200:

```
{
  "resources": [
    {
      "id": "empathy-basics",
      "title": "Empathetic Listening Basics",
      "url": "https://example.com/training/empathy"
    }
  ]
}
```

## Peer Availability

### Set availability

POST /peer/availability

Request body:

```
{
  "status": "available"
}
```

Response 200:

```
{
  "status": "available"
}
```

### Availability status

GET /peer/availability/status

Response 200:

```
{
  "status": "busy"
}
```

## Peer Chat Session

### Peer message history

GET /peer/chats/:chatId/messages

Response 200:

```
{
  "messages": [
    {
      "id": "<uuid>",
      "senderType": "peer",
      "content": "Thanks for being here",
      "createdAt": "2026-02-09T12:00:00.000Z"
    }
  ]
}
```

### End peer chat session

POST /peer/chats/:chatId/end

Response 200:

```
{
  "success": true
}
```

### Save peer session notes

POST /peer/chats/:chatId/notes

Request body:

```
{
  "notes": "User felt overwhelmed; de-escalated with breathing technique."
}
```

Response 200:

```
{
  "saved": true
}
```

## Peer Chat Sockets

Namespace: /peer-chat

Client -> Server:

```
chat:join { "chatId": "<uuid>" }
chat:message:send { "chatId": "<uuid>", "content": "Hello" }
chat:end { "chatId": "<uuid>" }
```

Server -> Client:

```
chat:message:new { "id": "<uuid>", "senderType": "peer", "content": "...", "createdAt": "..." }
chat:ended { "chatId": "<uuid>" }
```

## Peer Assignment Sockets

Namespace: /peer

Server -> Peer:

```
chat:offer { "chatId": "<uuid>", "expiresIn": 30 }
```

Peer -> Server:

```
chat:offer:accept { "chatId": "<uuid>" }
chat:offer:decline { "chatId": "<uuid>" }
```

## Escalation (Internal)

### Handle risk escalation

POST /internal/escalation/handle

Request body:

```
{
  "chatId": "<uuid>",
  "riskLevel": 3
}
```

Response 200:

```
{
  "ok": true,
  "escalated": true,
  "locked": true
}
```

## Escalation Sockets

Peer namespace: /peer-chat

```
chat:risk:alert { "chatId": "<uuid>", "level": 2, "message": "This conversation may require higher-level support." }
chat:locked { "chatId": "<uuid>", "reason": "Escalation in progress" }
```

User namespace: /chat

```
chat:escalation { "chatId": "<uuid>", "message": "We are connecting you with a professional counselor." }
```

## AI Chat

### Send AI message

POST /chat/ai

Request body:

```
{
  "sessionId": "<uuid>",
  "message": "I feel overwhelmed",
  "metadata": {
    "locale": "en-US"
  }
}
```

Notes:

- `sessionId` is optional for the first message; the API will generate one.

Response 200:

```
{
  "success": true,
  "message": "OK",
  "data": {
    "sessionId": "<uuid>",
    "reply": "I'm here with you...",
    "riskLevel": "low",
    "suggestedActions": ["suggest_peer"]
  }
}
```

Risk levels:

- low
- medium
- high

## Peer Chat

### Request peer match

POST /chat/peer/match

Request body:

```
{
  "topic": "anxiety",
  "language": "en"
}
```

Response 200:

```
{
  "success": true,
  "message": "OK",
  "data": {
    "matchId": "<uuid>",
    "peerId": "<uuid>",
    "roomId": "<uuid>",
    "status": "matched"
  }
}
```

Status values:

- matched
- queued

### Send peer message

POST /chat/peer/message

Request body:

```
{
  "roomId": "<uuid>",
  "message": "Thanks for being here"
}
```

Response 200:

```
{
  "success": true,
  "message": "OK",
  "data": {
    "messageId": "<uuid>",
    "timestamp": "2026-02-07T12:00:00.000Z"
  }
}
```

## Counselor Authentication

### Counselor login

POST /counselor/auth/login

Request body:

```
{
  "email": "counselor@example.com",
  "password": "password123"
}
```

Response 200:

```
{
  "authenticated": true,
  "role": "counselor"
}
```

Failure (generic):

```
{
  "authenticated": false,
  "message": "Access denied"
}
```

### Counselor auth state

GET /counselor/auth/me

Response 200:

```
{
  "authenticated": true,
  "role": "counselor",
  "licenseVerified": true
}
```

## Counselor Dashboard

### Dashboard summary

GET /counselor/dashboard

Response 200:

```
{
  "upcomingSessions": 3,
  "pendingEscalations": 2
}
```

### Upcoming sessions

GET /counselor/sessions/upcoming

Response 200:

```
{
  "sessions": [
    {
      "sessionId": "<uuid>",
      "scheduledAt": "2026-02-10T12:00:00.000Z",
      "status": "scheduled"
    }
  ]
}
```

### Escalated cases (dashboard)

GET /counselor/escalations

Response 200:

```
{
  "cases": [
    {
      "chatId": "<uuid>",
      "riskLevel": 3,
      "escalatedAt": "2026-02-10T12:00:00.000Z"
    }
  ]
}
```

### Availability status (read-only)

GET /counselor/availability/status

Response 200:

```
{
  "configured": true
}
```

## Counselor Availability

### Set weekly schedule

POST /counselor/availability

Request body:

```
{
  "weeklySchedule": {
    "monday": [{ "start": "09:00", "end": "13:00" }],
    "tuesday": [],
    "wednesday": [],
    "thursday": [],
    "friday": [],
    "saturday": [],
    "sunday": []
  },
  "timezone": "Asia/Kolkata"
}
```

Response 200:

```
{
  "saved": true
}
```

### Get weekly schedule

GET /counselor/availability

Response 200:

```
{
  "weeklySchedule": {
    "monday": [{ "start": "09:00", "end": "13:00" }],
    "tuesday": [],
    "wednesday": [],
    "thursday": [],
    "friday": [],
    "saturday": [],
    "sunday": []
  },
  "timezone": "Asia/Kolkata"
}
```

## Counselor Booking & Payment

### Request booking

POST /counselor/bookings/request

Request body:

```
{
  "counselorId": "<uuid>",
  "scheduledAt": "2026-02-10T12:00:00.000Z",
  "durationMinutes": 60
}
```

Response 201:

```
{
  "bookingId": "<uuid>",
  "payment": {
    "provider": "stripe",
    "clientSecret": "<secret>"
  }
}
```

## Counselor Session Start

### Start session (fallback)

POST /counselor/sessions/:sessionId/start

Response 200:

```
{
  "sessionId": "<uuid>",
  "startedAt": "2026-02-10T12:00:00.000Z"
}
```

## Counselor Chat

### Session message history

GET /counselor/sessions/:sessionId/messages

Response 200:

```
{
  "messages": [
    {
      "messageId": "<uuid>",
      "senderType": "counselor",
      "content": "Hello",
      "createdAt": "2026-02-10T12:00:00.000Z",
      "flagged": false
    }
  ]
}
```

## Counselor Escalations

### Pending escalations

GET /counselor/escalations/pending

Response 200:

```
{
  "cases": [
    {
      "chatId": "<uuid>",
      "riskLevel": 4,
      "escalatedAt": "2026-02-10T12:00:00.000Z"
    }
  ]
}
```

### Accept escalation

POST /counselor/escalations/:chatId/accept

Response 200:

```
{
  "accepted": true,
  "chatId": "<uuid>"
}
```

## Counselor Crisis Tools

### Trigger crisis tool

POST /counselor/crisis/trigger

Request body:

```
{
  "chatId": "<uuid>",
  "actionType": "resource_push"
}
```

Response 200:

```
{
  "triggered": true
}
```

Action types:

- resource_push
- safety_message
- freeze_chat
- alert_supervisor

## Counselor Notes & Reports

### Add session note

POST /counselor/sessions/:sessionId/notes

Request body:

```
{
  "content": "Observed acute stress; recommended grounding exercises."
}
```

Response 200:

```
{
  "saved": true
}
```

### Submit final report

POST /counselor/sessions/:sessionId/report

Request body:

```
{
  "summary": "Client stabilized; follow-up recommended.",
  "riskAssessment": "medium",
  "followUpRecommended": true
}
```

Response 200:

```
{
  "submitted": true
}
```

## Counselor Session End

### End session

POST /counselor/sessions/:sessionId/end

Response 200:

```
{
  "ended": true
}
```

## Counselor Sockets

Session namespace: /counselor-sessions

Server -> Counselor:

```
session:upcoming { "sessionId": "<uuid>", "scheduledAt": "..." }
session:started { "sessionId": "<uuid>", "startedAt": "..." }
session:ended { "sessionId": "<uuid>" }
```

Counselor -> Server:

```
session:start { "sessionId": "<uuid>" }
```

Chat namespace: /counselor-chat

Counselor -> Server:

```
session:join { "sessionId": "<uuid>" }
session:message:send { "sessionId": "<uuid>", "content": "..." }
session:system:message { "sessionId": "<uuid>", "content": "..." }
```

Server -> Counselor:

```
session:message:new { "senderType": "counselor", "content": "...", "createdAt": "..." }
```

Escalation namespace: /counselor-escalations

Server -> Counselor:

```
escalation:assigned { "chatId": "<uuid>", "riskLevel": 4 }
```

User namespace: /chat

Server -> User:

```
escalation:accepted { "chatId": "<uuid>", "message": "A professional counselor has joined to support you." }
session:ended { "sessionId": "<uuid>", "message": "Your session has concluded. Take care." }
crisis:message { "chatId": "<uuid>", "content": "..." }
chat:freeze { "chatId": "<uuid>", "reason": "Safety pause" }
```

Admin namespace: /crisis-admin

Server -> Admin:

```
crisis:alert { "chatId": "<uuid>", "counselorId": "<uuid>", "actionType": "alert_supervisor", "triggeredAt": "..." }
```

## Community Stories

### Create a public story

POST /community/posts

Authenticated roles:
- `user`
- `peer`
- `counselor`
- `anonymous`

Request body:

```
{
  "category": "Anxiety",
  "title": "What helped me recover",
  "description": "A short summary for the story card",
  "content": "The full story body shared with the community...",
  "tags": ["recovery", "coping"]
}
```

Notes:
- `title`, `description`, and `tags` are supported for new clients.
- `title` and `description` are optional for older clients; the backend derives them from `category` and `content`.
- Posts are submitted for moderation before being visible publicly.

Response 201:

```
{
  "success": true,
  "message": "Post submitted",
  "data": {
    "id": "<postId>",
    "moderationStatus": "approved",
    "authorRole": "user"
  }
}
```

### List approved public stories

GET /community/posts

Optional query params:
- `category`
- `page`
- `limit`

Response 200:

```
{
  "success": true,
  "message": "OK",
  "data": {
    "items": [
      {
        "id": "<postId>",
        "category": "Anxiety",
        "title": "What helped me recover",
        "description": "A short summary for the story card",
        "content": "The full story body shared with the community...",
        "tags": ["recovery", "coping"],
        "authorUsername": "anonymous_writer",
        "authorRole": "user",
        "publishedAt": "2026-03-13T12:00:00.000Z",
        "createdAt": "2026-03-13T11:55:00.000Z"
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 1
  }
}
```

### Delete your own story

DELETE /community/posts/:id

Authenticated authors can delete their own stories.

## Journal

### Create encrypted entry

POST /journal/entries

Request body:

```
{
  "encryptedPayload": "<base64>",
  "iv": "<base64>",
  "keyId": "default-key"
}
```

Response 201:

```
{
  "success": true,
  "message": "Journal entry saved",
  "data": {
    "entryId": "<uuid>",
    "createdAt": "2026-02-07T12:00:00.000Z"
  }
}
```

### List entry summaries

GET /journal/entries

Response 200:

```
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "entryId": "<uuid>",
      "createdAt": "2026-02-07T12:00:00.000Z"
    }
  ]
}
```

## Crisis Resources

### Get crisis resources

GET /crisis/resources?region=US

Response 200:

```
{
  "success": true,
  "message": "OK",
  "data": {
    "region": "US",
    "resources": [
      {
        "name": "988 Suicide & Crisis Lifeline",
        "phone": "988",
        "url": "https://988lifeline.org"
      }
    ]
  }
}
```

## Health Check

GET /health

Response 200:

```
{
  "status": "ok",
  "uptime": 123.45
}
```

## Error Format

Errors use the same envelope:

```
{
  "success": false,
  "message": "Error message",
  "details": {
    "path": ["field"],
    "message": "Validation error"
  }
}
```
