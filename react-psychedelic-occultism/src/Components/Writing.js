import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';

import EntityLayout from './EntityLayout';
import EntityAssociationActions from './EntityAssociationActions';
import AddToWebButton from './AddToWebButton';
import Associations from './Associations';

import {
  EntityAssociationsProvider,
} from '../Context/EntityAssociationsContext';

import '../Styles/writing.scss';

const Writing = ({ user }) => {
  const { id } = useParams();
  const location = useLocation();

  const associationWarning =
    location.state?.associationWarning;

  const [writing, setWriting] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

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
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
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
    return (
      <div id="writing" className="error">
        {error}
      </div>
    );
  }

  if (!writing) {
    return <div id="writing">Writing not found.</div>;
  }

  const isOwner =
    !!user &&
    String(user._id) ===
      String(writing.createdBy?._id || writing.createdBy);

  const writingName =
    writing.title?.trim() ||
    writing.content?.trim().slice(0, 80) ||
    'Untitled Writing';

  return (
    <article id="writing">
      <EntityAssociationsProvider
        refModel="Writing"
        refId={writing._id}
      >
        <div className="writing-layout">

          <EntityLayout
            refModel="Writing"
            isOwner={isOwner}
          >
            <Link to="/writings" className="back-link">
              ← All Writings
            </Link>

            <section className="writing-section writing-section--content">

              <header className="writing-header">
                {writing.title && (
                  <h1>{writing.title}</h1>
                )}

                <div className="writing-meta">
                  <span>
                    By {writing.createdBy?.username || 'Unknown author'}
                  </span>

                  {writing.createdAt && (
                    <span>
                      {new Date(
                        writing.createdAt
                      ).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </header>

              <div className="writing-content">
                {writing.content}
              </div>

              <footer className="writing-footer">
                <div className="writing-actions">
                  <AddToWebButton
                    refModel="Writing"
                    refId={writing._id}
                  />
                </div>

                <EntityAssociationActions
                  refModel="Writing"
                  refId={writing._id}
                  name={writingName}
                  isOwner={isOwner}
                />
              </footer>

            </section>

            {associationWarning && (
              <p
                className="association-warning"
                role="alert"
              >
                {associationWarning}
              </p>
            )}

          </EntityLayout>

          <section className="writing-section writing-section--associations">
            <Associations
              refModel="Writing"
              refId={writing._id}
              name={writingName}
              isOwner={isOwner}
            />
          </section>

        </div>
      </EntityAssociationsProvider>
    </article>
  );
};

export default Writing;