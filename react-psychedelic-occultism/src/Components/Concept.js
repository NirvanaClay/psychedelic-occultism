import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import EntityLayout from './EntityLayout';
import EntityAssociationActions from './EntityAssociationActions';
import Associations from './Associations';
import AddToWebButton from './AddToWebButton';
import Definitions from './Definitions';
import Interpretations from './Interpretations';

import {
  EntityAssociationsProvider,
} from '../Context/EntityAssociationsContext';

import '../Styles/concept.scss';

const Concept = ({ user }) => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [concept, setConcept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchConcept = async () => {
      setLoading(true);
      setError(null);
      setConcept(null);
      setIsEditing(false);

      try {
        const response = await fetch(
          `http://localhost:3001/api/concepts/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch concept');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setConcept(data);
        }
      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          console.error('Error fetching concept:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchConcept();

    return () => controller.abort();
  }, [slug]);

  const creatorId =
    concept?.createdBy?._id || concept?.createdBy;

  const currentUserId = user?._id;

  const isOwner =
    Boolean(currentUserId && creatorId) &&
    String(currentUserId) === String(creatorId);

  // Temporarily allow all authenticated users to edit concepts.
  const canEdit = Boolean(currentUserId);

  const startEditing = () => {
    setEditName(concept.name);
    setEditSummary(concept.summary || '');
    setEditError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError(null);
  };

  const saveConcept = async () => {
    if (!editName.trim()) {
      setEditError('Concept name is required.');
      return;
    }

    setSaving(true);
    setEditError(null);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error(
          'You must be logged in to edit a concept.'
        );
      }

      const response = await fetch(
        `http://localhost:3001/api/concepts/${concept._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editName.trim(),
            summary: editSummary,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to update concept'
        );
      }

      setConcept(data);
      setIsEditing(false);

      if (data.slug !== slug) {
        navigate(`/concepts/${data.slug}`, {
          replace: true,
        });
      }
    } catch (err) {
      console.error('Error updating concept:', err);
      setEditError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading concept...</div>;
  if (error) return <div>{error}</div>;
  if (!concept) return <div>Concept not found.</div>;

  return (
    <main className="concept">
      <EntityAssociationsProvider
        refModel="Concept"
        refId={concept._id}
      >
        <div className="concept__layout">
          <EntityLayout
            refModel="Concept"
            isOwner={isOwner}
            leftAssociations={[
              'Concept',
              'Source',
              'Person',
            ]}
            rightAssociations={[
              'Writing',
              'Report',
              'Experience',
            ]}
          >
            <header className="concept__header">
              <span className="concept__eyebrow">
                Explore / Concept
              </span>

              {isEditing ? (
                <div className="concept__edit">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) =>
                      setEditName(e.target.value)
                    }
                    placeholder="Concept name"
                    disabled={saving}
                  />

                  <textarea
                    value={editSummary}
                    onChange={(e) =>
                      setEditSummary(e.target.value)
                    }
                    placeholder="Concept summary"
                    rows={4}
                    disabled={saving}
                  />

                  {editError && (
                    <p className="concept__edit-error">
                      {editError}
                    </p>
                  )}

                  <div className="concept__edit-actions">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={saveConcept}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1>{concept.name}</h1>

                  {concept.summary && (
                    <p className="concept__summary">
                      {concept.summary}
                    </p>
                  )}

                  <div className="concept__actions">
                    {canEdit && (
                      <button
                        type="button"
                        className="concept__edit-button"
                        onClick={startEditing}
                      >
                        Edit Concept
                      </button>
                    )}

                    <AddToWebButton
                      refModel="Concept"
                      refId={concept._id}
                    />
                  </div>

                  <EntityAssociationActions
                    refModel="Concept"
                    refId={concept._id}
                    name={concept.name}
                    isOwner={isOwner}
                  />
                </>
              )}
            </header>

            <div className="concept__content">
              <section className="concept__section">
                <Definitions
                  conceptId={concept._id}
                  user={user}
                />
              </section>

              <section className="concept__section">
                <Interpretations
                  refModel="Concept"
                  refId={concept._id}
                  user={user}
                />
              </section>
            </div>
          </EntityLayout>

          <section className="concept__section concept__section--associations">
            <Associations
              refModel="Concept"
              refId={concept._id}
              name={concept.name}
              isOwner={isOwner}
            />
          </section>
        </div>
      </EntityAssociationsProvider>
    </main>
  );
};

export default Concept;