import React from 'react';
import './AskAIBox.css';

export default function AskAIBox({ onAsk, isLoading, answer, relevantChunks }) {
  const [question, setQuestion] = React.useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!question.trim()) {
      alert('Please enter a question');
      return;
    }

    onAsk(question);
    setQuestion('');
  };

  return (
    <div className="ask-box-container">
      <h2>🤖 Ask AI About the Session</h2>

      <form onSubmit={handleSubmit} className="ask-form">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about the therapy session..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Thinking...' : 'Ask'}
        </button>
      </form>

      {answer && (
        <div className="answer-container">
          <h3>💬 Answer</h3>
          <p className="answer-text">{answer}</p>

          {relevantChunks && relevantChunks.length > 0 && (
            <div className="relevant-chunks">
              <h4>📌 Relevant Context</h4>
              {relevantChunks.map((chunk, index) => (
                <div key={index} className="chunk">
                  <p className="chunk-text">{chunk.text}</p>
                  <p className="similarity">Similarity: {chunk.similarity}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
