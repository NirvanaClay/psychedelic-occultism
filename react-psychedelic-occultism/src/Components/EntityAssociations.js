import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import EntitySearch from './EntitySearch';

import { getEntityUrl } from '../config/entityRoutes';
import { useEntityAssociations } from '../Context/EntityAssociationsContext';
import { getEntityLabel } from '../config/entityLabels';

import '../Styles/entityAssociations.scss';

const API_URL = 'http://localhost:3001/api';

const SECTION_TYPES = [
  'Writing',
  'Report',
  'Concept',
  'Experience',
  'Technique',
  'Substance',
  'Source',
  'Person',
  'Quote',
];

const SECTION_CONFIG = Object.fromEntries(
  SECTION_TYPES.map((type) => {
    const title = getEntityLabel(type, true);
    const plural = title.toLowerCase();

    return [
      type,
      {
        title,
        empty: `No ${plural} associated yet.`,
        allLabel: `See all ${plural}`,
      },
    ];
  })
);

const EntityAssociations = ({
  type,
  limit = 5,
}) => {
  const {
    refModel,
    refId,
    associations,
    personalAssociations,
    loading,
    error: associationsError,
    refreshAssociations,
  } = useEntityAssociations();

  const [showAll, setShowAll] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const config = SECTION_CONFIG[type];

  useEffect(() => {
    setShowAll(false);
    setShowSearch(false);
    setError('');
  }, [refModel, refId, type]);

  const getHeaders = () => {
    const token = localStorage.getItem('token');

    return {
      'Content-Type': 'application/json',
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    };
  };

  const getPersonalAssociation = (entity) => {
    return personalAssociations.find((association) => {
      const entityA = association.entityA;
      const entityB = association.entityB;

      return (
        (
          entityA?.refModel === entity.refModel &&
          String(entityA?.refId) === String(entity.refId)
        ) ||
        (
          entityB?.refModel === entity.refModel &&
          String(entityB?.refId) === String(entity.refId)
        )
      );
    });
  };

  const handleAdd = async (entity) => {
    if (saving) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in to add associations.');
      return;
    }

    if (!entity?.refModel || !entity?.refId) {
      setError('Please select a valid entity.');
      return;
    }

    if (
      entity.refModel === refModel &&
      String(entity.refId) === String(refId)
    ) {
      setError('An entity cannot be associated with itself.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/associations`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            subject: {
              refModel,
              refId,
            },
            association: {
              refModel: entity.refModel,
              refId: entity.refId,
            },
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to add association.'
        );
      }

      refreshAssociations();
      setShowSearch(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (entity) => {
    if (saving) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in to remove associations.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/associations/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
        {
          method: 'DELETE',
          headers: getHeaders(),
          body: JSON.stringify({
            associationRefModel: entity.refModel,
            associationRefId: entity.refId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to remove association.'
        );
      }

      refreshAssociations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSearch = () => {
    if (showSearch) {
      setShowSearch(false);
      setError('');
      return;
    }

    if (!localStorage.getItem('token')) {
      setError('Please log in to add associations.');
      return;
    }

    setError('');
    setShowSearch(true);
  };

  const items = associations
    .filter((entity) => entity.refModel === type)
    .sort((a, b) => {
      if (a.inherent !== b.inherent) {
        return a.inherent ? -1 : 1;
      }

      return b.count - a.count;
    });

  const visibleItems = showAll
    ? items
    : items.slice(0, limit);

  if (!config) return null;

  return (
    <section className="entity-associations">
      <div className="entity-associations__header">
        <h2>{config.title}</h2>

        <div className="entity-associations__header-actions">
          {!loading && !associationsError && (
            <span className="entity-associations__count">
              {items.length}
            </span>
          )}

          <button
            type="button"
            className="entity-associations__add-button"
            onClick={handleToggleSearch}
            disabled={saving}
            aria-expanded={showSearch}
          >
            {showSearch ? 'Cancel' : '+ Add'}
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="entity-associations__search">
          <EntitySearch
            fixedType={type}
            onSelect={handleAdd}
            excludeEntity={{ refModel, refId }}
          />

          {saving && (
            <p className="entity-associations__status">
              Saving association...
            </p>
          )}
        </div>
      )}

      {(error || associationsError) && (
        <p
          className="entity-associations__error"
          role="alert"
        >
          {error || associationsError}
        </p>
      )}

      {loading ? (
        <p className="entity-associations__empty">
          Loading...
        </p>
      ) : associationsError ? null : items.length === 0 ? (
        <p className="entity-associations__empty">
          {config.empty}
        </p>
      ) : (
        <>
          <ul className="entity-associations__list">
            {visibleItems.map((entity) => {
              const url = getEntityUrl(entity);

              const personal =
                getPersonalAssociation(entity);

              const isInherent =
                Boolean(entity.inherent);

              return (
                <li
                  key={`${entity.refModel}:${entity.refId}`}
                  className="entity-associations__item"
                >
                  <div className="entity-associations__details">
                    {url ? (
                      <Link to={url}>
                        {entity.name}
                      </Link>
                    ) : (
                      <span>{entity.name}</span>
                    )}

                    <div className="entity-associations__meta">
                      <span>
                        {isInherent
                          ? 'Author-defined'
                          : 'Community association'}
                      </span>

                      {personal && (
                        <span className="entity-associations__personal">
                          Yours
                        </span>
                      )}

                      <span>
                        {entity.count}
                        {entity.count === 1
                          ? ' user'
                          : ' users'}
                      </span>
                    </div>
                  </div>

                  <div className="entity-associations__item-actions">
                    {personal ? (
                      <button
                        type="button"
                        className="entity-associations__remove"
                        onClick={() =>
                          handleRemove(entity)
                        }
                        disabled={saving}
                      >
                        Remove Association
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          handleAdd(entity)
                        }
                        disabled={saving}
                      >
                        Associate
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {items.length > limit && (
            <button
              type="button"
              className="entity-associations__view-all"
              onClick={() =>
                setShowAll((current) => !current)
              }
            >
              {showAll
                ? 'Show fewer'
                : config.allLabel}

              <span aria-hidden="true">
                {showAll ? ' ↑' : ' →'}
              </span>
            </button>
          )}
        </>
      )}
    </section>
  );
};

export default EntityAssociations;
