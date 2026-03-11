import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './SessionDetail.css';
import TranscriptViewer from '../components/TranscriptViewer';
import AskAIBox from '../components/AskAIBox';
import { sessionAPI, aiAPI } from '../services/api';

export default function SessionDetail() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = React.useState(null);
  const [chunks, setChunks] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [answer, setAnswer] = React.useState('');
  const [relevantChunks, setRelevantChunks] = React.useState([]);
  const [stage, setStage] = React.useState('loaded'); // loaded, chunking, embedding, ready

  React.useEffect(() => {
    fetchSessionDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const fetchSessionDetails = async () => {
    try {
      setIsLoading(true);
      const response = await sessionAPI.getSession(sessionId);
      setSession(response.data.session);
      setChunks(response.data.chunks || []);

      // Determine current stage
      if (response.data.session.embeddingsGenerated) {
        setStage('ready');
      } else if (response.data.session.chunksCount > 0) {
        setStage('embedding');
      } else if (response.data.session.isTranscribed) {
        setStage('chunking');
      } else {
        setStage('loaded');
      }
    } catch (error) {
      console.error('Error fetching session:', error);
      setMessage('Error loading session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTranscribe = async () => {
    try {
      setIsLoading(true);
      setMessage('Transcribing audio...');

      await sessionAPI.transcribeSession(sessionId);

      setMessage('✓ Transcription complete! Now chunking...');
      await handleChunk();
    } catch (error) {
      console.error('Transcription error:', error);
      setMessage('✗ Error transcribing: ' + error.response?.data?.error);
    }
  };

  const handleChunk = async () => {
    try {
      setIsLoading(true);
      setMessage('Creating text chunks...');

      await sessionAPI.chunkSession(sessionId);

      setMessage('✓ Chunking complete! Generating embeddings...');
      await handleEmbed();
    } catch (error) {
      console.error('Chunking error:', error);
      setMessage('✗ Error chunking: ' + error.response?.data?.error);
    }
  };

  const handleEmbed = async () => {
    try {
      setIsLoading(true);
      setMessage('Generating embeddings...');

      await sessionAPI.embedSession(sessionId);

      setMessage('✓ Ready! You can now ask questions.');
      setStage('ready');
      fetchSessionDetails();
    } catch (error) {
      console.error('Embedding error:', error);
      setMessage('✗ Error embedding: ' + error.response?.data?.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskQuestion = async (question) => {
    try {
      setIsLoading(true);
      setMessage('Thinking...');

      const response = await aiAPI.askQuestion(sessionId, question);

      setAnswer(response.data.answer);
      setRelevantChunks(response.data.relevantChunks);
      setMessage('');
    } catch (error) {
      console.error('Error asking question:', error);
      setMessage('✗ Error: ' + error.response?.data?.error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) {
    return <div className="session-detail">Loading...</div>;
  }

  return (
    <div className="session-detail">
      <button className="btn-back" onClick={() => navigate('/')}>
        ← Back to Sessions
      </button>

      {message && <div className="message">{message}</div>}

      <div className="progress-bar">
        <div className={`stage ${stage === 'loaded' ? 'active' : ''}`}>
          1. Loaded
        </div>
        <div className={`stage ${stage === 'chunking' ? 'active' : stage === 'embedding' || stage === 'ready' ? 'done' : ''}`}>
          2. Chunk Text
        </div>
        <div className={`stage ${stage === 'embedding' ? 'active' : stage === 'ready' ? 'done' : ''}`}>
          3. Embed
        </div>
        <div className={`stage ${stage === 'ready' ? 'active' : ''}`}>4. Ready</div>
      </div>

      <div className="session-grid">
        <div className="left-panel">
          <TranscriptViewer session={session} chunks={chunks} isLoading={isLoading} />

          {stage === 'loaded' && (
            <button className="btn-primary" onClick={handleTranscribe} disabled={isLoading}>
              Step 1: Transcribe Audio
            </button>
          )}
          {stage === 'chunking' && (
            <button className="btn-primary" onClick={handleChunk} disabled={isLoading}>
              Step 2: Chunk Text
            </button>
          )}
          {stage === 'embedding' && (
            <button className="btn-primary" onClick={handleEmbed} disabled={isLoading}>
              Step 3: Generate Embeddings
            </button>
          )}
        </div>

        <div className="right-panel">
          {stage === 'ready' ? (
            <AskAIBox
              onAsk={handleAskQuestion}
              isLoading={isLoading}
              answer={answer}
              relevantChunks={relevantChunks}
            />
          ) : (
            <div className="placeholder">
              <p>Complete all processing steps to ask questions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
