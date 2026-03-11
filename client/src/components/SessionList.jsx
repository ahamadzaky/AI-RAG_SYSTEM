import React from 'react';
import './SessionList.css';

export default function SessionList({ sessions, onSelectSession, onDeleteSession, isLoading }) {
  if (isLoading) {
    return <div className="sessions-container">Loading sessions...</div>;
  }

  if (!sessions || sessions.length === 0) {
    return (
      <div className="sessions-container">
        <p>No sessions yet. Upload an audio file to get started!</p>
      </div>
    );
  }

  return (
    <div className="sessions-container">
      <h2>📋 Sessions</h2>

      <div className="sessions-list">
        {sessions.map((session) => (
          <div key={session._id} className="session-card">
            <div className="session-info">
              <h3>{session.patientName}</h3>
              <p className="date">{new Date(session.createdAt).toLocaleDateString()}</p>
              <p className="status">
                {session.isTranscribed ? '✓ Transcribed' : '⏳ Pending Transcription'}
              </p>
              {session.embeddingsGenerated && (
                <p className="status">✓ Ready for Questions</p>
              )}
            </div>

            <div className="session-actions">
              <button
                className="btn-secondary"
                onClick={() => onSelectSession(session._id)}
              >
                View
              </button>
              <button
                className="btn-danger"
                onClick={() => onDeleteSession(session._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
