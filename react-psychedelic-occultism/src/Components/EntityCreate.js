import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import '../Styles/entityCreate.scss';

const entityConfig = {
  Concept: {
    label: 'Concept',
    endpoint: '/api/concepts',
    path: '/concepts',
    placeholder: 'e.g. Energy body',
  },

  Experience: {
    label: 'Experience',
    endpoint: '/api/experiences',
    path: '/experiences',
    placeholder: 'e.g. Spinning',
  },
};

const EntityCreate = ({ entityType }) => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const config = entityConfig[entityType];

  if (!config) {
    return <p>Unsupported entity type.</p>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!name.trim()) {
      setError(`${config.label} name is required.`);
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('You must be logged in to create an entry.');
      }

      const response = await fetch(
        `http://localhost:3001${config.endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: name.trim(),
            summary: summary.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Failed to create ${config.label.toLowerCase()}.`
        );
      }

      navigate(`${config.path}/${data.slug}`);
    } catch (err) {
      console.error(`Error creating ${config.label}:`, err);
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
          <label htmlFor="entity-name">Name</label>

          <input
            id="entity-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={config.placeholder}
            required
          />
        </div>

        <div className="entity-create__field">
          <label htmlFor="entity-summary">Summary</label>

          <textarea
            id="entity-summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder={`Briefly describe this ${config.label.toLowerCase()}...`}
            rows={5}
          />
        </div>

        {error && (
          <p className="entity-create__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : `Create ${config.label}`}
        </button>
      </form>
    </main>
  );
};

export default EntityCreate;
