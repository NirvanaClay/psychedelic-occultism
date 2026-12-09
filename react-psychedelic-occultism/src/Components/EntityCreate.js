import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import '../Styles/entityCreate.scss';
import { getEntityLabel } from '../config/entityLabels';

const entityConfig = {
  Concept: {
    label: getEntityLabel('Concept'),
    endpoint: '/api/concepts',
    path: '/concepts',
    placeholder: 'e.g. Energy body',
    nameField: 'name',
    summaryField: 'summary',
    identifier: 'slug',
  },

  Experience: {
    label: getEntityLabel('Experience'),
    endpoint: '/api/experiences',
    path: '/experiences',
    placeholder: 'e.g. Lucid Dreaming',
    nameField: 'name',
    summaryField: 'summary',
    identifier: 'slug',
  },

  Source: {
    label: getEntityLabel('Source'),
    endpoint: '/api/sources',
    path: '/sources',
    placeholder: 'e.g. Lankavatara Sutra',
    nameField: 'title',
    summaryField: 'description',
    identifier: '_id',
    types: [
      'Book',
      'Sacred Text',
      'Article',
      'Website',
      'Talk',
      'Podcast',
      'Video',
      'Other',
    ],
  },
};

// Same capitalization suggestion method used by EntitySearch.
const formatEntityName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const EntityCreate = ({ entityType }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const config = entityConfig[entityType];

  const [name, setName] = useState(
    () => searchParams.get('title') || ''
  );
  const [summary, setSummary] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existingEntity, setExistingEntity] = useState(null);

  const [capitalizationChoice, setCapitalizationChoice] =
    useState('suggested');

  if (!config) {
    return <p>Unsupported entity type.</p>;
  }

  const suggestedName = formatEntityName(name);

  const showCapitalizationChoice =
    Boolean(name.trim()) &&
    suggestedName !== name.trim();

  const finalName =
    showCapitalizationChoice &&
    capitalizationChoice === 'suggested'
      ? suggestedName
      : name.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setExistingEntity(null);

    if (!name.trim()) {
      setError(
        `${entityType === 'Source' ? 'Title' : 'Name'} is required.`
      );
      return;
    }

    if (config.types && !type) {
      setError('Please select a source type.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error(
          'You must be logged in to create an entry.'
        );
      }

      const body = {
        [config.nameField]: finalName,
        [config.summaryField]: summary.trim(),
      };

      if (config.types) {
        body.type = type;
      }

      const response = await fetch(
        `http://localhost:3001${config.endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 409 &&
          data.existingEntity
        ) {
          setExistingEntity(data.existingEntity);
        }

        throw new Error(
          data.error ||
          `Failed to create ${config.label.toLowerCase()}.`
        );
      }

      navigate(
        `${config.path}/${data[config.identifier]}`
      );
    } catch (err) {
      console.error(
        `Error creating ${config.label}:`,
        err
      );
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="entity-create">
      <h1>Create {config.label}</h1>

      <form onSubmit={handleSubmit}>
        <div className="entity-create__field">
          <label htmlFor="entity-name">
            {entityType === 'Source' ? 'Title' : 'Name'}
          </label>

          <input
            id="entity-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setCapitalizationChoice('suggested');
              setExistingEntity(null);
              setError('');
            }}
            placeholder={config.placeholder}
            required
          />
        </div>

        {showCapitalizationChoice && (
          <div className="entity-create__field entity-create__capitalization">
            <p>
              Did you mean{' '}
              <strong>{suggestedName}</strong>, or is your
              original capitalization intentional?
            </p>

            <label>
              <input
                type="radio"
                name="entity-capitalization"
                value="suggested"
                checked={capitalizationChoice === 'suggested'}
                onChange={() =>
                  setCapitalizationChoice('suggested')
                }
                disabled={submitting}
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
                checked={capitalizationChoice === 'original'}
                onChange={() =>
                  setCapitalizationChoice('original')
                }
                disabled={submitting}
              />
              {' '}
              Keep my capitalization:{' '}
              <strong>{name.trim()}</strong>
            </label>
          </div>
        )}

        {config.types && (
          <div className="entity-create__field">
            <label htmlFor="entity-type">
              Source Type
            </label>

            <select
              id="entity-type"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setExistingEntity(null);
                setError('');
              }}
              required
            >
              <option value="">
                Select a type...
              </option>

              {config.types.map((sourceType) => (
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

        <div className="entity-create__field">
          <label htmlFor="entity-summary">
            {entityType === 'Source'
              ? 'Description'
              : 'Summary'}
          </label>

          <textarea
            id="entity-summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder={
              `Briefly describe this ${config.label.toLowerCase()}...`
            }
            rows={5}
          />
        </div>

        {error && (
          <p
            className="entity-create__error"
            role="alert"
          >
            {error}
          </p>
        )}

        {existingEntity && (
          <button
            type="button"
            onClick={() =>
              navigate(
                `${config.path}/${existingEntity[config.identifier]}`
              )
            }
          >
            View Existing {config.label}
          </button>
        )}

        <button
          type="submit"
          disabled={submitting || !!existingEntity}
        >
          {submitting
            ? 'Creating...'
            : `Create ${config.label}`}
        </button>
      </form>
    </main>
  );
};

export default EntityCreate;
