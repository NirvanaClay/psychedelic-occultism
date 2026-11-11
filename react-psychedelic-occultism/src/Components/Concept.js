import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import Associations from './Associations';
import AddToWebButton from './AddToWebButton';
import Definitions from './Definitions';
import Interpretations from './Interpretations';
import EntityAssociations from './EntityAssociations';

import '../Styles/concept.scss';

const Concept = ({ user }) => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [concept, setConcept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [associationVersion, setAssociationVersion] = useState(0);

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
        setConcept(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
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

  // Check whether the logged-in user created this concept
  const creatorId =
    concept?.createdBy?._id || concept?.createdBy;

  const currentUserId =
    user?.userId || user?._id || user?.id;

  const canEdit =
    Boolean(currentUserId && creatorId) &&
    String(currentUserId) === String(creatorId);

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
        throw new Error('You must be logged in to edit a concept.');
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
        throw new Error(data.error || 'Failed to update concept');
      }

      setConcept(data);
      setIsEditing(false);

      // Navigate if the concept's slug changed
      if (data.slug !== slug) {
        navigate(`/concepts/${data.slug}`, { replace: true });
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
      <header className="concept__header">
        <span className="concept__eyebrow">
          Explore / Concept
        </span>

        {isEditing ? (
          <div className="concept__edit">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Concept name"
              disabled={saving}
            />

            <textarea
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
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
          </>
        )}
      </header>

      <div className="concept__content">
        <div className="concept__grid">
          <aside className="concept__column concept__column--left">
            <section className="concept__section">
              <Definitions
                conceptId={concept._id}
                user={user}
              />
            </section>

            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Concept"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>

          <div className="concept__column concept__column--center">
            <section className="concept__section">
              <Interpretations
                refModel="Concept"
                refId={concept._id}
                user={user}
              />
            </section>

            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Writing"
              limit={5}
              refreshKey={associationVersion}
            />
          </div>

          <aside className="concept__column concept__column--right">
            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Report"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Experience"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>
        </div>

        <section className="concept__section concept__section--associations">
          <Associations
            refModel="Concept"
            refId={concept._id}
            name={concept.name}
            isOwner={canEdit}
            onAssociationChange={() =>
              setAssociationVersion((version) => version + 1)
            }
          />
        </section>
      </div>
    </main>
  );
};

export default Concept;
