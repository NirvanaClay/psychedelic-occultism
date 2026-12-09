import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import EntitySearch from './EntitySearch';

import { getEntityUrl } from '../config/entityRoutes';
import { useAssociation } from '../Context/AssociationContext';
import { useEntityAssociations } from '../Context/EntityAssociationsContext';

import '../Styles/entityAssociationActions.scss';

const API_URL = 'http://localhost:3001/api';

const EntityAssociationActions = ({
  refModel,
  refId,
  name,
  isOwner = false,
}) => {
  const {
    selectedEntity,
    selectEntity,
    clearSelection,
  } = useAssociation();

  const { refreshAssociations } = useEntityAssociations();

  const [showSearch, setShowSearch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const currentEntity = {
    refModel,
    refId,
    name: name || refModel,
    isOwner,
  };

  const isCurrentContext =
    selectedEntity?.refModel === refModel &&
    String(selectedEntity?.refId) === String(refId);

  const hasOtherContext =
    Boolean(selectedEntity) && !isCurrentContext;

  const contextUrl = selectedEntity
    ? getEntityUrl(selectedEntity)
    : null;

  useEffect(() => {
    setError('');
    setSuccess('');
    setShowSearch(false);
  }, [
    refModel,
    refId,
    selectedEntity?.refModel,
    selectedEntity?.refId,
  ]);

  const handleSelectContext = () => {
    selectEntity(currentEntity);
    setError('');
    setSuccess('');
  };

  const handleAdd = async (
    entity,
    target = currentEntity
  ) => {
    if (saving) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in to create associations.');
      setSuccess('');
      return;
    }

    if (
      !entity?.refModel ||
      !entity?.refId ||
      !target?.refModel ||
      !target?.refId
    ) {
      setError('Please select a valid entity.');
      return;
    }

    if (
      entity.refModel === target.refModel &&
      String(entity.refId) === String(target.refId)
    ) {
      setError('An entity cannot be associated with itself.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        `${API_URL}/associations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subject: {
              refModel: target.refModel,
              refId: target.refId,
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
          data.error ||
          data.message ||
          'Failed to create association.'
        );
      }

      await refreshAssociations();

      setSuccess(
        `Associated ${entity.name || entity.refModel} successfully.`
      );

      setShowSearch(false);

      // Keep the selected context active.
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
      setSuccess('');
      return;
    }

    setError('');
    setSuccess('');
    setShowSearch(true);
  };

  return (
    <div className="entity-association-actions">
      <div className="entity-association-actions__add-section">
        <button
          type="button"
          className="entity-association-actions__add-button"
          onClick={handleToggleSearch}
          disabled={saving}
          aria-expanded={showSearch}
        >
          {showSearch ? 'Cancel' : '+ Add Association'}
        </button>

        {showSearch && (
          <div className="entity-association-actions__search">
            <div className="entity-association-actions__search-heading">
              <h3>
                Add an association to this {refModel.toLowerCase()}
              </h3>

              <p>
                Search for an entity to associate with the
                page you're currently viewing.
              </p>
            </div>

            <EntitySearch
              onSelect={(entity) =>
                handleAdd(entity, currentEntity)
              }
              excludeEntity={{ refModel, refId }}
            />
          </div>
        )}
      </div>
      <div className="entity-association-actions__context-toolbar">
        <div className="entity-association-actions__context">
          <span className="entity-association-actions__label">
            Context:
          </span>

          {selectedEntity ? (
            <>
              {contextUrl ? (
                <Link
                  to={contextUrl}
                  className="entity-association-actions__context-name"
                >
                  {selectedEntity.name || selectedEntity.refModel}
                </Link>
              ) : (
                <strong className="entity-association-actions__context-name">
                  {selectedEntity.name || selectedEntity.refModel}
                </strong>
              )}

              <span className="entity-association-actions__type">
                {selectedEntity.refModel}
              </span>
            </>
          ) : (
            <span className="entity-association-actions__none">
              None selected
            </span>
          )}
        </div>

        <div className="entity-association-actions__context-buttons">
          {!selectedEntity && (
            <button
              type="button"
              onClick={handleSelectContext}
              disabled={saving}
            >
              Select as Context
            </button>
          )}

          {isCurrentContext && (
            <span className="entity-association-actions__active">
              Current Page
            </span>
          )}

          {hasOtherContext && (
            <>
              <button
                type="button"
                className="entity-association-actions__primary"
                onClick={() =>
                  handleAdd(currentEntity, selectedEntity)
                }
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Associate'}
              </button>

              <button
                type="button"
                onClick={handleSelectContext}
                disabled={saving}
              >
                Replace
              </button>
            </>
          )}

          {selectedEntity && (
            <button
              type="button"
              onClick={clearSelection}
              disabled={saving}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <p
          className="entity-association-actions__error"
          role="alert"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          className="entity-association-actions__success"
          role="status"
        >
          {success}
        </p>
      )}
    </div>
  );
};

export default EntityAssociationActions;
