import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../Styles/createWriting.scss';

const CreateWriting = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to create a writing.');
        return;
      }

      const response = await fetch(
        'http://localhost:3001/api/writings',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            content,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please log in again.');
        }

        throw new Error(data.error || 'Failed to create writing.');
      }

      navigate(`/writings/${data._id}`);
    } catch (err) {
      console.error('Error creating writing:', err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="create-writing">
      <Link to="/writings" className="back-link">
        ← All Writings
      </Link>

      <h1>Create Writing</h1>

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="writing-title">Title (optional)</label>
          <input
            id="writing-title"
            type="text"
            placeholder="Give your writing a title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="writing-content">Content</label>
          <textarea
            id="writing-content"
            placeholder="Write your thoughts..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={14}
          />
        </div>

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <Link to="/writings" className="cancel-link">
            Cancel
          </Link>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Publishing...' : 'Publish Writing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateWriting;
