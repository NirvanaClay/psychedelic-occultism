import { useEffect, useState } from "react";
import {
  fetchWebById,
  updateWebDetails,
} from "../api/webs.js";
import { Link, useParams } from 'react-router-dom';
import { useAuth } from "../Hooks/useAuth";

import '../Styles/web.scss';

const nodePaths = {
  Person: (item) => `/people/${item.slug}`,
  Source: (item) => `/sources/${item._id}`,
  Quote: (item) => `/quotes/${item._id}`,
  Spirituality: (item) => `/spirituality/${item._id}`,
  Concept: (item) => `/concepts/${item.slug}`,
  Experience: (item) => `/experiences/${item._id}`,
  Writing: (item) => `/writings/${item._id}`,
  Report: (item) => `/reports/${item._id}`,
};

const Web = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [web, setWeb] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    setWeb(null);
    setEditing(false);
    setEditError('');

    const loadWeb = async () => {
      const data = await fetchWebById(id);
      console.log('Fetched web:', data);
      setWeb(data);
    };

    loadWeb();
  }, [id]);

  const userId = user?._id;
  const creatorId = web?.createdBy?._id;

  const isOwner = Boolean(
    userId &&
    creatorId &&
    String(userId) === String(creatorId)
  );

  const handleStartEditing = () => {
    setEditTitle(web.title);
    setEditDescription(web.description || '');
    setEditError('');
    setEditing(true);
  };

  const handleCancelEditing = () => {
    setEditing(false);
    setEditError('');
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();

    if (!editTitle.trim()) {
      setEditError('Title cannot be empty.');
      return;
    }

    setSaving(true);
    setEditError('');

    try {
      const updatedWeb = await updateWebDetails(id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });

      setWeb((currentWeb) => ({
        ...currentWeb,
        title: updatedWeb.title,
        normalizedTitle: updatedWeb.normalizedTitle,
        description: updatedWeb.description,
        updatedAt: updatedWeb.updatedAt,
      }));

      setEditing(false);
    } catch (err) {
      setEditError(
        err.response?.data?.error ||
        'Failed to update Web.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!web) {
    return <p>Loading web...</p>;
  }

  return (
    <div id="web">
      <div className="web-details">
        {editing && isOwner ? (
          <form
            className="web-edit-form"
            onSubmit={handleSaveDetails}
          >
            <div className="web-edit-field">
              <label htmlFor="web-edit-title">
                Title
              </label>

              <input
                id="web-edit-title"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={saving}
                required
              />
            </div>

            <div className="web-edit-field">
              <label htmlFor="web-edit-description">
                Description
              </label>

              <textarea
                id="web-edit-description"
                value={editDescription}
                onChange={(e) =>
                  setEditDescription(e.target.value)
                }
                placeholder="What connects the elements of this Web?"
                rows={6}
                disabled={saving}
              />
            </div>

            {editError && (
              <p className="web-edit-error" role="alert">
                {editError}
              </p>
            )}

            <div className="web-edit-actions">
              <button
                type="button"
                onClick={handleCancelEditing}
                disabled={saving}
              >
                Cancel
              </button>

              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="web-title-row">
              <h1>{web.title}</h1>

              {isOwner && (
                <button
                  type="button"
                  className="web-edit-button"
                  onClick={handleStartEditing}
                  title="Edit Web details"
                >
                  <i
                    className="fas fa-pencil-alt"
                    aria-hidden="true"
                  ></i>
                  Edit
                </button>
              )}
            </div>

            {web.description && (
              <p className="web-description">
                {web.description}
              </p>
            )}
          </>
        )}
      </div>

      <div className="web-nodes">
        {web.nodes.map((node) => {
          const item = node.refId;
          if (!item) return null;

          const getPath = nodePaths[node.refModel];
          const path = getPath ? getPath(item) : null;

          let content;

          switch (node.refModel) {
            case 'Person':
              content = (
                <>
                  <h3>{item.name}</h3>
                  {item.image && (
                    <img src={item.image} alt={item.name} />
                  )}
                  <p>{item.bio}</p>
                </>
              );
              break;

            case 'Source':
              content = (
                <>
                  <h3>{item.title}</h3>
                  {item.image && (
                    <img src={item.image} alt={item.title} />
                  )}
                  <p>{item.description}</p>
                </>
              );
              break;

            case 'Quote':
              content = (
                <>
                  <blockquote>{item.text}</blockquote>
                  {item.person?.name && <p>{item.person.name}</p>}
                  {item.source?.title && <p>{item.source.title}</p>}
                  {item.reference && <p>{item.reference}</p>}
                </>
              );
              break;

            case 'Spirituality':
              content = (
                <>
                  <h3>{item.name}</h3>
                  <p>{item.defaultDescription}</p>
                </>
              );
              break;

            case 'Concept':
              content = (
                <>
                  <h3>{item.name}</h3>
                  {item.summary && <p>{item.summary}</p>}
                </>
              );
              break;

            case 'Experience':
              content = (
                <>
                  <h3>{item.name || item.title}</h3>
                  {item.summary && <p>{item.summary}</p>}
                  {item.description && <p>{item.description}</p>}
                </>
              );
              break;

            case 'Writing':
              content = (
                <>
                  <h3>{item.title}</h3>
                  {item.content && <p>{item.content}</p>}
                </>
              );
              break;

            case 'Report':
              content = (
                <>
                  <h3>{item.title || item.name}</h3>
                  {item.summary && <p>{item.summary}</p>}
                  {item.description && <p>{item.description}</p>}
                </>
              );
              break;

            default:
              return null;
          }

          return (
            <div
              key={`${node.refModel}-${item._id}`}
              className={`web-node web-node--${node.refModel.toLowerCase()}`}
            >
              {path ? (
                <Link to={path} className="web-node-link">
                  {content}
                </Link>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Web;
