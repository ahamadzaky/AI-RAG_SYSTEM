# AI Therapy Session Analyzer - Frontend

React-based frontend for the AI RAG therapy session analysis system.

## 🚀 Features

- **Upload Sessions** - Add audio files for analysis
- **View Transcripts** - See full session transcripts
- **Interactive Processing** - Step-by-step transcription, chunking, embedding
- **AI Questions** - Ask questions about sessions using RAG
- **Session Management** - List, view, and delete sessions
- **Real-time Status** - See processing progress

## 📦 Installation

```bash
cd client
npm install
```

## 🔧 Configuration

Create a `.env` file:

```
REACT_APP_API_URL=http://localhost:5001/api
```

## 🏃 Running the Frontend

### Development Mode
```bash
npm start
```

Runs on `http://localhost:3000`

### Production Build
```bash
npm run build
```

## 📁 Project Structure

```
client/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── AudioUploader.jsx
│   │   ├── SessionList.jsx
│   │   ├── TranscriptViewer.jsx
│   │   └── AskAIBox.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   └── SessionDetail.jsx
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── *.css
│   ├── App.jsx
│   └── index.js
└── package.json
```

## 🎨 Features Breakdown

### Home Page
- Upload new sessions
- View all sessions
- Delete sessions
- Quick session preview

### Session Detail Page
- View full transcript
- See text chunks
- Step-by-step processing (Transcribe → Chunk → Embed)
- Ask questions with RAG
- View relevant context and AI response

## 🔗 API Integration

All API calls are managed through `src/services/api.js`:

```javascript
// Session operations
await sessionAPI.uploadSession(file, patientName)
await sessionAPI.getSessions()
await sessionAPI.getSession(id)
await sessionAPI.chunkSession(id)
await sessionAPI.embedSession(id)

// AI operations
await aiAPI.askQuestion(sessionId, question)
```

## 📱 Responsive Design

- **Desktop**: Full two-column layout
- **Tablet**: Stacked layout
- **Mobile**: Single column with optimized buttons and forms

## 🛠️ Technologies

- React 18
- React Router 6
- Axios (HTTP client)
- CSS3

## 🚀 Deployment

### Deploying to Netlify/Vercel

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `build` folder

3. Set environment variable:
   ```
   REACT_APP_API_URL=https://your-backend-url/api
   ```

### Running with Backend

Ensure backend is running on `http://localhost:5001` or update `.env`

## 📝 Notes

- Requires backend server running
- Uses MongoDB for session storage
- Google Gemini API for AI responses
- File size limit: 100MB per session

## 🐛 Troubleshooting

### CORS Errors
- Backend should have CORS enabled (it does by default)
- Check `REACT_APP_API_URL` is correct

### No Sessions Appearing
- Check backend is running
- Verify MongoDB is connected
- Check browser console for errors

### Upload Fails
- File might be too large
- Check backend is accepting uploads
- Verify audio format is supported

## 📚 Next Steps

- [ ] Add real-time transcription status
- [ ] Add export/download features
- [ ] Add user authentication
- [ ] Add session search/filter
- [ ] Add dark mode
- [ ] Add detailed analytics

---

**Status:** Ready for development ✅
