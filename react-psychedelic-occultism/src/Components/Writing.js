import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Associations from './Associations';
import '../Styles/writing.scss';

const Writing = ({ user }) => {
  const { id } = useParams();

  const [writing, setWriting] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWriting = async () => {
      try {
        const response = await fetch(
          `http://localhost:3001/api/writings/${id}`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch writing');
        }

        const data = await response.json();
        setWriting(data);
      } catch (err) {
        console.error('Error fetching writing:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWriting();
  }, [id]);

  if (loading) {
    return <div id="writing">Loading writing...</div>;
  }

  if (error) {
    return <div id="writing" className="error">{error}</div>;
  }

  if (!writing) {
    return <div id="writing">Writing not found.</div>;
  }

  return (
    <article id="writing">
      <Link to="/writings" className="back-link">
        ← All Writings
      </Link>

      <header className="writing-header">
        {writing.title && <h1>{writing.title}</h1>}

        <div className="writing-meta">
          <span>
            By {writing.createdBy?.username || 'Unknown author'}
          </span>

          <span>
            {new Date(writing.createdAt).toLocaleDateString()}
          </span>
        </div>
      </header>

      <div className="writing-content">
        {writing.content}
      </div>
      <Associations
        refModel="Writing"
        refId={writing._id}
        isOwner={
          !!user &&
          String(user._id) === String(writing.createdBy?._id)
        }
      />
    </article>
  );
};

export default Writing;

