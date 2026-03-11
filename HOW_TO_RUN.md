# 🚀 How to Run - AI RAG Therapy Session Analyzer

Complete guide to setting up and running the entire project locally.

---

## 📋 Prerequisites

Before starting, ensure you have:

### System Requirements
- **Windows 10+** or **macOS 10.15+** or **Linux**
- **RAM:** 8GB minimum (16GB recommended)
- **Disk Space:** 5GB (for dependencies + model cache)
- **Internet Connection:** For initial setup

### Required Software
- **Node.js** v18+ - [Download](https://nodejs.org/en/download/)
- **Python** 3.8+ - [Download](https://www.python.org/downloads/)
- **MongoDB** (local or Atlas) - [Download](https://www.mongodb.com/try/download/community)
- **npm** (included with Node.js)
- **git** (optional, for version control)

### Verify Installation
```powershell
# Check Node.js
node --version          # Should be v18+

# Check Python
python --version        # Should be 3.8+

# Check npm
npm --version          # Should be 6+

# Check MongoDB (if running locally)
mongod --version
```

---

## 🔧 Setup Instructions

### Step 1: Clone/Navigate to Project
```powershell
cd c:\Users\asus\Documents\GitHub\AI-RAG_SYSTEM
```

### Step 2: Backend Setup

#### 2a. Install Backend Dependencies
```powershell
cd server
npm install
```

**Expected packages:**
- express@4.18.2
- mongoose@7.0.3
- axios@1.4.0
- multer@1.4.5
- cors@2.8.5

#### 2b. Create Environment Configuration
Create `.env` file in the `server` directory:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/ai-rag-system

# Google Gemini API
GEMINI_API_KEY=AIzaSyCgRfUYq5476Po0X21Qt0wvb5vW2OpLzR0

# Server Configuration
PORT=5001
NODE_ENV=development

# AI Models
WHISPER_MODEL=base
CHUNK_SIZE=500
CHUNK_OVERLAP=100
```

**Get your own Gemini API Key:**
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy and paste into `.env`

#### 2c: Install Python Dependencies
```powershell
pip install openai-whisper sentence-transformers numpy torch
```

**What gets installed:**
- **openai-whisper** - Audio transcription
- **sentence-transformers** - Text embeddings
- **numpy** - Numerical operations
- **torch** - Deep learning framework

#### 2d: Pre-download ML Models
```powershell
# From server directory
python scripts/download_model.py
```

This downloads and caches:
- Whisper base model (~140MB) - for transcription
- Sentence Transformers model (~91MB) - for embeddings

**Expected output:**
```
✅ Model successfully downloaded and cached!
✅ Test embedding dimension: 384
✅ You can now use embeddings offline!
```

### Step 3: Frontend Setup

#### 3a. Install Frontend Dependencies
```powershell
# Navigate to client directory
cd ..\client

# Install packages
npm install
```

**Expected packages:**
- react@18.2.0
- react-router-dom@6.11.0
- axios@1.4.0
- react-scripts@5.0.1

This creates ~860 modules (takes 3-5 minutes)

#### 3b: Frontend Environment (Optional)
Create `.env` in the `client` directory:

```env
REACT_APP_API_URL=http://localhost:5001/api
```

---

## ▶️ Running the Application

### Pre-Flight Checks

Before starting, verify your setup:

```powershell
# Check Node.js
node --version
npm --version

# Check Python
python --version

# Check MongoDB
mongod --version

# Check you're in the right directory
cd c:\Users\asus\Documents\GitHub\AI-RAG_SYSTEM
Get-Location
```

### Option A: Run Everything (3 Terminal Windows) - RECOMMENDED

**Open 3 separate PowerShell windows. Run each command in its own terminal.**

#### Terminal 1: MongoDB
```powershell
# Start MongoDB
mongod

# Expected output:
# [initandlisten] waiting for connections on port 27017
# Keep this terminal open - do not close it!
```

**If `mongod` command not found:**
```powershell
# Check MongoDB installation
where mongod

# If not in PATH, run directly:
# Windows default location
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"

# Or Ubuntu on Windows (WSL):
wsl mongod
```

#### Terminal 2: Backend Server
```powershell
# Navigate to server directory
cd c:\Users\asus\Documents\GitHub\AI-RAG_SYSTEM\server

# Verify package.json exists
ls package.json

# Start backend
npm start

# Expected output:
# ✅ MongoDB connected to mongodb://localhost:27017/ai-rag-system
# ✅ Server running on http://localhost:5001
# ✅ Server is running...
# Keep this terminal open!
```

**If you get errors:**
```powershell
# Clear npm cache and reinstall
npm cache clean --force
rm -r node_modules -Force
npm install

# Then retry
npm start
```

#### Terminal 3: Frontend Server
```powershell
# In a NEW terminal, navigate to client directory
cd c:\Users\asus\Documents\GitHub\AI-RAG_SYSTEM\client

# Verify package.json exists
ls package.json

# Start frontend
npm start

# Expected output:
# webpack compiled successfully
# Local: http://localhost:3000
# Browser should auto-open at http://localhost:3000
# Keep this terminal open!
```

**If you get errors:**
```powershell
# Clear npm cache and reinstall
npm cache clean --force
rm -r node_modules -Force
npm install

# Then retry
npm start
```

---

### Option B: Quick Start Script (Windows Batch)

Create a file called `run.bat` in the project root:

```batch
@echo off
echo Starting AI RAG System...

REM Check if MongoDB is running
tasklist | find /i "mongod.exe" >nul
if errorlevel 1 (
    echo Starting MongoDB...
    start "MongoDB" mongod
    timeout /t 3
) else (
    echo MongoDB already running
)

REM Start Backend in new window
echo Starting Backend...
start "Backend - AI RAG" cmd /k "cd server && npm start"
timeout /t 3

REM Start Frontend in new window
echo Starting Frontend...
start "Frontend - AI RAG" cmd /k "cd client && npm start"

echo All services started!
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5001
```

Then run it:
```powershell
.\run.bat
```

---

### Option C: Docker (If Installed)

No complex setup needed:

```powershell
# Build and run with Docker
docker-compose up

# In browser:
# http://localhost:3000 - Frontend
# http://localhost:5001 - Backend
```

---

### Option D: Manual Individual Commands

**If the above options don't work, try running manually:**

```powershell
# Terminal 1 - MongoDB
mongod --dbpath "C:\data\db"

# Terminal 2 - Backend
Push-Location "c:\Users\asus\Documents\GitHub\AI-RAG_SYSTEM\server"
npm start
Pop-Location

# Terminal 3 - Frontend  
Push-Location "c:\Users\asus\Documents\GitHub\AI-RAG_SYSTEM\client"
npm start
Pop-Location
```

---

## 🌐 Access the Application

Once everything is running:

| Component | URL | Purpose |
|-----------|-----|---------|
| **Frontend** | http://localhost:3000 | Upload sessions, ask questions |
| **Backend API** | http://localhost:5001/api | REST API endpoints |
| **Health Check** | http://localhost:5001/api/health | Server status |
| **Sessions API** | http://localhost:5001/api/session | View all sessions |

---

## 📱 Using the Application

### Step 1: Upload a Session
1. Open http://localhost:3000
2. Enter **Patient Name**
3. Select audio file (.mp3, .wav, .m4a)
4. Click **Upload Session**
5. Wait for processing

### Step 2: Process the Session
After upload, you'll be on the session detail page:
1. Click **Step 1: Transcribe Audio** → Wait for transcription
2. Click **Step 2: Chunk Text** → Text will be split into chunks
3. Click **Step 3: Generate Embeddings** → Creates 384-dim vectors

### Step 3: Ask Questions
Once embeddings are generated:
1. Type your question in the chat box
   - "What are the main concerns?"
   - "What coping strategies were discussed?"
   - "When did the symptoms start?"
2. Press Enter
3. AI response appears with relevant context chunks

### Step 4: Manage Sessions
- View session transcript
- See chunks and embeddings status
- Delete session when done
- Upload new sessions anytime

---

## 🔍 Common Workflows

### Upload and Analyze a Sample Session
```powershell
# 1. Start all services (see "Running the Application" above)
# 2. Open http://localhost:3000
# 3. Upload audio file
# 4. Follow processing steps
# 5. Ask questions about the session
```

### Run System Tests
```powershell
cd server
node test-system.js      # Full system check
node test-e2e.js         # End-to-end RAG test
node test-complete.js    # Comprehensive status
```

### Reset Everything
```powershell
# Stop all services
Get-Process node, mongod -ErrorAction SilentlyContinue | Stop-Process -Force

# Clear cache (optional)
rm -r server/scripts/models_cache
rm -r client/node_modules
rm -r server/node_modules

# Restart
cd server && npm install
cd ../client && npm install
python scripts/download_model.py

# Run again
npm start  # from respective directories
```

---

## 🐛 Troubleshooting

### Backend Won't Start

**Error:** `Cannot find module 'express'`
```powershell
cd server
npm install
```

**Error:** `EADDRINUSE: address already in use :::5001`
```powershell
# Kill process using port 5001
Get-Process node | Stop-Process -Force
# Wait 2 seconds, try again
```

**Error:** `MongooseError: Cannot connect to MongoDB`
```powershell
# Start MongoDB if not running
mongod

# Or use MongoDB Atlas (cloud):
# Update MONGODB_URI in .env:
# MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/database
```

### Frontend Won't Start

**Error:** `npm ERR! code ENOENT - node_modules missing`
```powershell
cd client
npm install
npm start
```

**Error:** `Port 3000 already in use`
```powershell
# Use different port
PORT=3001 npm start
# or kill existing process
Get-Process node | Stop-Process -Force
```

### Embedding Generation Fails

**Error:** `getaddrinfo failed - Network error`
```powershell
# Model cache not downloaded
cd server
python scripts/download_model.py
```

**Error:** `No module named 'sentence_transformers'`
```powershell
pip install sentence-transformers
```

### Can't Upload Audio Files

**Error:** `File too large`
- Max file size: 100MB
- Use shorter audio clips

**Error:** `Invalid file format`
- Supported: .mp3, .wav, .m4a, .flac
- Convert files to MP3 first

### Can't Ask Questions

**Error:** `Session not ready`
- Must complete all 3 steps (Transcribe → Chunk → Embed)
- Wait for each step to finish

**Error:** `Gemini API error`
```powershell
# Check API key in .env
# Verify key at https://makersuite.google.com/app/apikey
# Try again in a few seconds
```

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                         │
│              http://localhost:3000                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Components: Upload, List, Transcript, AskAI         │   │
│  │ Handles: File upload, Session management, Chat UI   │   │
│  └─────────────────────────────────────────────────────┘   │
└────┬────────────────────────────────────────────────────────┘
     │ HTTP/REST (Axios)
     │
┌────▼────────────────────────────────────────────────────────┐
│                    BACKEND (Express)                        │
│              http://localhost:5001                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Controllers: Session, AI                            │   │
│  │ Services: Transcription, Chunking, Embedding, RAG   │   │
│  │ Routes: /session/*, /ai/*                           │   │
│  └─────────────────────────────────────────────────────┘   │
└────┬────────────────────────────────────────────────────────┘
     │ Network I/O
     │
     ├──► MongoDB (mongodb://localhost:27017)
     │    └─ Stores: Sessions, Chunks, Embeddings
     │
     ├──► Python Subprocess
     │    ├─ Whisper: Audio → Text
     │    └─ Sentence Transformers: Text → Embeddings
     │
     └──► Google Gemini API
          └─ Question → Answer with Context
```

---

## 🎯 API Endpoints Reference

### Session Management
```
POST   /api/session/upload                  Upload audio file
GET    /api/session                         List all sessions
GET    /api/session/:id                     Get session details
POST   /api/session/:id/transcribe          Transcribe audio
POST   /api/session/:id/chunk               Create text chunks
POST   /api/session/:id/embed               Generate embeddings
DELETE /api/session/:id                     Delete session
```

### AI Features
```
POST   /api/ai/ask                          Ask question with RAG
GET    /api/ai/embeddings/:sessionId        Check embedding status
```

### Health
```
GET    /api/health                          Server status
```

---

## 📈 Performance Tips

| Task | Typical Time | Optimize |
|------|--------------|----------|
| Upload | 1-2s | Use smaller files |
| Transcribe | 1-5 min | Pre-process audio |
| Chunk | <1s | Adjust chunk size |
| Embed | 5-10s | Batch processing |
| Ask Question | 2-5s | Cache results |

**Optimization:**
- Run MongoDB locally (not cloud) for faster access
- Use SSD for model cache
- Pre-download models before first use
- Use Chrome/Firefox (not Edge) for frontend

---

## 🔒 Security Notes

### Before Deployment
- [ ] Change `GEMINI_API_KEY` (don't commit)
- [ ] Use MongoDB Atlas with authentication
- [ ] Enable CORS properly for your domain
- [ ] Add request validation
- [ ] Implement user authentication
- [ ] Set file upload limits
- [ ] Use HTTPS in production

### Environment Security
```powershell
# Store secrets securely
# Use .env files (never commit to git)
# Add to .gitignore:
.env
node_modules/
server/models_cache/
client/node_modules/
```

---

## 📝 File Structure

```
AI-RAG_SYSTEM/
├── server/
│   ├── server.js                 # Main Express app
│   ├── package.json              # Backend dependencies
│   ├── .env                       # Configuration (create this)
│   ├── models/
│   │   ├── Session.js            # MongoDB schema
│   │   └── Chunk.js              # Chunk schema
│   ├── controllers/
│   │   ├── sessionController.js  # Session logic
│   │   └── aiController.js       # AI logic
│   ├── services/
│   │   ├── transcriptionService.js
│   │   ├── embeddingService.js
│   │   ├── vectorSearchService.js
│   │   └── geminiService.js
│   ├── scripts/
│   │   ├── download_model.py     # Pre-download models
│   │   ├── generate_embeddings.py
│   │   └── models_cache/         # Cached ML models
│   └── test-*.js                 # Test scripts
│
├── client/
│   ├── public/
│   │   └── index.html            # HTML template
│   ├── src/
│   │   ├── App.jsx              # Main React component
│   │   ├── index.js             # Entry point
│   │   ├── components/
│   │   │   ├── AudioUploader.jsx
│   │   │   ├── SessionList.jsx
│   │   │   ├── TranscriptViewer.jsx
│   │   │   └── AskAIBox.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Main page
│   │   │   └── SessionDetail.jsx
│   │   ├── services/
│   │   │   └── api.js           # API calls
│   │   └── styles/              # CSS files
│   └── package.json             # Frontend dependencies
│
├── HOW_TO_RUN.md               # This file
├── README.md                   # Project overview
└── .env.example                # Example configuration
```

---

## ✅ Verification Checklist

Before considering setup complete:

```
[ ] Node.js installed (node --version)
[ ] Python installed (python --version)
[ ] MongoDB running (mongod)
[ ] Backend dependencies installed (npm install in server/)
[ ] Python packages installed (pip install sentence-transformers)
[ ] .env file created in server/
[ ] ML models downloaded (python scripts/download_model.py)
[ ] Frontend dependencies installed (npm install in client/)
[ ] Backend running (npm start in server/) - port 5001
[ ] Frontend running (npm start in client/) - port 3000
[ ] Browser opens to home page
[ ] Can upload session
[ ] Can ask questions
```

---

## 🚀 Quick Command Reference

```powershell
# Setup (one-time)
cd server; npm install; pip install openai-whisper sentence-transformers numpy
python scripts/download_model.py
cd ../client; npm install

# Start (everyday)
mongod                          # Terminal 1
cd server; npm start            # Terminal 2
cd client; npm start            # Terminal 3

# Testing
cd server; node test-system.js  # Full system test
node test-e2e.js               # RAG workflow test

# Cleanup
Get-Process node, mongod -ErrorAction SilentlyContinue | Stop-Process -Force
```

---

## 📚 Additional Resources

### Documentation
- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [MongoDB](https://docs.mongodb.com/)
- [sentence-transformers](https://www.sbert.net/)
- [Google Gemini API](https://ai.google.dev/)

### Helpful Commands
```powershell
# Check what's running
Get-Process node
Get-Process mongod

# View logs
Get-Content server/.env

# Clear npm cache
npm cache clean --force

# Update dependencies
npm outdated
npm update
```

---

## 💡 Next Steps

### After Initial Setup
1. ✅ Upload test audio file
2. ✅ Process through all steps
3. ✅ Ask questions and verify responses
4. ✅ Experiment with different questions
5. ✅ Upload multiple sessions

### Production Deployment
1. Use MongoDB Atlas (cloud)
2. Deploy backend to Heroku/Railway/Render
3. Deploy frontend to Vercel/Netlify
4. Set up CI/CD pipeline
5. Add authentication
6. Configure monitoring

---

## 🆘 Need Help?

### Check These First
1. Is MongoDB running? (`mongod` in terminal)
2. Are ports 3000 and 5001 available?
3. Is `.env` file created with API keys?
4. Did you run `npm install` in both directories?
5. Are Python dependencies installed? (`pip list | grep sentence-transformers`)

### Test Commands
```powershell
# Test backend
curl http://localhost:5001/api/health

# Test API
curl http://localhost:5001/api/session

# Test Python
python -c "from sentence_transformers import SentenceTransformer; print('OK')"
```

---

## 📞 Support

| Issue | Solution |
|-------|----------|
| Port conflict | Use `PORT=3002 npm start` |
| MongoDB error | Start `mongod` separately |
| API key invalid | Get new key from makersuite.google.com |
| Can't upload | Check file size (<100MB) and format |
| No responses | Check internet & Gemini API quota |
| Model not found | Run `python scripts/download_model.py` |

---

## 🎉 Success!

Your AI RAG Therapy Session Analyzer is ready!

**System is running at:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5001
- API: http://localhost:5001/api

**Start using it immediately:**
1. Upload an audio file
2. Process through steps
3. Ask questions
4. Get AI-powered insights!

Happy analyzing! 🚀
