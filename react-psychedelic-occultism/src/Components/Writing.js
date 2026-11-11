import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';

import Associations from './Associations';
import AddToWebButton from './AddToWebButton';
import ContentEntities from './ContentEntities';
import EntityAssociations from './EntityAssociations';

import '../Styles/writing.scss';

const Writing = ({ user }) => {
  const { id } = useParams();
  const location = useLocation();

  const associationWarning = location.state?.associationWarning;

  const [writing, setWriting] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [associationVersion, setAssociationVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchWriting = async () => {
      setLoading(true);
      setError('');
      setWriting(null);

      try {
        const response = await fetch(
          `http://localhost:3001/api/writings/${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch writing');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setWriting(data);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching writing:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchWriting();

    return () => controller.abort();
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

  const isOwner =
    !!user &&
    String(user._id) ===
      String(writing.createdBy?._id || writing.createdBy);

  const handleAssociationChange = () => {
    setAssociationVersion((version) => version + 1);
  };

  return (
    <article id="writing">
      <Link to="/writings" className="back-link">
        ← All Writings
      </Link>

      <header className="writing-header">
        <span className="writing-eyebrow">
          Explore / Writing
        </span>

        {writing.title && <h1>{writing.title}</h1>}

        <div className="writing-meta">
          <span>
            By {writing.createdBy?.username || 'Unknown author'}
          </span>

          {writing.createdAt && (
            <span>
              {new Date(writing.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="writing-actions">
          <AddToWebButton
            refModel="Writing"
            refId={writing._id}
          />
        </div>
      </header>

      {associationWarning && (
        <p className="association-warning" role="alert">
          {associationWarning}
        </p>
      )}

      <div className="writing-layout">
        <div className="writing-grid">
          <aside className="writing-column writing-column--left">
            <EntityAssociations
              refModel="Writing"
              refId={writing._id}
              type="Concept"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Writing"
              refId={writing._id}
              type="Experience"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>

          <div className="writing-column writing-column--center">
            <section className="writing-section writing-section--content">
              <div className="writing-content">
                {writing.content}
              </div>
            </section>
          </div>

          <aside className="writing-column writing-column--right">
            <EntityAssociations
              refModel="Writing"
              refId={writing._id}
              type="Source"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Writing"
              refId={writing._id}
              type="Person"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Writing"
              refId={writing._id}
              type="Report"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>
        </div>

        <section className="writing-section writing-section--associations">
          <ContentEntities
            refModel="Writing"
            refId={writing._id}
            isOwner={isOwner}
            onAssociationChange={handleAssociationChange}
          />
        </section>

        <section className="writing-section writing-section--associations">
          <Associations
            refModel="Writing"
            refId={writing._id}
            isOwner={isOwner}
            refreshKey={associationVersion}
          />
        </section>
      </div>
    </article>
  );
};

export default Writing;
