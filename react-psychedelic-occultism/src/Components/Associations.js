import { useState } from 'react';
import { Link } from 'react-router-dom';

import EntitySearch from './EntitySearch';
import { getEntityUrl } from '../config/entityRoutes';
import { useAssociation } from '../Context/AssociationContext';
import { useEntityAssociations } from '../Context/EntityAssociationsContext';

import '../Styles/associations.scss';

const API_URL = 'http://localhost:3001/api';

const TYPE_LABELS = {
  Concept: 'Concepts',
  Experience: 'Experiences',
  Quote: 'Quotes',
  Source: 'Sources',
  Person: 'People',
  Report: 'Reports',
  Writing: 'Writings',
  Spirituality: 'Spiritualities',
  Interpretation: 'Interpretations',
  Technique: 'Techniques',
  Summary: 'Summaries',
  Web: 'Webs',
  Substance: 'Substances',
};

const Associations = ({
  refModel,
  refId,
  name,
  isOwner = false,
}) => {
  const {
    associations: commonAssociations,
    personalAssociations,
    loading,
    error: associationsError,
    refreshAssociations,
  } = useEntityAssociations();

  const {
    selectedEntity,
    selectEntity,
    clearSelection,
  } = useAssociation();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const isCurrentEntitySelected =
    selectedEntity?.refModel === refModel &&
    String(selectedEntity?.refId) === String(refId);

  const hasOtherSelection =
    Boolean(selectedEntity) && !isCurrentEntitySelected;

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  });

  const getAssociatedEntity = (association) => {
    const isEntityA =
      association.entityA.refModel === refModel &&
      String(association.entityA.refId) === String(refId);

    return isEntityA
      ? association.entityB
      : association.entityA;
  };

  const personalByKey = new Map(
    personalAssociations.map((association) => {
      const entity = getAssociatedEntity(association);

      return [
        `${entity.refModel}:${entity.refId}`,
        association,
      ];
    })
  );

  const groupedAssociations = commonAssociations.reduce(
    (groups, entity) => {
      if (!groups[entity.refModel]) {
        groups[entity.refModel] = [];
      }

      groups[entity.refModel].push(entity);

      return groups;
    },
    {}
  );

  const groupOrder = Object.keys(TYPE_LABELS);

  const sortedGroups = Object.entries(groupedAssociations).sort(
    ([a], [b]) => {
      const aIndex = groupOrder.indexOf(a);
      const bIndex = groupOrder.indexOf(b);

      return (
        (aIndex < 0 ? Infinity : aIndex) -
          (bIndex < 0 ? Infinity : bIndex) ||
        a.localeCompare(b)
      );
    }
  );

  const handleAdd = async (entity) => {
    if (saving) return;

    if (!localStorage.getItem('token')) {
      setError(
        'Please log in or create an account to add associations.'
      );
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
      const response = await fetch(`${API_URL}/associations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          subject: { refModel, refId },
          association: {
            refModel: entity.refModel,
            refId: entity.refId,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to add association'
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

    if (!localStorage.getItem('token')) {
      setError(
        'Please log in to remove associations.'
      );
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
          data.error || 'Failed to remove association'
        );
      }

      refreshAssociations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const renderEntityName = (entity) => {
    const entityUrl = getEntityUrl(entity);
    const displayName = entity.name || 'Unnamed entity';

    return entityUrl ? (
      <Link
        to={entityUrl}
        className="associations__name"
      >
        {displayName}
      </Link>
    ) : (
      <span className="associations__name">
        {displayName}
      </span>
    );
  };

  return (
    <section className="associations">
      {selectedEntity && (
        <div className="associations__selection">
          <span>
            Selected:{' '}
            <strong>
              {selectedEntity.name ||
                selectedEntity.refModel}
            </strong>
          </span>

          <button
            type="button"
            onClick={clearSelection}
          >
            Clear Selection
          </button>
        </div>
      )}

      <div className="associations__selection-actions">
        {!isCurrentEntitySelected && (
          <button
            type="button"
            onClick={() =>
              selectEntity({
                refModel,
                refId,
                name,
                isOwner,
              })
            }
            disabled={!refId}
          >
            Select for Association
          </button>
        )}

        {hasOtherSelection && (
          <button
            type="button"
            onClick={() =>
              handleAdd(selectedEntity)
            }
            disabled={saving}
          >
            {saving
              ? 'Associating...'
              : 'Associate with Selected'}
          </button>
        )}
      </div>

      <div className="associations__header">
        <h2>Associations</h2>

        <button
          type="button"
          onClick={() => {
            if (!localStorage.getItem('token')) {
              setError(
                'Please log in or create an account to add associations.'
              );
              return;
            }

            setError('');
            setShowSearch((current) => !current);
          }}
          disabled={saving || !refId}
        >
          {showSearch ? 'Cancel' : 'Add Association'}
        </button>
      </div>

      {showSearch && (
        <div className="associations__search">
          <EntitySearch
            onSelect={handleAdd}
            excludeEntity={{ refModel, refId }}
          />

          {saving && (
            <p>Saving association...</p>
          )}
        </div>
      )}

      {(error || associationsError) && (
        <p
          className="associations__error"
          role="alert"
        >
          {error || associationsError}
        </p>
      )}

      {loading ? (
        <p className="associations__empty">
          Loading associations...
        </p>
      ) : commonAssociations.length === 0 ? (
        <p className="associations__empty">
          No associations yet. Add one to start connecting this entity.
        </p>
      ) : (
        <div className="associations__groups">
          {sortedGroups.map(([type, entities]) => (
            <div
              className="associations__group"
              key={type}
            >
              <h3 className="associations__group-heading">
                {TYPE_LABELS[type] || type}

                <span className="associations__group-count">
                  {entities.length}
                </span>
              </h3>

              <ul className="associations__list">
                {entities.map((entity) => {
                  const key =
                    `${entity.refModel}:${entity.refId}`;

                  const personal =
                    personalByKey.get(key);

                  const inherent =
                    Boolean(entity.inherent);

                  return (
                    <li
                      key={key}
                      className={
                        `associations__item${
                          type === 'Quote'
                            ? ' associations__item--quote'
                            : ''
                        }`
                      }
                    >
                      <div className="associations__details">
                        {renderEntityName(entity)}

                        <div className="associations__meta">
                          {inherent && (
                            <span className="associations__badge associations__badge--inherent">
                              Author-defined
                            </span>
                          )}

                          {personal && (
                            <span className="associations__badge associations__badge--personal">
                              Yours
                            </span>
                          )}

                          <span className="associations__count">
                            {entity.count}{' '}
                            {entity.count === 1
                              ? 'user'
                              : 'users'}
                          </span>
                        </div>
                      </div>

                      <div className="associations__item-actions">
                        {personal ? (
                          <button
                            type="button"
                            className="associations__remove"
                            onClick={() =>
                              handleRemove(entity)
                            }
                            disabled={saving}
                            aria-label={
                              `Remove association with ${
                                entity.name ||
                                entity.refModel
                              }`
                            }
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
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default Associations;
