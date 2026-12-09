
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import AddToWebButton from './AddToWebButton';
import QuoteSlider from './QuoteSlider';
import Associations from './Associations';
import AddQuote from './AddQuote';
import QuoteList from './QuoteList';
import EntitySearch from './EntitySearch';
import EntityLayout from './EntityLayout';
import EntityAssociationActions from './EntityAssociationActions';

import { EntityAssociationsProvider } from '../Context/EntityAssociationsContext';

import '../Styles/source.scss';


const API_URL = 'http://localhost:3001/api';

const sourceTypes = [
  'Book',
  'Sacred Text',
  'Article',
  'Website',
  'Talk',
  'Podcast',
  'Video',
  'Other',
];

const formatEntityName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const Source = ({ user }) => {
  const { id: sourceId } = useParams();

  const [source, setSource] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showAuthorSearch, setShowAuthorSearch] = useState(false);
  const [savingAuthor, setSavingAuthor] = useState(false);
  const [authorError, setAuthorError] = useState('');

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [capitalizationChoice, setCapitalizationChoice] =
    useState('suggested');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    if (!sourceId) return;

    const controller = new AbortController();

    const fetchSourceDetails = async () => {
      setLoading(true);
      setError(null);
      setSource(null);
      setIsEditing(false);

      try {
        const [sourceResponse, quotesResponse] = await Promise.all([
          fetch(`${API_URL}/sources/${sourceId}`, {
            signal: controller.signal,
          }),
          fetch(`${API_URL}/sources/${sourceId}/quotes`, {
            signal: controller.signal,
          }),
        ]);

        if (!sourceResponse.ok || !quotesResponse.ok) {
          throw new Error(
            !sourceResponse.ok
              ? 'Failed to fetch source data.'
              : 'Failed to fetch quotes.'
          );
        }

        const sourceData = await sourceResponse.json();
        const quotesData = await quotesResponse.json();

        if (!controller.signal.aborted) {
          setSource(sourceData);
          setQuotes(quotesData);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching source details:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSourceDetails();

    return () => controller.abort();
  }, [sourceId]);

  const creatorId =
    source?.createdBy?._id || source?.createdBy;

  const currentUserId = user?._id;

  const canEdit =
    Boolean(currentUserId && creatorId) &&
    String(currentUserId) === String(creatorId);

  const suggestedTitle = formatEntityName(editTitle);

  const showCapitalizationChoice =
    Boolean(editTitle.trim()) &&
    suggestedTitle !== editTitle.trim();

  const finalTitle =
    showCapitalizationChoice &&
    capitalizationChoice === 'suggested'
      ? suggestedTitle
      : editTitle.trim();

  const startEditing = () => {
    setEditTitle(source.title);
    setEditType(source.type);
    setEditDescription(source.description || '');
    setCapitalizationChoice('suggested');
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError('');
  };

  const saveSource = async () => {
    if (!editTitle.trim()) {
      setEditError('Source title is required.');
      return;
    }

    if (!editType) {
      setEditError('Source type is required.');
      return;
    }

    setSaving(true);
    setEditError('');

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('You must be logged in to edit a source.');
      }

      const response = await fetch(
        `${API_URL}/sources/${sourceId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: finalTitle,
            type: editType,
            description: editDescription.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to update source.'
        );
      }

      // Refresh populated people after saving.
      const updatedResponse = await fetch(
        `${API_URL}/sources/${sourceId}`
      );

      if (!updatedResponse.ok) {
        throw new Error('Failed to refresh source details.');
      }

      const updatedSource = await updatedResponse.json();

      setSource(updatedSource);
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating source:', err);
      setEditError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuoteAdded = (newQuote) => {
    setQuotes((previousQuotes) => [...previousQuotes, newQuote]);
  };

  const handleAddAuthor = async (entity) => {
    if (
      entity.refModel !== 'Person' ||
      savingAuthor ||
      !canEdit
    ) {
      return;
    }

    setAuthorError('');

    const existingIds = (source.people || []).map((person) =>
      String(person._id || person)
    );

    const newPersonId = String(entity.refId);

    if (existingIds.includes(newPersonId)) {
      setAuthorError(
        'This person is already associated with the source.'
      );
      return;
    }

    setSavingAuthor(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('You must be logged in to add an author.');
      }

      const response = await fetch(
        `${API_URL}/sources/${sourceId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            people: [...existingIds, newPersonId],
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to add author.');
      }

      const updatedResponse = await fetch(
        `${API_URL}/sources/${sourceId}`
      );

      if (!updatedResponse.ok) {
        throw new Error('Failed to refresh source details.');
      }

      const updatedSource = await updatedResponse.json();

      setSource(updatedSource);
      setShowAuthorSearch(false);
    } catch (err) {
      console.error('Error adding author:', err);
      setAuthorError(err.message);
    } finally {
      setSavingAuthor(false);
    }
  };

  if (loading) {
    return <div id="source">Loading source...</div>;
  }

  if (error) {
    return <div id="source">Error: {error}</div>;
  }

  if (!source) {
    return <div id="source">Source not found.</div>;
  }

  const isBook = source.type === 'Book';

  return (
    <article id="source">
      <header className="source-header">
        <span className="source-eyebrow">
          Explore / Source
        </span>

        {isEditing ? (
          <div className="source-edit">
            <div className="source-edit__field">
              <label htmlFor="source-edit-title">
                Title
              </label>

              <input
                id="source-edit-title"
                type="text"
                value={editTitle}
                onChange={(e) => {
                  setEditTitle(e.target.value);
                  setCapitalizationChoice('suggested');
                  setEditError('');
                }}
                disabled={saving}
              />
            </div>

            {showCapitalizationChoice && (
              <div className="source-edit__capitalization">
                <p>
                  Did you mean{' '}
                  <strong>{suggestedTitle}</strong>, or is
                  your original capitalization intentional?
                </p>

                <label>
                  <input
                    type="radio"
                    name="source-capitalization"
                    checked={
                      capitalizationChoice === 'suggested'
                    }
                    onChange={() =>
                      setCapitalizationChoice('suggested')
                    }
                    disabled={saving}
                  />
                  <span>
                    Use suggested capitalization:{' '}
                    <strong>{suggestedTitle}</strong>
                  </span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="source-capitalization"
                    checked={
                      capitalizationChoice === 'original'
                    }
                    onChange={() =>
                      setCapitalizationChoice('original')
                    }
                    disabled={saving}
                  />
                  <span>
                    Keep my capitalization:{' '}
                    <strong>{editTitle.trim()}</strong>
                  </span>
                </label>
              </div>
            )}

            <div className="source-edit__field">
              <label htmlFor="source-edit-type">
                Source Type
              </label>

              <select
                id="source-edit-type"
                value={editType}
                onChange={(e) => setEditType(e.target.value)}
                disabled={saving}
              >
                {sourceTypes.map((sourceType) => (
                  <option
                    key={sourceType}
                    value={sourceType}
                  >
                    {sourceType}
                  </option>
                ))}
              </select>
            </div>

            <div className="source-edit__field">
              <label htmlFor="source-edit-description">
                Description
              </label>

              <textarea
                id="source-edit-description"
                value={editDescription}
                onChange={(e) =>
                  setEditDescription(e.target.value)
                }
                rows={5}
                disabled={saving}
              />
            </div>

            {editError && (
              <p className="source-edit__error" role="alert">
                {editError}
              </p>
            )}

            <div className="source-edit__actions">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveSource}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1>{source.title}</h1>

            <div className="source-meta">
              <span>{source.type}</span>
            </div>

            {canEdit && (
              <button
                type="button"
                className="source-edit-button"
                onClick={startEditing}
              >
                Edit Source
              </button>
            )}
          </>
        )}

        <div className="source-authors">
          <h2>{isBook ? 'Author' : 'People'}</h2>

          {source.people?.length > 0 ? (
            <p>
              {source.people.map((person, index) => (
                <React.Fragment key={person._id}>
                  {index > 0 && ', '}
                  <Link to={`/people/${person.slug}`}>
                    {person.name}
                  </Link>
                </React.Fragment>
              ))}
            </p>
          ) : (
            <p>
              No {isBook ? 'author' : 'people'} added yet.
            </p>
          )}

          {canEdit && (
            !showAuthorSearch ? (
              <button
                type="button"
                onClick={() => {
                  setAuthorError('');
                  setShowAuthorSearch(true);
                }}
              >
                + Add {isBook ? 'Author' : 'Person'}
              </button>
            ) : (
              <div className="source-author-search">
                <h3>
                  Find {isBook ? 'an Author' : 'a Person'}
                </h3>

                <EntitySearch
                  fixedType="Person"
                  onSelect={handleAddAuthor}
                />

                {savingAuthor && <p>Saving...</p>}

                <button
                  type="button"
                  onClick={() => {
                    setShowAuthorSearch(false);
                    setAuthorError('');
                  }}
                  disabled={savingAuthor}
                >
                  Cancel
                </button>
              </div>
            )
          )}

          {authorError && (
            <p
              role="alert"
              className="source-author-error"
            >
              {authorError}
            </p>
          )}
        </div>
      </header>


      <EntityAssociationsProvider
        refModel="Source"
        refId={source._id}
      >
        <div className="source-layout">
          <EntityAssociationActions
            refModel="Source"
            refId={source._id}
            name={source.title}
            isOwner={canEdit}
          />

          <EntityLayout
            refModel="Source"
            isOwner={canEdit}
          >
            <section className="source-section source-section--details">
              {source.image && (
                <img
                  className="source-image"
                  src={source.image}
                  alt={source.title}
                />
              )}

              {source.description && (
                <p className="source-description">
                  {source.description}
                </p>
              )}

              <AddToWebButton
                refModel="Source"
                refId={source._id}
              />
            </section>

            <section className="source-section source-section--quotes">
              <h2>Quotes</h2>

              <QuoteSlider
                quotes={quotes}
                showSource={false}
              />

              <QuoteList
                quotes={quotes}
                showSource={false}
              />

              <AddQuote
                sourceId={sourceId}
                onQuoteAdded={handleQuoteAdded}
              />
            </section>
          </EntityLayout>

          <section className="source-section source-section--associations">
            <Associations
              refModel="Source"
              refId={source._id}
              name={source.title}
              isOwner={canEdit}
            />
          </section>
        </div>
      </EntityAssociationsProvider>

    </article>
  );
};

export default Source;
