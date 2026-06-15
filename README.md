# MeetingIQ — Real-Time Meeting Intelligence

Capture, transcribe, and extract structured insights from meetings in real time.

## Features

- **Live transcription** via browser Speech Recognition API + OpenAI Whisper (file upload)
- **AI-generated summaries** streamed token-by-token via WebSocket
- **Action item extraction** with assignee, due date, and priority
- **Keyword tagging** and sentiment analysis per meeting
- **Full-text search** across transcripts and summaries
- **JWT auth** with persistent sessions
- **WebSocket pipeline** — transcript chunks pushed from browser → server → AI → back in ~real time

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Backend | Node.js, Express, WebSocket (ws) |
| Database | MongoDB + Mongoose |
| STT | Web Speech API (live) · OpenAI Whisper (file upload) |
| LLM | Anthropic Claude (streaming summaries + structured extraction) |
| Auth | JWT (7-day tokens) |
| Deploy | AWS EC2 / ECS + MongoDB Atlas |

## Project Structure

```
meeting-intelligence/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # Reusable UI
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Dashboard, MeetingRoom, MeetingDetail
│   │   └── services/     # Axios API client, WebSocket client
│   └── vite.config.js
└── server/               # Node.js backend
    └── src/
        ├── config/       # MongoDB connection
        ├── middleware/   # JWT auth
        ├── models/       # User, Meeting schemas
        ├── routes/       # REST API
        ├── services/     # STT (Whisper), LLM (Claude)
        └── websocket/    # Real-time pipeline
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (for Whisper file transcription)
- Anthropic API key (for Claude summarization)

### Setup

```bash
# Install dependencies
npm run install:all

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your API keys and MongoDB URI

# Run in development
npm run dev
```

Client runs on `http://localhost:3000`, server on `http://localhost:5000`.

### Environment Variables

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/meeting-intelligence
JWT_SECRET=<random 32-char string>
OPENAI_API_KEY=<your openai key>          # Whisper transcription
ANTHROPIC_API_KEY=<your anthropic key>    # Claude summarization
```

## How the Real-Time Pipeline Works

```
Browser mic
    │
    ▼
Web Speech API ──► WebSocket ──► Server stores chunk ──► transcript_update event ──► React UI
                                        │
                                 (on stop_recording)
                                        │
                                        ▼
                                 Claude streams summary
                                        │
                              summary_stream events ──► Live typing effect in UI
                                        │
                                        ▼
                                 meeting_completed ──► Redirect to detail page
```

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/auth/me` | Current user |

### Meetings
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/meetings` | List meetings (search, pagination) |
| POST | `/api/meetings` | Create meeting |
| GET | `/api/meetings/:id` | Get meeting detail |
| PATCH | `/api/meetings/:id` | Update (action items, status) |
| DELETE | `/api/meetings/:id` | Delete meeting |

### Transcripts
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/transcripts/:meetingId/upload` | Upload audio for Whisper transcription |

### WebSocket Events

**Client → Server**
- `start_recording` — begin meeting session
- `transcript_chunk` — push a recognized speech segment
- `stop_recording` — trigger AI processing
- `ping` — keepalive

**Server → Client**
- `connected` — handshake confirmation
- `recording_started` — recording acknowledged
- `transcript_update` — new segment stored
- `processing_started` — AI pipeline running
- `summary_stream` — streaming summary chunk
- `meeting_completed` — final meeting object
- `pong` — keepalive response
