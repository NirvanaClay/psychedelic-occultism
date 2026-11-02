// const AddQuote = () => {
//   return <div>Add Quote Test</div>;
// };

// export default AddQuote;

import { useState } from 'react';

const AddQuote = ({ sourceId, onQuoteAdded }) => {
  const [text, setText] = useState('');
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:3001/api/sources/${sourceId}/quotes`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            reference,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add quote');
      }

      onQuoteAdded(data);

      setText('');
      setReference('');
    } catch (error) {
      console.error('Error adding quote:', error);
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="add-quote" onSubmit={handleSubmit}>
      <h3>Add Quote</h3>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter quotation..."
        required
      />

      <input
        type="text"
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder="Reference (e.g. I:30–31)"
      />

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Saving...' : 'Save Quote'}
      </button>
    </form>
  );
};

export default AddQuote;

