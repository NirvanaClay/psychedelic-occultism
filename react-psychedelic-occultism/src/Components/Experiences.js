import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import '../Styles/experiences.scss';

const Experiences = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchExperiences = async () => {
      try {
        const response = await fetch(
          'http://localhost:3001/api/experiences/all',
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch experiences');
        }

        const data = await response.json();
        setExperiences(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching experiences:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchExperiences();

    return () => controller.abort();
  }, []);

  const filteredExperiences = experiences
    .filter((experience) =>
      experience.name.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="experiences">
      <h1>Experiences</h1>

      <p className="experiences__intro">
        Explore experiential phenomena, their interpretations,
        and their connections to concepts, reports, and other content.
      </p>

      <Link to="/experiences/create">
        Create Experience
      </Link>

      <input
        type="text"
        className="experiences__search"
        placeholder="Search experiences..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading experiences...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : filteredExperiences.length === 0 ? (
        <p>No experiences found.</p>
      ) : (
        <div className="experiences__list">
          {filteredExperiences.map((experience) => (
            <Link
              to={`/experiences/${experience.slug}`}
              key={experience._id}
              className="experiences__item"
            >
              <h2>{experience.name}</h2>

              {experience.summary && (
                <p>{experience.summary}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Experiences;
