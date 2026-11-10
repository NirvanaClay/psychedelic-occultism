
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import AddToWebButton from './AddToWebButton';
import QuoteSlider from './QuoteSlider';
import Associations from './Associations';
import AddQuote from './AddQuote';
import QuoteList from './QuoteList';
import EntitySearch from './EntitySearch';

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
            `Failed to fetch: ${
              !sourceResponse.ok ? 'source data' : 'quotes'
            }`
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

    const currentPeople = source.people || [];

    const existingIds = currentPeople.map((person) =>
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

      const response = await fetch(
        `${API_URL}/sources/${sourceId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            people: [...existingIds, newPersonId],
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to add author.');
      }

      // Fetch the updated source so people are populated
      // with their names and slugs.
      const updatedResponse = await fetch(
        `${API_URL}/sources/${sourceId}`
      );

      if (!updatedResponse.ok) {
        throw new Error('Failed to refresh source details.');
      }

      const updatedSource = await updatedResponse.json();

      setSource(updatedSource);
      setShowAuthorSearch(false);
    } catch (err) {
      console.error('Error adding author:', err);
      setAuthorError(err.message);
    } finally {
      setSavingAuthor(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!source) {
    return <div>Source not found.</div>;
  }

  const isBook = source.type === 'Book';

  return (
    <div id="source">
      <h1>{source.title}</h1>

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
          <p>No {isBook ? 'author' : 'people'} added yet.</p>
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
          <p role="alert" className="source-author-error">
            {authorError}
          </p>
        )}
      </div>

      {source.image && (
        <img
          className="source-image"
          src={source.image}
          alt={source.title}
        />
      )}

      <p className="source-description">
        {source.description}
      </p>

      <h2>Quotes</h2>

      <QuoteSlider quotes={quotes} showSource={false} />
      <QuoteList quotes={quotes} showSource={false} />

      <AddQuote
        sourceId={sourceId}
        onQuoteAdded={handleQuoteAdded}
      />

      <AddToWebButton
        refModel="Source"
        refId={source._id}
      />

      <Associations
        refModel="Source"
        refId={source._id}
      />
    </div>
  );
};

export default Source;
