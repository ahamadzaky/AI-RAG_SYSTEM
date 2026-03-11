import React from 'react';
import './Home.css';
import AudioUploader from '../components/AudioUploader';
import SessionList from '../components/SessionList';
import { sessionAPI } from '../services/api';

export default function Home() {
  const [sessions, setSessions] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setIsLoading(true);
      const response = await sessionAPI.getSessions();
      setSessions(response.data.sessions);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setMessage('Error fetching sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = async (audioFile, patientName) => {
    try {
      setIsLoading(true);
      setMessage('Uploading...');

      await sessionAPI.uploadSession(audioFile, patientName);

      setMessage('✓ Session uploaded successfully!');
      fetchSessions();

      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Upload error:', error);
      setMessage('✗ Error uploading session: ' + error.response?.data?.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSession = (sessionId) => {
    // Navigate to session details page
    window.location.href = `/session/${sessionId}`;
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this session?')) {
      return;
    }

    try {
      setIsLoading(true);
      await sessionAPI.deleteSession(sessionId);
      setMessage('✓ Session deleted');
      fetchSessions();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Delete error:', error);
      setMessage('✗ Error deleting session');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="home-container">
      <div className="page-header">
        <h1>🧠 AI Therapy Session Analyzer</h1>
        <p>Upload, transcribe, and analyze therapy sessions with AI-powered insights</p>
      </div>

      {message && <div className="message">{message}</div>}

      <div className="content-grid">
        <div className="uploader-section">
          <AudioUploader onUpload={handleUpload} isLoading={isLoading} />
        </div>

        <div className="sessions-section">
          <SessionList
            sessions={sessions}
            onSelectSession={handleSelectSession}
            onDeleteSession={handleDeleteSession}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
