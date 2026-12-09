import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPen } from '@fortawesome/free-solid-svg-icons';

import Associations from './Associations';
import Interpretations from './Interpretations';
import EntityLayout from './EntityLayout';
import EntityAssociationActions from './EntityAssociationActions';
import AddToWebButton from './AddToWebButton';

import { EntityAssociationsProvider } from '../Context/EntityAssociationsContext';
import { getEntityLabel } from '../config/entityLabels';

import '../Styles/experience.scss';

const Experience = ({ user }) => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editing, setEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedSummary, setEditedSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchExperience = async () => {
      setLoading(true);
      setError(null);
      setExperience(null);
      setEditing(false);
      setEditError('');

      try {
        const response = await fetch(
          `http://localhost:3001/api/experiences/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            'Failed to fetch experiential element'
          );
        }

        const data = await response.json();
        setExperience(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(
            'Error fetching experiential element:',
            err
          );
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchExperience();

    return () => controller.abort();
  }, [slug]);

  const handleStartEdit = () => {
    setEditedName(experience.name);
    setEditedSummary(experience.summary || '');
    setEditError('');
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!editedName.trim()) {
      setEditError('Name is required.');
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setEditError(
        'You must be logged in to edit an experiential element.'
      );
      return;
    }

    setSaving(true);
    setEditError('');

    try {
        const response = await fetch(
          `http://localhost:3001/api/experiences/${experience._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editedName.trim(),
            summary: editedSummary.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          'Failed to update experiential element.'
        );
      }

      setExperience((current) => ({
        ...current,
        name: data.name,
        summary: data.summary,
        slug: data.slug,
        updatedAt: data.updatedAt,
      }));

      setEditing(false);

      if (data.slug && data.slug !== slug) {
        navigate(
          `/experiences/${data.slug}`,
          { replace: true }
        );
      }
    } catch (err) {
      setEditError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div>Loading experiential element...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!experience) {
    return <div>Experiential element not found.</div>;
  }

  const isOwner = Boolean(
    user?._id &&
    String(user._id) ===
      String(
        experience.createdBy?._id ||
        experience.createdBy
      )
  );

  const canEdit = Boolean(user?._id);
  console.log('Experience user:', user);
  console.log('Experience canEdit:', canEdit);

  return (
    <main className="experience">
      <EntityAssociationsProvider
        refModel="Experience"
        refId={experience._id}
      >
        <div className="experience__layout">
          <EntityLayout
            refModel="Experience"
            isOwner={isOwner}
          >
            <Link
              to="/experiences"
              className="experience__back"
            >
              ← Back to {getEntityLabel('Experience', true)}
            </Link>

            <section className="experience__section experience__section--content">
              {editing ? (
                <form
                  className="experience__edit-form"
                  onSubmit={handleSave}
                >
                  <div className="experience__edit-field">
                    <label htmlFor="experience-name">
                      Name
                    </label>

                    <input
                      id="experience-name"
                      type="text"
                      value={editedName}
                      onChange={(e) =>
                        setEditedName(e.target.value)
                      }
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className="experience__edit-field">
                    <label htmlFor="experience-summary">
                      Summary
                    </label>

                    <textarea
                      id="experience-summary"
                      value={editedSummary}
                      onChange={(e) =>
                        setEditedSummary(e.target.value)
                      }
                      disabled={saving}
                      rows={6}
                    />
                  </div>

                  {editError && (
                    <p
                      className="experience__edit-error"
                      role="alert"
                    >
                      {editError}
                    </p>
                  )}

                  <div className="experience__edit-actions">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <header className="experience__header">
                    <span className="experience__eyebrow">
                      {getEntityLabel('Experience')}
                    </span>

                    <div className="experience__title">
                      <h1>{experience.name}</h1>

                      {canEdit && (
                        <button
                          type="button"
                          className="experience__edit-button"
                          onClick={handleStartEdit}
                          title="Edit experiential element"
                          aria-label="Edit experiential element"
                        >
                          <FontAwesomeIcon icon={faPen} />
                        </button>
                      )}
                    </div>

                    {experience.summary && (
                      <p className="experience__summary">
                        {experience.summary}
                      </p>
                    )}
                  </header>

                  <div className="experience__actions">
                    <AddToWebButton
                      refModel="Experience"
                      refId={experience._id}
                      name={experience.name}
                    />

                    <EntityAssociationActions
                      refModel="Experience"
                      refId={experience._id}
                      name={experience.name}
                    />

                    {canEdit && (
                      <button
                        type="button"
                        className="experience__edit-button"
                        onClick={handleStartEdit}
                        title="Edit experiential element"
                        aria-label="Edit experiential element"
                      >
                        <FontAwesomeIcon icon={faPen} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </section>

            <section className="experience__section">
              <Interpretations
                refModel="Experience"
                refId={experience._id}
                user={user}
              />
            </section>
          </EntityLayout>

          <section className="experience__section experience__section--associations">
            <Associations
              refModel="Experience"
              refId={experience._id}
              name={experience.name}
              isOwner={isOwner}
            />
          </section>
        </div>
      </EntityAssociationsProvider>
    </main>
  );
};

export default Experience;
