
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import Associations from './Associations';
import Interpretations from './Interpretations';

import '../Styles/experience.scss';

const Experience = ({ user }) => {
  const { slug } = useParams();

  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchExperience = async () => {
      setLoading(true);
      setError(null);
      setExperience(null);

      try {
        const response = await fetch(
          `http://localhost:3001/api/experiences/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch experience');
        }

        const data = await response.json();
        setExperience(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching experience:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchExperience();

    return () => controller.abort();
  }, [slug]);

  if (loading) return <div>Loading experience...</div>;
  if (error) return <div>{error}</div>;
  if (!experience) return <div>Experience not found.</div>;

  return (
    <main className="experience">
      <header className="experience__header">
        <span className="experience__eyebrow">
          Explore / Experience
        </span>

        <h1>{experience.name}</h1>

        {experience.summary && (
          <p className="experience__summary">
            {experience.summary}
          </p>
        )}
      </header>

      <div className="experience__content">
        <section className="experience__section">
          <Interpretations
            refModel="Experience"
            refId={experience._id}
            user={user}
          />
        </section>

        <section className="experience__section">
          <Associations
            refModel="Experience"
            refId={experience._id}
            name={experience.name}
          />
        </section>
      </div>
    </main>
  );
};

export default Experience;
