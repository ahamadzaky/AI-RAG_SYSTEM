# Backend Setup Instructions

## Overview
This backend handles:
- Audio file uploads
- Transcription management
- Chunking and embedding storage
- RAG-powered AI queries
- MongoDB database operations

## Installation

### Prerequisites
- Node.js >= 18
- MongoDB (local or remote)
- Python 3.9+ (for Whisper transcription)

### Step 1: Install Node dependencies
```bash
cd server
npm install
```

### Step 2: Install Python Whisper
```bash
pip install openai-whisper
```

### Step 3: Configure Environment Variables
Create a `.env` file in the server directory:
```
MONGODB_URI=mongodb://localhost:27017/ai-rag-system
GEMINI_API_KEY=your_actual_api_key_here
PORT=5000
NODE_ENV=development
```

### Step 4: Start MongoDB
**Windows:**
```bash
mongod
```

**Linux/Mac:**
```bash
brew services start mongodb-community
```

### Step 5: Start the Server
```bash
npm start        # production
npm run dev      # development with nodemon
```

Server will run on `http://localhost:5000`

## Project Structure

```
server/
├── server.js                    # Main server file
├── package.json                 # Dependencies
├── .env                        # Environment variables
├── .gitignore                  # Git ignore file
│
├── models/
│   ├── Session.js              # Session schema
│   └── Chunk.js                # Chunk schema
│
├── controllers/
│   ├── sessionController.js    # Upload, get sessions
│   └── aiController.js         # Ask questions, embeddings
│
├── routes/
│   ├── sessionRoutes.js        # Session endpoints
│   └── aiRoutes.js             # AI endpoints
│
├── services/
│   ├── transcriptionService.js # Whisper integration
│   ├── chunkService.js         # Text chunking
│   ├── embeddingService.js     # Vector creation
│   ├── vectorSearchService.js  # Similarity search
│   └── geminiService.js        # Google AI integration
│
├── middleware/
│   └── errorHandler.js         # Error handling
│
└── uploads/                    # Audio files storage
```

## API Endpoints

### Session Management
- `POST /api/session/upload` - Upload audio file
- `GET /api/session` - Get all sessions
- `GET /api/session/:id` - Get session details
- `GET /api/session/:id/transcript` - Get transcript
- `DELETE /api/session/:id` - Delete session

### AI & RAG
- `POST /api/ai/ask` - Ask question with RAG
- `GET /api/ai/embeddings/:sessionId` - Get embedding status

### Health Check
- `GET /api/health` - Server status

## Next Steps

1. ✅ Backend structure created
2. ⏳ Implement transcription pipeline (test Whisper integration)
3. ⏳ Add chunking endpoints
4. ⏳ Implement embedding service
5. ⏳ Complete RAG + Gemini integration
6. ⏳ Build React frontend

## Common Issues

### Whisper not found
```bash
pip install openai-whisper
```

### MongoDB connection refused
Make sure MongoDB is running or update `MONGODB_URI`

### GEMINI_API_KEY error
Get free key from: https://makersuite.google.com/app/apikey
