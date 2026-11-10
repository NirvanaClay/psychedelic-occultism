import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AddToWebButton from './AddToWebButton';
import Associations from './Associations';
import '../Styles/quote.scss';

const Quote = () => {
  const { id } = useParams();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadQuote = async () => {
      try {
        setError(null);
        setQuote(null);

        const response = await fetch(`http://localhost:3001/api/quotes/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch quote');
        }

        setQuote(data);
      } catch (error) {
        console.error('Error fetching quote:', error);
        setError(error.message);
      }
    };

    loadQuote();
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!quote) return <p>Loading quote...</p>;

  return (
    <div id="quote-page">
      <blockquote>{quote.text}</blockquote>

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

      {quote.reference && (
        <p>{quote.reference}</p>
      )}

      <AddToWebButton
        refModel="Quote"
        refId={quote._id}
      >
        Add to Web
      </AddToWebButton>
      <Associations refModel="Quote" refId={quote._id} name={quote.text} />
    </div>
  );
};

export default Quote;
