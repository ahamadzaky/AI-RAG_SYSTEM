import React from 'react';
import './AudioUploader.css';

export default function AudioUploader({ onUpload, isLoading }) {
  const [patientName, setPatientName] = React.useState('');
  const [audioFile, setAudioFile] = React.useState(null);

  const handleFileChange = (e) => {
    setAudioFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!audioFile) {
      alert('Please select an audio file');
      return;
    }

    if (!patientName.trim()) {
      alert('Please enter patient name');
      return;
    }

    onUpload(audioFile, patientName);
    setAudioFile(null);
    setPatientName('');
  };

  return (
    <div className="uploader-container">
      <h2>📤 Upload Therapy Session</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="patientName">Patient Name:</label>
          <input
            id="patientName"
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Enter patient name"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="audioFile">Audio File (mp3, wav, m4a):</label>
          <input
            id="audioFile"
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            disabled={isLoading}
          />
          {audioFile && <p className="file-selected">✓ {audioFile.name}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Uploading...' : 'Upload Session'}
        </button>
      </form>
    </div>
  );
}
