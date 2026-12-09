import { useEffect, useRef, useState } from 'react';
import '../Styles/entitySearch.scss';
import { getEntityLabel } from '../config/entityLabels';
import Modal from './Modal';

const API_URL = 'http://localhost:3001/api';

const creatableTypes = {
  Concept: {
    endpoint: '/concepts',
    label: getEntityLabel('Concept'),
  },
  Experience: {
    endpoint: '/experiences',
    label: getEntityLabel('Experience'),
  },
  Source: {
    endpoint: '/sources',
    label: getEntityLabel('Source'),
  },
  Person: {
    endpoint: '/people',
    label: getEntityLabel('Person'),
  },
};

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

const EntitySearch = ({
  onSelect,
  excludeEntity = null,
  fixedType = '',
  allowCreate = true,
  autoFocus = true,
  placeholder = '',
  variant = 'default',
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [creationType, setCreationType] = useState(fixedType || '');
  const [newName, setNewName] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newSourceType, setNewSourceType] = useState('Book');
  const [creating, setCreating] = useState(false);
  const [capitalizationChoice, setCapitalizationChoice] =
    useState('suggested');
  const [existingEntity, setExistingEntity] = useState(null);

  const searchInputRef = useRef(null);

  const createType = fixedType || creationType;
  const createConfig = creatableTypes[createType];

  const suggestedName = formatEntityName(newName);

  const showCapitalizationChoice =
    Boolean(newName.trim()) &&
    suggestedName !== newName.trim();

  const finalName =
    showCapitalizationChoice &&
    capitalizationChoice === 'suggested'
      ? suggestedName
      : newName.trim();

  useEffect(() => {
    if (autoFocus) {
      searchInputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const search = query.trim();

    if (!search) {
      setResults([]);
      setError('');
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setResults([]);
    setError('');

    const timeout = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: search });

        if (fixedType) {
          params.set('type', fixedType);
        }

        const response = await fetch(
          `${API_URL}/entity-search?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to search entities');
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        const filtered = (data.results || []).filter((entity) => {
          if (!excludeEntity) return true;

          return !(
            entity.refModel === excludeEntity.refModel &&
            String(entity.refId) === String(excludeEntity.refId)
          );
        });

        setResults(filtered);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [
    query,
    fixedType,
    excludeEntity?.refModel,
    excludeEntity?.refId,
  ]);

  const resetCreate = () => {
    setShowCreate(false);
    setCreationType(fixedType || '');
    setNewName('');
    setNewSummary('');
    setNewSourceType('Book');
    setCapitalizationChoice('suggested');
    setExistingEntity(null);
    setError('');
  };

  const handleSelect = (entity) => {
    onSelect(entity);
    setQuery('');
    setResults([]);
    resetCreate();
  };

  const handleStartCreate = () => {
    setCreationType(fixedType || '');
    setNewName(query.trim());
    setNewSummary('');
    setNewSourceType('Book');
    setCapitalizationChoice('suggested');
    setExistingEntity(null);
    setError('');
    setShowCreate(true);
  };

  const handleCreate = async () => {
    if (!createConfig || creating) return;

    if (!newName.trim()) {
      setError('Name or title is required.');
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setError('You must be logged in to create an entity.');
      return;
    }

    setCreating(true);
    setExistingEntity(null);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}${createConfig.endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(
            createType === 'Source'
              ? {
                  title: finalName,
                  type: newSourceType,
                  description: newSummary.trim(),
                }
              : createType === 'Person'
                ? {
                    name: finalName,
                    bio: newSummary.trim(),
                  }
                : {
                    name: finalName,
                    summary: newSummary.trim(),
                  }
          ),
        }
      );

      const data = await response.json();

      if (response.status === 409 && data.existingEntity) {
        setExistingEntity({
          refModel: createType,
          refId: data.existingEntity._id,
          name:
            data.existingEntity.name ||
            data.existingEntity.title,
          slug: data.existingEntity.slug,
        });

        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            `Failed to create ${createConfig.label.toLowerCase()}.`
        );
      }

      const createdEntity = {
        refModel: createType,
        refId: data._id,
        name: data.name || data.title,
        slug: data.slug,
      };

      handleSelect(createdEntity);
    } catch (err) {
      console.error('Error creating entity:', err);
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={`entity-search entity-search--${variant}`}>
      <div className="entity-search__controls">
        <input
          ref={searchInputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
          placeholder={
            placeholder ||
            (fixedType
              ? `Search ${getEntityLabel(fixedType, true).toLowerCase()}...`
              : 'Search for an entity...')
          }
          aria-label="Search entities"
          disabled={creating}
        />
      </div>

      {loading && (
        <p className="entity-search__message">
          Searching...
        </p>
      )}

      {error && !showCreate && (
        <p className="entity-search__error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && query.trim() && !showCreate && (
        <div className="entity-search__results">
          {results.length === 0 ? (
            <p className="entity-search__message">
              No matching entities found.
            </p>
          ) : (
            results.map((entity) => (
              <button
                type="button"
                key={`${entity.refModel}-${entity.refId}`}
                className="entity-search__result"
                onClick={() => handleSelect(entity)}
                disabled={creating}
              >
                <span className="entity-search__name">
                  {entity.name}
                </span>

                <span className="entity-search__type">
                  {getEntityLabel(entity.refModel)}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {allowCreate &&
        !showCreate &&
        (!fixedType || creatableTypes[fixedType]) && (
        <div className="entity-search__create-action">
          <button
            type="button"
            onClick={handleStartCreate}
            disabled={creating}
          >
            {fixedType
              ? `+ Create ${getEntityLabel(fixedType)}`
              : '+ Add Something New'}
          </button>
        </div>
      )}

{showCreate && (
  <Modal
    title={
      createConfig
        ? `Create ${createConfig.label}`
        : 'Add Something New'
    }
    onClose={resetCreate}
    disableClose={creating}
  >
    <div className="entity-search__create-form">

          {!fixedType && (
            <div className="entity-search__field">
              <label htmlFor="new-entity-type">
                What would you like to create?
              </label>

              <select
                id="new-entity-type"
                value={creationType}
                onChange={(e) => {
                  setCreationType(e.target.value);
                  setExistingEntity(null);
                  setError('');
                }}
                disabled={creating}
              >
                <option value="">Select a type...</option>

                {Object.entries(creatableTypes).map(
                  ([value, config]) => (
                    <option key={value} value={value}>
                      {config.label}
                    </option>
                  )
                )}
              </select>
            </div>
          )}

          {createConfig && (
            <>
              <div className="entity-search__field">
                <label htmlFor="new-entity-name">
                  {createType === 'Source' ? 'Title' : 'Name'}
                </label>

                <input
                  id="new-entity-name"
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    setCapitalizationChoice('suggested');
                    setExistingEntity(null);
                    setError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                  }}
                  required
                  disabled={creating}
                />
              </div>

              {showCapitalizationChoice && (
                <div className="entity-search__field">
                  <p>
                    Did you mean{' '}
                    <strong>{suggestedName}</strong>, or is
                    your original capitalization intentional?
                  </p>

                  <label>
                    <input
                      type="radio"
                      name="entity-capitalization"
                      value="suggested"
                      checked={
                        capitalizationChoice === 'suggested'
                      }
                      onChange={() =>
                        setCapitalizationChoice('suggested')
                      }
                      disabled={creating}
                    />
                    {' '}
                    Use suggested capitalization:{' '}
                    <strong>{suggestedName}</strong>
                  </label>

                  <label>
                    <input
                      type="radio"
                      name="entity-capitalization"
                      value="original"
                      checked={
                        capitalizationChoice === 'original'
                      }
                      onChange={() =>
                        setCapitalizationChoice('original')
                      }
                      disabled={creating}
                    />
                    {' '}
                    Keep my capitalization:{' '}
                    <strong>{newName.trim()}</strong>
                  </label>
                </div>
              )}

              {createType === 'Source' && (
                <div className="entity-search__field">
                  <label htmlFor="new-source-type">
                    Source Type
                  </label>

                  <select
                    id="new-source-type"
                    value={newSourceType}
                    onChange={(e) => {
                      setNewSourceType(e.target.value);
                      setExistingEntity(null);
                    }}
                    disabled={creating}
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
              )}

              <div className="entity-search__field">
                <label htmlFor="new-entity-summary">
                  {createType === 'Source'
                    ? 'Description (optional)'
                    : createType === 'Person'
                      ? 'Biography (optional)'
                      : 'Summary (optional)'}
                </label>

                <textarea
                  id="new-entity-summary"
                  value={newSummary}
                  onChange={(e) =>
                    setNewSummary(e.target.value)
                  }
                  rows={6}
                  disabled={creating}
                />
              </div>

              {existingEntity && (
                <div className="entity-search__existing">
                  <p>
                    This {createConfig.label.toLowerCase()}{' '}
                    already exists:{' '}
                    <strong>{existingEntity.name}</strong>.
                  </p>

                  <p>
                    Would you like to associate the existing{' '}
                    {createConfig.label.toLowerCase()}{' '}
                    instead?
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelect(existingEntity)
                    }
                    disabled={creating}
                  >
                    Use Existing {createConfig.label}
                  </button>
                </div>
              )}
            </>
          )}

          {error && (
            <p className="entity-search__error" role="alert">
              {error}
            </p>
          )}

          <div className="entity-search__create-buttons">
            <button
              type="button"
              onClick={resetCreate}
              disabled={creating}
            >
              Cancel
            </button>

            {createConfig && (
              <button
                type="button"
                onClick={handleCreate}
                disabled={
                  creating ||
                  !newName.trim() ||
                  !!existingEntity
                }
              >
                {creating
                  ? 'Creating...'
                  : `Create ${createConfig.label}`}
              </button>
            )}
          </div>
        </div>
      </Modal>
    )}
  </div>
  );
};

export default EntitySearch;

