
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import '../Styles/definitions.scss';

const API_URL = 'http://localhost:3001/api';

const Definitions = ({ conceptId, user }) => {
  const [definitions, setDefinitions] = useState([]);
  const [selections, setSelections] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  const userId = user?._id;

  // Handle both populated Definition objects and plain IDs.
  const getDefinitionId = (selection) => {
    const refId = selection.entity?.refId;

    return typeof refId === 'object' ? refId?._id : refId;
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchDefinitions = async () => {
      setLoading(true);
      setError(null);
      setDefinitions([]);
      setSelections([]);

      try {
        const requests = [
          fetch(`${API_URL}/definitions/concept/${conceptId}`, {
            signal: controller.signal,
          }),
        ];

        if (userId) {
          requests.push(
            fetch(
              `${API_URL}/selections/user/${userId}?type=Definition&subjectId=${conceptId}`,
              { signal: controller.signal }
            )
          );
        }

        const responses = await Promise.all(requests);

        if (responses.some((response) => !response.ok)) {
          throw new Error('Failed to load definitions');
        }

        const data = await Promise.all(
          responses.map((response) => response.json())
        );

        if (controller.signal.aborted) return;

        setDefinitions(data[0]);
        setSelections(data[1] || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error loading definitions:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDefinitions();

    return () => controller.abort();
  }, [conceptId, userId]);

  const authenticatedRequest = async (path, options = {}) => {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('You must be logged in');
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Request failed');
    }

    return data;
  };

  const createDefinition = async (e) => {
    e.preventDefault();

    if (!content.trim() || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const definition = await authenticatedRequest('/definitions', {
        method: 'POST',
        body: JSON.stringify({
          conceptId,
          content: content.trim(),
        }),
      });

      setDefinitions((current) => [definition, ...current]);
      setContent('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectDefinition = async (definitionId) => {
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      const selection = await authenticatedRequest(
        '/selections/definition',
        {
          method: 'POST',
          body: JSON.stringify({ definitionId }),
        }
      );

      setSelections((current) => [
        ...current.filter(
          (existing) => getDefinitionId(existing) !== definitionId
        ),
        selection,
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deselectDefinition = async (definitionId) => {
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      await authenticatedRequest(
        `/selections/definition/${definitionId}`,
        { method: 'DELETE' }
      );

      setSelections((current) =>
        current.filter(
          (selection) => getDefinitionId(selection) !== definitionId
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const makePrimary = async (definitionId) => {
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      const updated = await authenticatedRequest(
        `/selections/definition/${definitionId}/primary`,
        { method: 'PUT' }
      );

      setSelections((current) =>
        current.map((selection) => ({
          ...selection,
          isPrimary:
            getDefinitionId(selection) === definitionId
              ? updated.isPrimary
              : false,
        }))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const removePrimary = async (definitionId) => {
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      await authenticatedRequest(
        `/selections/definition/${definitionId}/primary`,
        { method: 'DELETE' }
      );

      setSelections((current) =>
        current.map((selection) =>
          getDefinitionId(selection) === definitionId
            ? { ...selection, isPrimary: false }
            : selection
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const startEditing = (definition) => {
    setEditingId(definition._id);
    setEditContent(definition.content);
    setError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditContent('');
  };

  const saveDefinition = async (definitionId) => {
    if (!editContent.trim() || busy) return;

    setBusy(true);
    setError(null);

    try {
      const updated = await authenticatedRequest(
        `/definitions/${definitionId}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            content: editContent.trim(),
          }),
        }
      );

      setDefinitions((current) =>
        current.map((definition) =>
          definition._id === definitionId ? updated : definition
        )
      );

      cancelEditing();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteDefinition = async (definitionId) => {
    const confirmed = window.confirm(
      'Delete this Definition? Other users who selected it will also lose that selection.'
    );

    if (!confirmed || busy) return;

    setBusy(true);
    setError(null);

    try {
      await authenticatedRequest(
        `/definitions/${definitionId}`,
        { method: 'DELETE' }
      );

      setDefinitions((current) =>
        current.filter((definition) => definition._id !== definitionId)
      );

      setSelections((current) =>
        current.filter(
          (selection) => getDefinitionId(selection) !== definitionId
        )
      );

      if (editingId === definitionId) {
        cancelEditing();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const getSelection = (definitionId) =>
    selections.find(
      (selection) => getDefinitionId(selection) === definitionId
    );

  const sortedDefinitions = [...definitions].sort((a, b) => {
    const aPrimary = getSelection(a._id)?.isPrimary ? 1 : 0;
    const bPrimary = getSelection(b._id)?.isPrimary ? 1 : 0;

    return bPrimary - aPrimary;
  });

  return (
    <section className="definitions">
      <h2>Definitions</h2>

      {error && (
        <p className="definitions__error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading definitions...</p>
      ) : definitions.length === 0 ? (
        <p>No definitions have been contributed yet.</p>
      ) : (
        <div className="definitions__list">
          {sortedDefinitions.map((definition) => {
            const selection = getSelection(definition._id);
            const isSelected = !!selection;
            const isPrimary = !!selection?.isPrimary;

            const authorId =
              typeof definition.createdBy === 'object'
                ? definition.createdBy?._id
                : definition.createdBy;

            const isAuthor =
              !!userId && String(authorId) === String(userId);

            const isEditing = editingId === definition._id;

            return (
              <article
                key={definition._id}
                className={`definitions__item ${
                  isPrimary ? 'definitions__item--primary' : ''
                }`}
              >
                {isPrimary && (
                  <span className="definitions__primary">
                    Your primary definition
                  </span>
                )}

                {isEditing ? (
                  <div className="definitions__edit">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                    />

                    <div className="definitions__actions">
                      <button
                        disabled={busy || !editContent.trim()}
                        onClick={() => saveDefinition(definition._id)}
                      >
                        Save
                      </button>

                      <button
                        disabled={busy}
                        onClick={cancelEditing}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p>{definition.content}</p>
                )}

                <div className="definitions__meta">
                  <span>
                    By{' '}
                    {definition.createdBy?._id ? (
                      <Link to={`/users/${definition.createdBy._id}`}>
                        {definition.createdBy.username}
                      </Link>
                    ) : (
                      definition.createdBy?.username || 'Unknown'
                    )}
                  </span>
                </div>

                {userId && (
                  <div className="definitions__actions">
                    {!isSelected ? (
                      <button
                        disabled={busy}
                        onClick={() => selectDefinition(definition._id)}
                      >
                        Select
                      </button>
                    ) : (
                      <>
                        <button
                          disabled={busy}
                          onClick={() => deselectDefinition(definition._id)}
                        >
                          Deselect
                        </button>

                        {isPrimary ? (
                          <button
                            disabled={busy}
                            onClick={() => removePrimary(definition._id)}
                          >
                            Remove primary
                          </button>
                        ) : (
                          <button
                            disabled={busy}
                            onClick={() => makePrimary(definition._id)}
                          >
                            Make primary
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}

                {isAuthor && !isEditing && (
                  <div className="definitions__actions definitions__author-actions">
                    <button
                      disabled={busy}
                      onClick={() => startEditing(definition)}
                    >
                      Edit
                    </button>

                    <button
                      disabled={busy}
                      onClick={() => deleteDefinition(definition._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {userId && (
        <form
          className="definitions__form"
          onSubmit={createDefinition}
        >
          <h3>Contribute a definition</h3>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="How would you define this concept?"
            rows={4}
            required
          />

          <button
            type="submit"
            disabled={submitting || !content.trim()}
          >
            {submitting ? 'Submitting...' : 'Add definition'}
          </button>
        </form>
      )}
    </section>
  );
};

export default Definitions;
