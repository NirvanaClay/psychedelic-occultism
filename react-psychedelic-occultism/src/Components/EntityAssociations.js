import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getEntityUrl } from '../config/entityRoutes';

import '../Styles/entityAssociations.scss';

const SECTION_CONFIG = {
  Writing: {
    title: 'Writings',
    empty: 'No writings associated yet.',
    allLabel: 'See all associated writings',
  },
  Report: {
    title: 'Reports',
    empty: 'No reports associated yet.',
    allLabel: 'See all associated reports',
  },
  Concept: {
    title: 'Related Concepts',
    empty: 'No related concepts yet.',
    allLabel: 'See all related concepts',
  },
  Experience: {
    title: 'Related Experiences',
    empty: 'No related experiences yet.',
    allLabel: 'See all related experiences',
  },
  Source: {
    title: 'Sources',
    empty: 'No sources associated yet.',
    allLabel: 'See all associated sources',
  },
  Person: {
    title: 'People',
    empty: 'No people associated yet.',
    allLabel: 'See all associated people',
  },
};

const EntityAssociations = ({
  refModel,
  refId,
  type,
  limit = 5,
  refreshKey = 0,
}) => {
  const [associations, setAssociations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAssociations = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `http://localhost:3001/api/associations/common/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to load associated content.');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setAssociations(data.associations || []);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (refModel && refId) {
      fetchAssociations();
    }

    return () => controller.abort();
  }, [refModel, refId, refreshKey]);

  useEffect(() => {
    setShowAll(false);
  }, [refModel, refId, type]);

  const config = SECTION_CONFIG[type];

  if (!config) return null;

  const items = associations
    .filter((entity) => entity.refModel === type)
    .sort((a, b) => {
      if (a.inherent !== b.inherent) {
        return a.inherent ? -1 : 1;
      }

      return b.count - a.count;
    });

  const visibleItems = showAll ? items : items.slice(0, limit);

  return (
    <section className="entity-associations">
      <div className="entity-associations__header">
        <h2>{config.title}</h2>

        {!loading && !error && (
          <span className="entity-associations__count">
            {items.length}
          </span>
        )}
      </div>

      {loading ? (
        <p className="entity-associations__empty">Loading...</p>
      ) : error ? (
        <p className="entity-associations__error" role="alert">
          {error}
        </p>
      ) : items.length === 0 ? (
        <p className="entity-associations__empty">
          {config.empty}
        </p>
      ) : (
        <>
          <ul className="entity-associations__list">
            {visibleItems.map((entity) => {
              const url = getEntityUrl(entity);

              return (
                <li
                  key={`${entity.refModel}:${entity.refId}`}
                  className="entity-associations__item"
                >
                  <div className="entity-associations__details">
                    {url ? (
                      <Link to={url}>
                        {entity.name}
                      </Link>
                    ) : (
                      <span>{entity.name}</span>
                    )}

                    <span className="entity-associations__meta">
                      {entity.inherent
                        ? 'Author-defined'
                        : 'Community association'}
                      {' · '}
                      {entity.count}
                      {entity.count === 1 ? ' user' : ' users'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {items.length > limit && (
            <button
              type="button"
              className="entity-associations__view-all"
              onClick={() => setShowAll((current) => !current)}
            >
              {showAll ? 'Show fewer' : config.allLabel}
              <span aria-hidden="true">
                {showAll ? ' ↑' : ' →'}
              </span>
            </button>
          )}
        </>
      )}
    </section>
  );
};

export default EntityAssociations;