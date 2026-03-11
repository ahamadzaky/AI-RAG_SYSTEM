import React from 'react';
import './TranscriptViewer.css';

export default function TranscriptViewer({ session, chunks, isLoading }) {
  if (isLoading) {
    return <div className="transcript-container">Loading transcript...</div>;
  }

  if (!session) {
    return <div className="transcript-container">No session selected</div>;
  }

  return (
    <div className="transcript-container">
      <h2>📝 Transcript Viewer</h2>

      <div className="session-header">
        <h3>{session.patientName}</h3>
        <p>{new Date(session.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}</p>
      </div>

      {session.isTranscribed ? (
        <>
          <div className="transcript-section">
            <h4>Full Transcript</h4>
            <div className="transcript-text">
              {session.transcript}
            </div>
          </div>

          {chunks && chunks.length > 0 && (
            <div className="chunks-section">
              <h4>📄 Chunks ({chunks.length})</h4>
              <div className="chunks-list">
                {chunks.map((chunk, index) => (
                  <div key={index} className="chunk-item">
                    <span className="chunk-number">{index + 1}</span>
                    <p>{chunk.chunkText}</p>
                    {chunk.embeddingGenerated && (
                      <span className="badge">✓ Embedded</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="transcript-stats">
            <p>Chunks: {session.chunksCount}</p>
            <p>Embeddings: {session.embeddingsGenerated ? '✓ Generated' : '✗ Pending'}</p>
          </div>
        </>
      ) : (
        <p className="pending">⏳ Waiting for transcription...</p>
      )}
    </div>
  );
}
