 **clear MVP project structure + architecture + workflow**.
---

# 1️⃣ MVP Goal

Build a system that can:

1. Upload therapy session audio 🎤
2. Convert speech → text
3. Store transcript in database
4. Ask questions about the session using AI
5. Use RAG to send only relevant context to AI

AI will run through **Google Gemini API**.

---

# 2️⃣ High-Level Architecture

```
React Frontend
     │
     │ REST API
     ▼
Node.js + Express Backend
     │
     ├── Audio Upload
     ├── Whisper Transcription
     ├── Chunking Service
     ├── Embedding Service
     ├── RAG Retrieval
     └── AI Question Service
            │
            ▼
      Google Gemini API
            │
            ▼
        AI Response

     │
     ▼
MongoDB Local Database
```

You still run transcription locally using **OpenAI Whisper**, while AI answers come from **Google Gemini API**.

---

# 3️⃣ System Workflow

### Step 1 — Upload Audio

User uploads therapy session.

```
React
   ↓
POST /api/session/upload
   ↓
Node server
```

---

### Step 2 — Transcribe Audio

Backend runs **Whisper** locally.

```
Audio
 ↓
Whisper
 ↓
Transcript text
```

Example:

```
Patient: I feel anxious before exams.
Therapist: When did this start?
```

---

### Step 3 — Store Transcript

Save in **MongoDB**.

Example document:

```json
{
  "_id": "session001",
  "patientName": "Patient A",
  "transcript": "...",
  "chunks": [],
  "createdAt": "2026-03-11"
}
```

---

### Step 4 — Chunk the Transcript

Split transcript into smaller pieces.

Example:

```
Chunk 1
Chunk 2
Chunk 3
```

Example chunk:

```
"The patient mentioned feeling stressed before meetings."
```

---

### Step 5 — Create Embeddings

Use a simple embedding model.

Options:

* **Sentence Transformers**
* **TensorFlow.js**

Example:

```
chunk text
 ↓
embedding
 ↓
vector
```

Store vector in MongoDB.

Example:

```json
{
  "chunkText": "patient feels anxious before meetings",
  "vector": [0.22,0.11,0.98,...]
}
```

---

### Step 6 — Ask Question

User asks:

```
"What issues did the patient mention?"
```

Frontend sends:

```
POST /api/ai/ask
```

---

### Step 7 — Retrieval (RAG)

System converts question → embedding.

Then searches **similar chunks**.

```
Question embedding
        ↓
Vector similarity search
        ↓
Top 3 chunks
```

Example retrieved context:

```
1. patient mentioned anxiety
2. stress before meetings
3. difficulty sleeping
```

---

### Step 8 — Send Context to Google AI

Send prompt to **Google Gemini API**.

Example prompt:

```
You are a mental health assistant.

Use the following therapy transcript excerpts to answer.

Context:
{retrieved_chunks}

Question:
{user_question}

Answer clearly.
```

Gemini returns answer.

---

# 4️⃣ Backend Project Structure

```
server/
│
├ controllers/
│    sessionController.js
│    aiController.js
│
├ models/
│    Session.js
│    Chunk.js
│
├ routes/
│    sessionRoutes.js
│    aiRoutes.js
│
├ services/
│
│    transcriptionService.js
│    chunkService.js
│    embeddingService.js
│    vectorSearchService.js
│    geminiService.js
│
├ uploads/
│    audio files
│
└ server.js
```

---

# 5️⃣ Frontend Structure

Using **React**

```
client/
│
└ src/
   │
   ├ pages/
   │    UploadSession.jsx
   │    SessionViewer.jsx
   │
   ├ components/
   │    AudioUploader.jsx
   │    TranscriptViewer.jsx
   │    AskAIBox.jsx
   │
   └ services/
        api.js
```

---

# 6️⃣ Database Design (Local MongoDB)

### Sessions Collection

```json
{
 "_id": "session001",
 "patientName": "Patient A",
 "audioFile": "uploads/audio1.mp3",
 "transcript": "...",
 "createdAt": "date"
}
```

---

### Chunks Collection

```json
{
 "sessionId": "session001",
 "chunkText": "patient feels anxious before meetings",
 "embedding": [0.22,0.33,0.55]
}
```

---

### Questions Collection (optional)

```json
{
 "sessionId": "session001",
 "question": "What issues were mentioned?",
 "answer": "The patient mentioned anxiety and stress."
}
```

---

# 7️⃣ API Endpoints

Upload session

```
POST /api/session/upload
```

Get sessions

```
GET /api/session
```

Get transcript

```
GET /api/session/:id
```

Ask AI

```
POST /api/ai/ask
```

Body:

```json
{
 "sessionId": "session001",
 "question": "What issues did the patient mention?"
}
```

---

# 8️⃣ MVP Feature List

Your **minimum working project** should include:

✔ Upload audio
✔ Whisper transcription
✔ Store transcript
✔ Chunk transcript
✔ Basic vector search
✔ Ask AI with Gemini

Avoid advanced features for now.

---

# 9️⃣ Development Timeline (Student Friendly)

### Day 1

Setup

* install **Node.js**
* install **MongoDB**
* create React project

---

### Day 2

Audio upload API

---

### Day 3

Whisper transcription

---

### Day 4

Chunk + embeddings

---

### Day 5

Gemini AI integration

---

# 🔟 Final Clean MVP Architecture

```
React Frontend
     │
     ▼
Node + Express API
     │
     ├ Audio Upload
     ├ Whisper Transcription
     ├ Chunking
     ├ Embedding
     ├ Retrieval
     └ AI Request
           │
           ▼
      Google Gemini API
           │
           ▼
        Response

     │
     ▼
MongoDB Local Database
```


