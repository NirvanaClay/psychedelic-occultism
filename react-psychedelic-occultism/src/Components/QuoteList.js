
import { Link } from 'react-router-dom';
import '../Styles/quoteList.scss';

const QuoteList = ({ quotes = [], showSource = true }) => {
  if (quotes.length === 0) {
    return null;
  }

  return (
    <div className="quote-list">
      <h2>All Quotes ({quotes.length})</h2>

      <div className="quote-list-items">
        {quotes.map((quote) => (
          <Link
            key={quote._id}
            to={`/quotes/${quote._id}`}
            className="quote-list-item"
          >
            <blockquote>{quote.text}</blockquote>

            {quote.person?.name && (
              <p>{quote.person.name}</p>
            )}

            {showSource && quote.source?.title && (
              <p>{quote.source.title}</p>
            )}

            {quote.reference && (
              <p>{quote.reference}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuoteList;
