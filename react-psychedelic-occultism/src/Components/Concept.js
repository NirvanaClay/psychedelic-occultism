import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import Associations from './Associations';
import Definitions from './Definitions';
import Interpretations from './Interpretations';
import EntityAssociations from './EntityAssociations';

import '../Styles/concept.scss';

const Concept = ({ user }) => {
  const { slug } = useParams();

  const [concept, setConcept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [associationVersion, setAssociationVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchConcept = async () => {
      setLoading(true);
      setError(null);
      setConcept(null);

      try {
        const response = await fetch(
          `http://localhost:3001/api/concepts/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch concept');
        }

        const data = await response.json();
        setConcept(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching concept:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchConcept();

    return () => controller.abort();
  }, [slug]);

  if (loading) return <div>Loading concept...</div>;
  if (error) return <div>{error}</div>;
  if (!concept) return <div>Concept not found.</div>;

  return (
    <main className="concept">
      <header className="concept__header">
        <span className="concept__eyebrow">Explore / Concept</span>

        <h1>{concept.name}</h1>

        {concept.summary && (
          <p className="concept__summary">
            {concept.summary}
          </p>
        )}
      </header>

      <div className="concept__content">
        <div className="concept__grid">
          <aside className="concept__column concept__column--left">
            <section className="concept__section">
              <Definitions conceptId={concept._id} user={user} />
            </section>

            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Concept"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>

          <div className="concept__column concept__column--center">
            <section className="concept__section">
              <Interpretations
                refModel="Concept"
                refId={concept._id}
                user={user}
              />
            </section>

            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Writing"
              limit={5}
              refreshKey={associationVersion}
            />
          </div>

          <aside className="concept__column concept__column--right">
            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Report"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Concept"
              refId={concept._id}
              type="Experience"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>
        </div>

        <section className="concept__section concept__section--associations">
          <Associations
            refModel="Concept"
            refId={concept._id}
            name={concept.name}
            onAssociationChange={() =>
              setAssociationVersion((version) => version + 1)
            }
          />
        </section>
      </div>
    </main>
  );
};

export default Concept;