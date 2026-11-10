import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EntitySearch from './EntitySearch';
import '../Styles/createWriting.scss';

const CreateWriting = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedEntities, setSelectedEntities] = useState([]);
  const [activeSearch, setActiveSearch] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleEntitySelect = (entity) => {
    const selection = {
      refId: entity.refId,
      refModel: entity.refModel,
      name: entity.name,
    };

    setSelectedEntities((current) => {
      if (
        current.some(
          (item) =>
            item.refModel === selection.refModel &&
            String(item.refId) === String(selection.refId)
        )
      ) {
        return current;
      }

      return [...current, selection];
    });

    setActiveSearch(null);
  };

  const handleEntityRemove = (entity) => {
    setSelectedEntities((current) =>
      current.filter(
        (item) =>
          !(
            item.refModel === entity.refModel &&
            String(item.refId) === String(entity.refId)
          )
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setError('');
    setSubmitting(true);

    let writingId = null;

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('You must be logged in to create a writing.');
      }

      const response = await fetch('http://localhost:3001/api/writings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please log in again.');
        }

        throw new Error(data.error || 'Failed to create writing.');
      }

      writingId = data._id;

      if (selectedEntities.length > 0) {
        const results = await Promise.allSettled(
          selectedEntities.map(async (entity) => {
            const associationResponse = await fetch(
              'http://localhost:3001/api/associations',
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  subject: {
                    refModel: 'Writing',
                    refId: writingId,
                  },
                  association: {
                    refModel: entity.refModel,
                    refId: entity.refId,
                  },
                  inherentTo: {
                    refModel: 'Writing',
                    refId: writingId,
                  },
                }),
              }
            );

            if (!associationResponse.ok) {
              throw new Error(
                `Failed to associate ${entity.refModel}: ${entity.name}`
              );
            }
          })
        );

        const failed = results.filter(
          (result) => result.status === 'rejected'
        );

        if (failed.length > 0) {
          console.error('Some associations failed:', failed);

          navigate(`/writings/${writingId}`, {
            state: {
              associationWarning:
                'Your writing was published, but some selected entities could not be associated.',
            },
          });

          return;
        }
      }

      navigate(`/writings/${writingId}`);
    } catch (err) {
      console.error('Error creating writing:', err);

      if (writingId) {
        navigate(`/writings/${writingId}`, {
          state: {
            associationWarning:
              'Your writing was published, but there was a problem saving its associations.',
          },
        });
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderEntitySection = (heading, description, type) => {
    const entities = selectedEntities.filter((entity) =>
      type === 'Other'
        ? !['Concept', 'Experience'].includes(entity.refModel)
        : entity.refModel === type
    );

    return (
      <div className="entity-section">
        <h3>{heading}</h3>
        <p>{description}</p>

        {entities.length > 0 && (
          <div className="selected-entities">
            {entities.map((entity) => (
              <div
                className="selected-entity"
                key={`${entity.refModel}:${entity.refId}`}
              >
                <span>
                  {entity.name}
                  {type === 'Other' && (
                    <small> · {entity.refModel}</small>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => handleEntityRemove(entity)}
                  disabled={submitting}
                  aria-label={`Remove ${entity.name}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {activeSearch === type ? (
          <div className="entity-search-container">
            <EntitySearch
              fixedType={type === 'Other' ? '' : type}
              onSelect={handleEntitySelect}
            />

            <button
              type="button"
              className="close-search"
              onClick={() => setActiveSearch(null)}
            >
              Close
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="add-entity"
            onClick={() => setActiveSearch(type)}
            disabled={submitting}
          >
            + Add {type === 'Other' ? 'Association' : type}
          </button>
        )}
      </div>
    );
  };

  return (
    <div id="create-writing">
      <Link to="/writings" className="back-link">
        ← All Writings
      </Link>

      <h1>Create Writing</h1>

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="writing-title">Title (optional)</label>
          <input
            id="writing-title"
            type="text"
            placeholder="Give your writing a title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="writing-content">Content</label>
          <textarea
            id="writing-content"
            placeholder="Write your thoughts..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={14}
          />
        </div>

        {renderEntitySection(
          'Concepts',
          'Associate concepts discussed or explored in your writing.',
          'Concept'
        )}

        {renderEntitySection(
          'Experiences',
          'Associate experiential phenomena described in your writing.',
          'Experience'
        )}

        {renderEntitySection(
          'Other Associations',
          'Associate sources, people, writings, reports, or other relevant entities.',
          'Other'
        )}

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <Link to="/writings" className="cancel-link">
            Cancel
          </Link>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Publishing...' : 'Publish Writing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateWriting;