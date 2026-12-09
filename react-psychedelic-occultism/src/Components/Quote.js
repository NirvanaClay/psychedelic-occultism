
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import AddToWebButton from './AddToWebButton';
import Associations from './Associations';

import { useAuth } from '../Hooks/useAuth';

import {
  fetchQuoteById,
  updateQuote,
} from '../api/quotes.js';

import {
  EntityAssociationsProvider,
} from '../Context/EntityAssociationsContext';

import '../Styles/quote.scss';

const Quote = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);

  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [editReference, setEditReference] = useState('');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadQuote = async () => {
      try {
        setError(null);
        setQuote(null);
        setEditing(false);
        setEditError('');

        const data = await fetchQuoteById(id);

        setQuote(data);
      } catch (error) {
        console.error('Error fetching quote:', error);

        setError(
          error.response?.data?.error ||
          'Failed to fetch quote.'
        );
      }
    };

    loadQuote();
  }, [id]);

  const handleStartEditing = () => {
    setEditText(quote.text);
    setEditReference(quote.reference || '');
    setEditError('');
    setEditing(true);
  };

  const handleCancelEditing = () => {
    setEditing(false);
    setEditError('');
  };

  const handleSaveQuote = async (e) => {
    e.preventDefault();

    if (!editText.trim()) {
      setEditError('Quote text cannot be empty.');
      return;
    }

    setSaving(true);
    setEditError('');

    try {
      const updatedQuote = await updateQuote(id, {
        text: editText.trim(),
        reference: editReference.trim(),
      });

      setQuote(updatedQuote);
      setEditing(false);
    } catch (error) {
      console.error('Error updating quote:', error);

      setEditError(
        error.response?.data?.error ||
        'Failed to update quote.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (error) return <p>{error}</p>;
  if (!quote) return <p>Loading quote...</p>;

  return (
    <EntityAssociationsProvider
      refModel="Quote"
      refId={quote._id}
    >
      <div id="quote-page">
        {editing && user ? (
          <form
            className="quote-edit-form"
            onSubmit={handleSaveQuote}
          >
            <div className="quote-edit-field">
              <label htmlFor="quote-edit-text">
                Quote
              </label>

              <textarea
                id="quote-edit-text"
                value={editText}
                onChange={(e) =>
                  setEditText(e.target.value)
                }
                rows={6}
                disabled={saving}
                required
              />
            </div>

            <div className="quote-edit-field">
              <label htmlFor="quote-edit-reference">
                Reference
              </label>

              <input
                id="quote-edit-reference"
                type="text"
                value={editReference}
                onChange={(e) =>
                  setEditReference(e.target.value)
                }
                placeholder="Chapter, verse, page number, etc."
                disabled={saving}
              />
            </div>

            {editError && (
              <p className="quote-edit-error" role="alert">
                {editError}
              </p>
            )}

            <div className="quote-edit-actions">
              <button
                type="button"
                onClick={handleCancelEditing}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        ) : (
          <blockquote>{quote.text}</blockquote>
        )}

        {quote.person?.name && (
          <p>
            <Link to={`/people/${quote.person.slug}`}>
              {quote.person.name}
            </Link>
          </p>
        )}

        {quote.source?.title && (
          <p>
            <Link to={`/sources/${quote.source._id}`}>
              {quote.source.title}
            </Link>
          </p>
        )}

        {!editing && quote.reference && (
          <p>{quote.reference}</p>
        )}

        <div className="quote-actions">
          <AddToWebButton
            refModel="Quote"
            refId={quote._id}
          >
            Add to Web
          </AddToWebButton>

          {user && !editing && (
            <button
              type="button"
              className="quote-edit-button"
              onClick={handleStartEditing}
              title="Edit Quote"
            >
              <i
                className="fas fa-pencil-alt"
                aria-hidden="true"
              ></i>
              Edit
            </button>
          )}
        </div>

        <Associations
          refModel="Quote"
          refId={quote._id}
          name={quote.text}
        />
      </div>
    </EntityAssociationsProvider>
  );
};

export default Quote;
