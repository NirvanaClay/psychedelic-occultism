import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import AddToWebButton from './AddToWebButton';
import Associations from './Associations';
import Interpretations from './Interpretations';

import '../Styles/experience.css';

const Experience = ({ user }) => {
  const { id: experienceId } = useParams();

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
          `http://localhost:3001/api/experiences/${experienceId}`,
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
  }, [experienceId]);

  if (loading) return <div>Loading experience...</div>;
  if (error) return <div>{error}</div>;
  if (!experience) return <div>Experience not found.</div>;

  return (
    <div id="experience">
      <header className="experience__header">
        <h1>{experience.title}</h1>

        <p className="experience__type">
          {experience.type}
        </p>
      </header>

      <div className="experience__content">
        <p>{experience.content}</p>
      </div>

      <AddToWebButton
        refModel="Experience"
        refId={experience._id}
      />

      <Interpretations
        refModel="Experience"
        refId={experience._id}
        user={user}
      />

      <Associations
        refModel="Experience"
        refId={experience._id}
      />
    </div>
  );
};

export default Experience;
