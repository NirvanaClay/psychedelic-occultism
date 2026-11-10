
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import Associations from './Associations';

import '../Styles/substance.scss';

const Substance = () => {
  const { slug } = useParams();

  const [substance, setSubstance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubstance = async () => {
      setLoading(true);
      setError(null);
      setSubstance(null);

      try {
        const response = await fetch(
          `http://localhost:3001/api/substances/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch substance');
        }

        const data = await response.json();
        setSubstance(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching substance:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSubstance();

    return () => controller.abort();
  }, [slug]);

  if (loading) return <div>Loading substance...</div>;
  if (error) return <div>{error}</div>;
  if (!substance) return <div>Substance not found.</div>;

  return (
    <main className="substance">
      <header className="substance__header">
        <span className="substance__eyebrow">
          Explore / Substance
        </span>

        <h1>{substance.name}</h1>

        {substance.summary && (
          <p className="substance__summary">
            {substance.summary}
          </p>
        )}
      </header>

      <div className="substance__content">

        <section className="substance__section">
          <Associations
            refModel="Substance"
            refId={substance._id}
          />
        </section>
      </div>
    </main>
  );
};

export default Substance;
