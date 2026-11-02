import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../Styles/writings.scss';

const Writings = () => {
  const [writings, setWritings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWritings = async () => {
      try {
        const response = await fetch(
          'http://localhost:3001/api/writings/all'
        );

        if (!response.ok) {
          throw new Error('Failed to fetch writings');
        }

        const data = await response.json();
        setWritings(data);
      } catch (err) {
        console.error('Error fetching writings:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWritings();
  }, []);

  return (
    <div id="writings">
      <div className="writings-header">
        <h1>Writings</h1>
        <Link to="/writings/create" className="create-link">
          Create Writing
        </Link>
      </div>

      {loading && <p>Loading writings...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && writings.length === 0 && (
        <p>No writings have been published yet.</p>
      )}

      <div className="writings-list">
        {writings.map((writing) => (
          <Link
            to={`/writings/${writing._id}`}
            className="writing-preview"
            key={writing._id}
          >
            <h2>{writing.title}</h2>

            <p className="writing-excerpt">
              {writing.content.length > 220
                ? `${writing.content.slice(0, 220)}...`
                : writing.content}
            </p>

            <div className="writing-meta">
              <span>
                {writing.createdBy?.username || 'Unknown author'}
              </span>

              <span>
                {new Date(writing.createdAt).toLocaleDateString()}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Writings;
