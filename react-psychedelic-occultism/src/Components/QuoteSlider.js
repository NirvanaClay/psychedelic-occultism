import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import '../Styles/quoteslider.scss';

import { fetchWebs, updateWeb } from '../api/webs.js';

import AddToWebButton from './AddToWebButton';

const QuoteSlider = ({ quotes = [], showSource = true }) => {
  const [currentQuote, setCurrentQuote] = useState(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [fadeState, setFadeState] = useState('');

  const [webs, setWebs] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const hasMounted = useRef(false);

  useEffect(() => {
    if (quotes.length === 0) {
      setCurrentQuote(null);
      setQuoteIndex(0);
      return;
    }

    setQuoteIndex(0);
    setCurrentQuote(quotes[0]);
    hasMounted.current = true;
  }, [quotes]);

  const handleAddToWeb = async (webId) => {
    if (!currentQuote) return;

    try {
      const selectedWeb = webs.find((web) => web._id === webId);

      if (!selectedWeb) {
        console.error('Web not found');
        return;
      }

      const quoteAlreadyAdded = selectedWeb.nodes.some(
        (node) =>
          node.refModel === 'Quote' &&
          String(node.refId) === String(currentQuote._id)
      );

      if (quoteAlreadyAdded) {
        alert(`This quote is already in ${selectedWeb.title}.`);
        setShowDropdown(false);
        return;
      }

      const updatedWeb = {
        ...selectedWeb,
        nodes: [
          ...selectedWeb.nodes,
          {
            refModel: 'Quote',
            refId: currentQuote._id,
          },
        ],
      };

      const savedWeb = await updateWeb(webId, updatedWeb);

      setWebs((previousWebs) =>
        previousWebs.map((web) =>
          web._id === webId ? savedWeb || updatedWeb : web
        )
      );

      alert(`Quote added to ${selectedWeb.title} successfully!`);
      setShowDropdown(false);
    } catch (error) {
      console.error('Error adding quote to web:', error);
    }
  };

  const fetchRandomQuote = useCallback(() => {
    if (quotes.length <= 1) return;

    const availableIndices = quotes
      .map((_, index) => index)
      .filter((index) => index !== quoteIndex);

    const newIndex =
      availableIndices[
        Math.floor(Math.random() * availableIndices.length)
      ];

    setQuoteIndex(newIndex);
  }, [quotes, quoteIndex]);

  useEffect(() => {
    if (!hasMounted.current || !quotes[quoteIndex]) return;

    setFadeState('fade fade-out');

    const timeoutId = setTimeout(() => {
      setCurrentQuote(quotes[quoteIndex]);
      setFadeState('fade fade-in');
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [quoteIndex, quotes]);


  return (
    <div className="quote-container">
      {currentQuote ? (
        <>
          <div className="quote">
            <p className={`quote-text ${fadeState}`}>{currentQuote.text}</p>

            {currentQuote.person?.name && (
              <p>{currentQuote.person.name}</p>
            )}

            {showSource && currentQuote.source?.title && (
              <p>{currentQuote.source.title}</p>
            )}

            {currentQuote.reference && (
              <p>{currentQuote.reference}</p>
            )}
          </div>

          <div className="quote-icons">
            <AddToWebButton
              refModel="Quote"
              refId={currentQuote._id}
              className="dropdown-trigger"
              title="Add quote to web"
            >
              <img src="/images/Web.png" alt="" />
            </AddToWebButton>

            <button
              type="button"
              onClick={fetchRandomQuote}
              className="refresh-button"
              aria-label="New quote"
              title="New quote"
              disabled={quotes.length <= 1}
            >
              <i className="fas fa-sync-alt refresh-icon"></i>
            </button>
          </div>
        </>
      ) : (
        <div>No quotes available.</div>
      )}
    </div>
  );
}

export default QuoteSlider;
