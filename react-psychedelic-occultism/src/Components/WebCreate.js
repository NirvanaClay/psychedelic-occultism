
import { useState } from "react";
import { createWeb } from "../api/webs.js";
import { useAuth } from "../Hooks/useAuth";
import "../Styles/webCreate.scss";

const WebCreate = () => {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError("You must be logged in to create a web.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createWeb({
        title: title.trim(),
        description,
      });

      setTitle("");
      setDescription("");
    } catch (e) {
      setError(
        e.response?.data?.error || "Failed to create web."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="web-create">
      <header className="web-create__header">
        <h1>Create a Web</h1>
        <p>
          Bring together ideas, experiences, and sources
          through their underlying connections.
        </p>
      </header>

      <form
        className="web-create__form"
        onSubmit={handleSubmit}
      >
        <div className="web-create__field">
          <label htmlFor="web-title">
            Title
            <span className="web-create__optional">
              Optional
            </span>
          </label>

          <input
            id="web-title"
            type="text"
            placeholder="Give your Web a title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <p className="web-create__hint">
            A title will be automatically generated
            if you leave this blank.
          </p>
        </div>

        <div className="web-create__field">
          <label htmlFor="web-description">
            Description
            <span className="web-create__optional">
              Optional
            </span>
          </label>

          <p className="web-create__hint">
            Describe the underlying idea or connection
            that brings the elements of this Web together.
          </p>

          <textarea
            id="web-description"
            placeholder="What connects the elements of this Web?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={8}
          />
        </div>

        {error && (
          <p className="web-create__error" role="alert">
            {error}
          </p>
        )}

        <div className="web-create__actions">
          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Web"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WebCreate;
