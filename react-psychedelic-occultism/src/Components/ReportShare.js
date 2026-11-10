import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import '../Styles/reportShare.scss';

const ShareReport = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('Dream');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reportTypes = [
    'Dream',
    'Psychedelic',
    'Meditation',
    'Mystical',
    'Synchronicity',
    'Other',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('You must be logged in to share a report.');
      }

      const response = await fetch(
        'http://localhost:3001/api/reports',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            content,
            type,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to share report'
        );
      }

      navigate(`/reports/${data._id}`);
    } catch (error) {
      console.error('Error sharing report:', error);
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="share-report">
      <h1>Share Your Report</h1>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>

          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a descriptive title"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="type">Report Type</label>

          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {reportTypes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="content">Content</label>

          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Describe your experience..."
            rows="8"
            required
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Sharing...' : 'Share Report'}
        </button>
      </form>
    </div>
  );
};

export default ShareReport;
