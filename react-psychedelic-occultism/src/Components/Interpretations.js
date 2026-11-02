
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../Styles/interpretations.scss';

const API_URL = 'http://localhost:3001/api';

const Interpretations = ({ refModel, refId, user }) => {
  const [interpretations, setInterpretations] = useState([]);
  const [selections, setSelections] = useState([]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const userId = user?._id;

  const selectedInterpretationId = (selection) => {
    const value = selection.entity?.refId;
    return String(typeof value === 'object' ? value?._id : value);
  };

  useEffect(() => {
    if (!refModel || !refId) return;

    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const requests = [
          fetch(
            `${API_URL}/interpretations/subject/${encodeURIComponent(refModel)}/${refId}`,
            { signal: controller.signal }
          ),
        ];

        if (userId) {
          requests.push(
            fetch(
              `${API_URL}/selections/user/${userId}?type=Interpretation&subjectId=${refId}`,
              { signal: controller.signal }
            )
          );
        }

        const responses = await Promise.all(requests);

        if (responses.some((response) => !response.ok)) {
          throw new Error('Failed to load interpretations');
        }

        const data = await Promise.all(
          responses.map((response) => response.json())
        );

        if (controller.signal.aborted) return;

        setInterpretations(data[0]);
        setSelections(
          (data[1] || []).filter(
            (selection) => selection.subject?.refModel === refModel
          )
        );
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => controller.abort();
  }, [refModel, refId, userId]);

  const request = async (path, options = {}) => {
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
      throw new Error(
        data.error || data.message || 'Request failed'
      );
    }

    return data;
  };

  const run = async (action) => {
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const contribute = (event) => {
    event.preventDefault();

    if (!content.trim()) return;

    run(async () => {
      const created = await request('/interpretations', {
        method: 'POST',
        body: JSON.stringify({
          subject: { refModel, refId },
          content: content.trim(),
        }),
      });

      setInterpretations((current) => [created, ...current]);
      setContent('');
    });
  };

  const select = (interpretationId) => run(async () => {
    const selection = await request('/selections', {
      method: 'POST',
      body: JSON.stringify({
        refModel: 'Interpretation',
        refId: interpretationId,
      }),
    });

    setSelections((current) => [
      ...current.filter(
        (item) =>
          selectedInterpretationId(item) !== interpretationId
      ),
      selection,
    ]);
  });

  const deselect = (selection) => run(async () => {
    await request(`/selections/${selection._id}`, {
      method: 'DELETE',
    });

    setSelections((current) =>
      current.filter((item) => item._id !== selection._id)
    );
  });

  const setPrimary = (selection) => run(async () => {
    const updated = await request(
      `/selections/${selection._id}/primary`,
      { method: 'PUT' }
    );

    setSelections((current) =>
      current.map((item) => ({
        ...item,
        isPrimary: item._id === updated._id,
      }))
    );
  });

  const removePrimary = (selection) => run(async () => {
    const updated = await request(
      `/selections/${selection._id}/primary`,
      { method: 'DELETE' }
    );

    setSelections((current) =>
      current.map((item) =>
        item._id === updated._id
          ? { ...item, isPrimary: false }
          : item
      )
    );
  });

  const saveEdit = (interpretationId) => {
    if (!editContent.trim()) return;

    run(async () => {
      const updated = await request(
        `/interpretations/${interpretationId}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            content: editContent.trim(),
          }),
        }
      );

      setInterpretations((current) =>
        current.map((item) =>
          item._id === interpretationId ? updated : item
        )
      );

      setEditingId(null);
      setEditContent('');
    });
  };

  const remove = (interpretationId) => {
    if (
      !window.confirm(
        'Delete this Interpretation? Other users will lose their selections of it.'
      )
    ) {
      return;
    }

    run(async () => {
      await request(
        `/interpretations/${interpretationId}`,
        { method: 'DELETE' }
      );

      setInterpretations((current) =>
        current.filter(
          (item) => item._id !== interpretationId
        )
      );

      setSelections((current) =>
        current.filter(
          (item) =>
            selectedInterpretationId(item) !== interpretationId
        )
      );
    });
  };

  const selectionFor = (interpretationId) =>
    selections.find(
      (selection) =>
        selectedInterpretationId(selection) === interpretationId
    );

  const sorted = [...interpretations].sort(
    (a, b) =>
      Number(!!selectionFor(b._id)?.isPrimary) -
      Number(!!selectionFor(a._id)?.isPrimary)
  );

  return (
    <section className="interpretations">
      <h2>Interpretations</h2>

      {error && (
        <p className="interpretations__error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading interpretations...</p>
      ) : sorted.length === 0 ? (
        <p>No interpretations have been contributed yet.</p>
      ) : (
        <div className="interpretations__list">
          {sorted.map((interpretation) => {
            const selection = selectionFor(interpretation._id);
            const isPrimary = !!selection?.isPrimary;

            const authorId =
              typeof interpretation.createdBy === 'object'
                ? interpretation.createdBy?._id
                : interpretation.createdBy;

            const isAuthor =
              !!userId &&
              String(authorId) === String(userId);

            const isEditing =
              editingId === interpretation._id;

            return (
              <article
                key={interpretation._id}
                className={`interpretations__item${
                  isPrimary
                    ? ' interpretations__item--primary'
                    : ''
                }`}
              >
                {isPrimary && (
                  <span className="interpretations__primary">
                    Your primary interpretation
                  </span>
                )}

                {isEditing ? (
                  <div className="interpretations__edit">
                    <textarea
                      value={editContent}
                      onChange={(event) =>
                        setEditContent(event.target.value)
                      }
                      rows={4}
                    />

                    <div className="interpretations__actions">
                      <button
                        disabled={busy || !editContent.trim()}
                        onClick={() =>
                          saveEdit(interpretation._id)
                        }
                      >
                        Save
                      </button>

                      <button
                        disabled={busy}
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p>{interpretation.content}</p>
                )}

                <div className="interpretations__meta">
                  By{' '}
                  {interpretation.createdBy?._id ? (
                    <Link
                      to={`/users/${interpretation.createdBy._id}`}
                    >
                      {interpretation.createdBy.username}
                    </Link>
                  ) : (
                    interpretation.createdBy?.username ||
                    'Unknown'
                  )}
                </div>

                {userId && (
                  <div className="interpretations__actions">
                    {!selection ? (
                      <button
                        disabled={busy}
                        onClick={() =>
                          select(interpretation._id)
                        }
                      >
                        Select
                      </button>
                    ) : (
                      <>
                        <button
                          disabled={busy}
                          onClick={() =>
                            deselect(selection)
                          }
                        >
                          Deselect
                        </button>

                        {isPrimary ? (
                          <button
                            disabled={busy}
                            onClick={() =>
                              removePrimary(selection)
                            }
                          >
                            Remove primary
                          </button>
                        ) : (
                          <button
                            disabled={busy}
                            onClick={() =>
                              setPrimary(selection)
                            }
                          >
                            Make primary
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}

                {isAuthor && !isEditing && (
                  <div className="interpretations__actions interpretations__author-actions">
                    <button
                      disabled={busy}
                      onClick={() => {
                        setEditingId(interpretation._id);
                        setEditContent(
                          interpretation.content
                        );
                      }}
                    >
                      Edit
                    </button>

                    <button
                      disabled={busy}
                      onClick={() =>
                        remove(interpretation._id)
                      }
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
          className="interpretations__form"
          onSubmit={contribute}
        >
          <h3>Contribute an interpretation</h3>

          <textarea
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            placeholder="How do you interpret this?"
            rows={4}
            required
          />

          <button
            type="submit"
            disabled={busy || !content.trim()}
          >
            {busy
              ? 'Please wait...'
              : 'Add interpretation'}
          </button>
        </form>
      )}
    </section>
  );
};

export default Interpretations;
