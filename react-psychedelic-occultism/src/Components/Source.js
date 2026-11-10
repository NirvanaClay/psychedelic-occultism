import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import AddToWebButton from './AddToWebButton';
import QuoteSlider from './QuoteSlider';
import Associations from './Associations';
import AddQuote from './AddQuote';
import QuoteList from './QuoteList';
import EntitySearch from './EntitySearch';
import EntityAssociations from './EntityAssociations';

import '../Styles/source.scss';

const API_URL = 'http://localhost:3001/api';

const Source = () => {
  const { id: sourceId } = useParams();

  const [source, setSource] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showAuthorSearch, setShowAuthorSearch] = useState(false);
  const [savingAuthor, setSavingAuthor] = useState(false);
  const [authorError, setAuthorError] = useState('');
  const [associationVersion, setAssociationVersion] = useState(0);

  useEffect(() => {
    if (!sourceId) return;

    const controller = new AbortController();

    const fetchSourceDetails = async () => {
      setLoading(true);
      setError(null);
      setSource(null);

      try {
        const [sourceResponse, quotesResponse] = await Promise.all([
          fetch(`${API_URL}/sources/${sourceId}`, {
            signal: controller.signal,
          }),
          fetch(`${API_URL}/sources/${sourceId}/quotes`, {
            signal: controller.signal,
          }),
        ]);

        if (!sourceResponse.ok || !quotesResponse.ok) {
          throw new Error(
            !sourceResponse.ok
              ? 'Failed to fetch source data.'
              : 'Failed to fetch quotes.'
          );
        }

        const sourceData = await sourceResponse.json();
        const quotesData = await quotesResponse.json();

        if (!controller.signal.aborted) {
          setSource(sourceData);
          setQuotes(quotesData);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching source details:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSourceDetails();

    return () => controller.abort();
  }, [sourceId]);

  const handleQuoteAdded = (newQuote) => {
    setQuotes((previousQuotes) => [...previousQuotes, newQuote]);
  };

  const handleAddAuthor = async (entity) => {
    if (entity.refModel !== 'Person' || savingAuthor) return;

    setAuthorError('');

    const existingIds = (source.people || []).map((person) =>
      String(person._id || person)
    );

    const newPersonId = String(entity.refId);

    if (existingIds.includes(newPersonId)) {
      setAuthorError('This person is already associated with the source.');
      return;
    }

    setSavingAuthor(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('You must be logged in to add an author.');
      }

      const response = await fetch(`${API_URL}/sources/${sourceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          people: [...existingIds, newPersonId],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add author.');
      }

      const updatedResponse = await fetch(
        `${API_URL}/sources/${sourceId}`
      );

      if (!updatedResponse.ok) {
        throw new Error('Failed to refresh source details.');
      }

      const updatedSource = await updatedResponse.json();

      setSource(updatedSource);
      setShowAuthorSearch(false);
      setAssociationVersion((version) => version + 1);
    } catch (err) {
      console.error('Error adding author:', err);
      setAuthorError(err.message);
    } finally {
      setSavingAuthor(false);
    }
  };

  if (loading) {
    return <div id="source">Loading source...</div>;
  }

  if (error) {
    return <div id="source">Error: {error}</div>;
  }

  if (!source) {
    return <div id="source">Source not found.</div>;
  }

  const isBook = source.type === 'Book';

  return (
    <article id="source">
      <header className="source-header">
        <span className="source-eyebrow">
          Explore / Source
        </span>

        <h1>{source.title}</h1>

        <div className="source-meta">
          <span>{source.type}</span>
        </div>

        <div className="source-authors">
          <h2>{isBook ? 'Author' : 'People'}</h2>

          {source.people?.length > 0 ? (
            <p>
              {source.people.map((person, index) => (
                <React.Fragment key={person._id}>
                  {index > 0 && ', '}
                  <Link to={`/people/${person.slug}`}>
                    {person.name}
                  </Link>
                </React.Fragment>
              ))}
            </p>
          ) : (
            <p>
              No {isBook ? 'author' : 'people'} added yet.
            </p>
          )}

          {!showAuthorSearch ? (
            <button
              type="button"
              onClick={() => {
                setAuthorError('');
                setShowAuthorSearch(true);
              }}
            >
              + Add {isBook ? 'Author' : 'Person'}
            </button>
          ) : (
            <div className="source-author-search">
              <h3>
                Find {isBook ? 'an Author' : 'a Person'}
              </h3>

              <EntitySearch
                fixedType="Person"
                onSelect={handleAddAuthor}
              />

              {savingAuthor && <p>Saving...</p>}

              <button
                type="button"
                onClick={() => {
                  setShowAuthorSearch(false);
                  setAuthorError('');
                }}
                disabled={savingAuthor}
              >
                Cancel
              </button>
            </div>
          )}

          {authorError && (
            <p
              role="alert"
              className="source-author-error"
            >
              {authorError}
            </p>
          )}
        </div>
      </header>

      <div className="source-layout">
        <div className="source-grid">
          <aside className="source-column source-column--left">
            <EntityAssociations
              refModel="Source"
              refId={source._id}
              type="Concept"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Source"
              refId={source._id}
              type="Experience"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>

          <main className="source-column source-column--center">
            <section className="source-section source-section--details">
              {source.image && (
                <img
                  className="source-image"
                  src={source.image}
                  alt={source.title}
                />
              )}

              {source.description && (
                <p className="source-description">
                  {source.description}
                </p>
              )}

              <AddToWebButton
                refModel="Source"
                refId={source._id}
              />
            </section>

            <section className="source-section source-section--quotes">
              <h2>Quotes</h2>

              <QuoteSlider
                quotes={quotes}
                showSource={false}
              />

              <QuoteList
                quotes={quotes}
                showSource={false}
              />

              <AddQuote
                sourceId={sourceId}
                onQuoteAdded={handleQuoteAdded}
              />
            </section>
          </main>

          <aside className="source-column source-column--right">
            <EntityAssociations
              refModel="Source"
              refId={source._id}
              type="Writing"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Source"
              refId={source._id}
              type="Person"
              limit={5}
              refreshKey={associationVersion}
            />

            <EntityAssociations
              refModel="Source"
              refId={source._id}
              type="Report"
              limit={5}
              refreshKey={associationVersion}
            />
          </aside>
        </div>

        <section className="source-section source-section--associations">
          <Associations
            refModel="Source"
            refId={source._id}
          />
        </section>
      </div>
    </article>
  );
};

export default Source;

