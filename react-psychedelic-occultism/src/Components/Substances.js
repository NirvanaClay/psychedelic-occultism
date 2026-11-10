
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import '../Styles/substances.scss';

const Substances = () => {
  const [substances, setSubstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubstances = async () => {
      try {
        const response = await fetch(
          'http://localhost:3001/api/substances/all',
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch substances');
        }

        const data = await response.json();
        setSubstances(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching substances:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSubstances();

    return () => controller.abort();
  }, []);

  const filteredSubstances = substances
    .filter((substance) =>
      substance.name.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="substances">
      <h1>Substances</h1>

      <p className="substances__intro">
        Explore substances, their interpretations,
        experiences, and connections to other ideas.
      </p>

      <input
        type="text"
        className="substances__search"
        placeholder="Search substances..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading substances...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : filteredSubstances.length === 0 ? (
        <p>No substances found.</p>
      ) : (
        <div className="substances__list">
          {filteredSubstances.map((substance) => (
            <Link
              to={`/substances/${substance.slug}`}
              key={substance._id}
              className="substances__item"
            >
              <h2>{substance.name}</h2>

              {substance.summary && (
                <p>{substance.summary}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Substances;
