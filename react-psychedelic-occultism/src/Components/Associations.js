import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EntitySearch from './EntitySearch';
import { getEntityUrl } from '../config/entityRoutes';
import '../Styles/associations.scss';

const API_URL = 'http://localhost:3001/api';

const Associations = ({ refModel, refId, isOwner = false }) => {
  const [associations, setAssociations] = useState([]);
  const [commonAssociations, setCommonAssociations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [associationMode, setAssociationMode] = useState('personal');

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  });

  const fetchAssociations = useCallback(async (signal) => {
    if (!refModel || !refId) {
      setAssociations([]);
      setCommonAssociations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      const commonRequest = fetch(
        `${API_URL}/associations/common/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
        { signal }
      );

      const personalRequest = token
        ? fetch(
            `${API_URL}/associations/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
            { headers: getHeaders(), signal }
          )
        : Promise.resolve(null);

      const [commonResponse, personalResponse] = await Promise.all([
        commonRequest,
        personalRequest,
      ]);

      if (!commonResponse.ok || (personalResponse && !personalResponse.ok)) {
        throw new Error('Failed to load associations');
      }

      const commonData = await commonResponse.json();
      const personalData = personalResponse
        ? await personalResponse.json()
        : { associations: [] };

      if (signal?.aborted) return;

      setCommonAssociations(commonData.associations || []);
      setAssociations(personalData.associations || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [refModel, refId]);

  useEffect(() => {
    const controller = new AbortController();

    fetchAssociations(controller.signal);

    return () => controller.abort();
  }, [fetchAssociations]);

  const getAssociatedEntity = (association) => {
    const isEntityA =
      association.entityA.refModel === refModel &&
      String(association.entityA.refId) === String(refId);

    return isEntityA ? association.entityB : association.entityA;
  };

  const isPersonallyAssociated = (entity) =>
    associations.some((association) => {
      const associated = getAssociatedEntity(association);

      return (
        associated.refModel === entity.refModel &&
        String(associated.refId) === String(entity.refId)
      );
    });


const handleAdd = async (entity, mode = associationMode) => {
  if (saving) return;

  if (!localStorage.getItem('token')) {
    setError('Please log in or create an account to add associations.');
    return;
  }

  setSaving(true);
  setError('');

  try {
    const response = await fetch(`${API_URL}/associations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        subject: { refModel, refId },
        association: {
          refModel: entity.refModel,
          refId: entity.refId,
        },
        ...(mode === 'inherent' && isOwner
          ? { inherentTo: { refModel, refId } }
          : {}),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to add association');
    }

    await fetchAssociations();
    setShowSearch(false);
  } catch (err) {
    setError(err.message);
  } finally {
    setSaving(false);
  }
};


  const handleRemove = async (entity) => {
    if (saving) return;

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/associations/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
        {
          method: 'DELETE',
          headers: getHeaders(),
          body: JSON.stringify({
            associationRefModel: entity.refModel,
            associationRefId: entity.refId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to remove association');
      }

      await fetchAssociations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const renderEntityName = (entity) => {
    const entityUrl = getEntityUrl(entity);

    return entityUrl ? (
      <Link to={entityUrl} className="associations__name">
        {entity.name || 'Unnamed entity'}
      </Link>
    ) : (
      <span className="associations__name">
        {entity.name || 'Unnamed entity'}
      </span>
    );
  };

  return (
    <section className="associations">
      <div className="associations__header">
        <h2>Associations</h2>

        <button
          type="button"
          onClick={() => {
            if (!localStorage.getItem('token')) {
              setError('Please log in or create an account to add associations.');
              return;
            }

            setError('');
            setShowSearch((current) => !current);
          }}
          disabled={saving || !refId}
        >
          {showSearch ? 'Cancel' : 'Add Association'}
        </button>
      </div>

      {showSearch && (
        <div className="associations__search">
          {isOwner && (
            <div className="associations__mode">
              <label>
                <input
                  type="radio"
                  name="associationMode"
                  value="personal"
                  checked={associationMode === 'personal'}
                  onChange={() => setAssociationMode('personal')}
                />
                Personal association
              </label>

              <label>
                <input
                  type="radio"
                  name="associationMode"
                  value="inherent"
                  checked={associationMode === 'inherent'}
                  onChange={() => setAssociationMode('inherent')}
                />
                Inherent to this content
              </label>
            </div>
          )}

          <EntitySearch
            onSelect={handleAdd}
            excludeEntity={{ refModel, refId }}
          />

          {saving && <p>Saving association...</p>}
        </div>
      )}


      {error && (
        <p className="associations__error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading associations...</p>
      ) : (
        <>        
          <h3>Author's Associations</h3>

          {commonAssociations.filter((entity) => entity.inherent).length === 0 ? (
            <p className="associations__empty">
              No author-defined associations yet.
            </p>
          ) : (
            <ul className="associations__list">
              {commonAssociations
                .filter((entity) => entity.inherent)
                .map((entity) => (
                  <li
                    key={`${entity.refModel}:${entity.refId}`}
                    className="associations__item"
                  >
                    <div className="associations__details">
                      {renderEntityName(entity)}

                      <span className="associations__type">
                        {entity.refModel} · {entity.count}{' '}
                        {entity.count === 1 ? 'user' : 'users'}
                      </span>
                    </div>

                    {isOwner && (
                      <span className="associations__type">
                        Author-defined
                      </span>
                    )}
                  </li>
                ))}
            </ul>
          )}

          <h3>Your Associations</h3>

          {associations.length === 0 ? (
            <p className="associations__empty">
              {localStorage.getItem('token')
                ? 'You have not added any associations yet.'
                : 'Log in or create an account to build your own associations.'}
            </p>
          ) : (
            <ul className="associations__list">
              {associations.map((association) => {
                const entity = getAssociatedEntity(association);

                return (
                  <li
                    key={association._id}
                    className="associations__item"
                  >  
                    <div className="associations__details">
                      {renderEntityName(entity)}

                      <span className="associations__type">
                        {entity.refModel}
                      </span>

                      {association.inherentTo && (
                        <span className="associations__type">
                          Inherent
                        </span>
                      )}
                    </div>
                    
                    {isOwner && !association.inherentTo && (
                      <button
                        type="button"
                        onClick={() => handleAdd(entity, 'inherent')}
                        disabled={saving}
                      >
                        Make Inherent
                      </button>
                    )}

                    <button
                      type="button"
                      className="associations__remove"
                      onClick={() => handleRemove(entity)}
                      disabled={saving}
                      aria-label={`Remove association with ${entity.name || entity.refModel}`}
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <h3>Common Associations</h3>

          {commonAssociations.length === 0 ? (
            <p className="associations__empty">
              No community associations yet.
            </p>
          ) : (
            <ul className="associations__list">
              {commonAssociations.map((entity) => {
                const associated = isPersonallyAssociated(entity);

                return (
                  <li
                    key={`${entity.refModel}:${entity.refId}`}
                    className="associations__item"
                  >
                    <div className="associations__details">
                      {renderEntityName(entity)}

                      <span className="associations__type">
                        {entity.refModel} · {entity.count}{' '}
                        {entity.count === 1 ? 'user' : 'users'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(entity)}
                      disabled={saving || associated}
                    >
                      {associated ? 'Associated' : 'Associate'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
};

export default Associations;
