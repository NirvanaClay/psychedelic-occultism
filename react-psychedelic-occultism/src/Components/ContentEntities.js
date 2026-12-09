import { useState } from 'react';
import { Link } from 'react-router-dom';

import EntitySearch from './EntitySearch';
import { getEntityUrl } from '../config/entityRoutes';
import { useEntityAssociations } from '../Context/EntityAssociationsContext';

import '../Styles/contentEntities.scss';

const API_URL = 'http://localhost:3001/api';

const ContentEntities = ({
  refModel,
  refId,
  isOwner = false,
}) => {
  const {
    associations,
    loading,
    error: associationsError,
    refreshAssociations,
  } = useEntityAssociations();

  const [activeType, setActiveType] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const entities = associations.filter(
    (entity) =>
      entity.inherent &&
      (entity.refModel === 'Concept' ||
        entity.refModel === 'Experience')
  );

  const handleAdd = async (entity) => {
    if (!isOwner || saving) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in to add concepts or experiences.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/associations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: { refModel, refId },
          association: {
            refModel: entity.refModel,
            refId: entity.refId,
          },
          inherentTo: { refModel, refId },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add association');
      }

      setActiveType('');
      refreshAssociations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const renderEntities = (type) => {
    const filtered = entities.filter(
      (entity) => entity.refModel === type
    );

    if (filtered.length === 0) {
      return (
        <p className="content-entities__empty">
          No {type.toLowerCase()}s identified yet.
        </p>
      );
    }

    return (
      <ul className="content-entities__list">
        {filtered.map((entity) => {
          const url = getEntityUrl(entity);

          return (
            <li
              key={`${entity.refModel}:${entity.refId}`}
              className="content-entities__item"
            >
              {url ? (
                <Link to={url}>{entity.name}</Link>
              ) : (
                <span>{entity.name}</span>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <section className="content-entities">
      <h2>Concepts & Experiences</h2>

      <p className="content-entities__description">
        Explore the concepts and experiences identified within this content.
      </p>

      {(error || associationsError) && (
        <p className="content-entities__error" role="alert">
          {error || associationsError}
        </p>
      )}

      {loading ? (
        <p>Loading concepts and experiences...</p>
      ) : (
        <>
          <div className="content-entities__section">
            <div className="content-entities__header">
              <h3>Concepts</h3>

              {isOwner && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveType(
                      activeType === 'Concept' ? '' : 'Concept'
                    )
                  }
                  disabled={saving}
                >
                  {activeType === 'Concept'
                    ? 'Cancel'
                    : '+ Add Concept'}
                </button>
              )}
            </div>

            {renderEntities('Concept')}

            {isOwner && activeType === 'Concept' && (
              <div className="content-entities__search">
                <EntitySearch
                  fixedType="Concept"
                  onSelect={handleAdd}
                  excludeEntity={{ refModel, refId }}
                />

                {saving && <p>Saving association...</p>}
              </div>
            )}
          </div>

          <div className="content-entities__section">
            <div className="content-entities__header">
              <h3>Experiences</h3>

              {isOwner && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveType(
                      activeType === 'Experience'
                        ? ''
                        : 'Experience'
                    )
                  }
                  disabled={saving}
                >
                  {activeType === 'Experience'
                    ? 'Cancel'
                    : '+ Add Experience'}
                </button>
              )}
            </div>

            {renderEntities('Experience')}

            {isOwner && activeType === 'Experience' && (
              <div className="content-entities__search">
                <EntitySearch
                  fixedType="Experience"
                  onSelect={handleAdd}
                  excludeEntity={{ refModel, refId }}
                />

                {saving && <p>Saving association...</p>}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default ContentEntities;
