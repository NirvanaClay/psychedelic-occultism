import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import '../Styles/userProfile.scss';

const API_URL = 'http://localhost:3001/api';

const UserProfile = () => {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [selections, setSelections] = useState([]);
  const [interpretationSelections, setInterpretationSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      setUser(null);
      setSelections([]);
      setInterpretationSelections([]);

      try {
        const [
          userResponse,
          selectionsResponse,
          interpretationsResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/auth/user/${id}`, {
            signal: controller.signal,
          }),
          fetch(`${API_URL}/selections/user/${id}?type=Definition`, {
            signal: controller.signal,
          }),
          fetch(`${API_URL}/selections/user/${id}?type=Interpretation`, {
            signal: controller.signal,
          }),
        ]);

        if (!userResponse.ok) {
          throw new Error('Failed to load user profile');
        }

        if (!selectionsResponse.ok) {
          throw new Error('Failed to load selected definitions');
        }

        if (!interpretationsResponse.ok) {
          throw new Error('Failed to load selected interpretations');
        }

        const [
          userData,
          selectionsData,
          interpretationsData,
        ] = await Promise.all([
          userResponse.json(),
          selectionsResponse.json(),
          interpretationsResponse.json(),
        ]);

        if (controller.signal.aborted) return;

        setUser(userData);
        setSelections(selectionsData);
        setInterpretationSelections(interpretationsData);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error loading user profile:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();
  }, [id]);

  // Group selected Definitions by their associated Concept.
  const groupedDefinitions = selections.reduce((groups, selection) => {
    const definition = selection.entity?.refId;

    // The backend populates refId with the Definition document.
    if (!definition || typeof definition !== 'object') {
      return groups;
    }

    const concept = definition.concept;

    if (!concept || typeof concept !== 'object') {
      return groups;
    }

    const conceptId = concept._id;

    if (!groups[conceptId]) {
      groups[conceptId] = {
        concept,
        definitions: [],
      };
    }

    groups[conceptId].definitions.push({
      ...definition,
      isPrimary: selection.isPrimary,
    });

    return groups;
  }, {});

  const conceptGroups = Object.values(groupedDefinitions)
    .sort((a, b) =>
      a.concept.name.localeCompare(b.concept.name)
    )
    .map((group) => ({
      ...group,
      definitions: group.definitions.sort(
        (a, b) => Number(b.isPrimary) - Number(a.isPrimary)
      ),
    }));

    const interpretationGroups = Object.values(
    interpretationSelections.reduce((groups, selection) => {
      const interpretation = selection.entity?.refId;

      if (!interpretation || typeof interpretation !== 'object') {
        return groups;
      }

      const subject = selection.subject;

      if (!subject?.refModel || !subject?.refId) {
        return groups;
      }

      const subjectId =
        typeof subject.refId === 'object'
          ? subject.refId?._id
          : subject.refId;

      const key = `${subject.refModel}:${subjectId}`;

      if (!groups[key]) {
        groups[key] = {
          subject,
          interpretations: [],
        };
      }

      groups[key].interpretations.push({
        ...interpretation,
        isPrimary: selection.isPrimary,
      });

      return groups;
    }, {})
  ).map((group) => ({
    ...group,
    interpretations: group.interpretations.sort(
      (a, b) => Number(b.isPrimary) - Number(a.isPrimary)
    ),
  }));

  if (loading) {
    return <div className="user-profile">Loading profile...</div>;
  }

  if (error) {
    return (
      <div className="user-profile">
        <p role="alert">{error}</p>
      </div>
    );
  }

  if (!user) {
    return <div className="user-profile">User not found.</div>;
  }

  return (
    <div className="user-profile">
      <header className="user-profile__header">
        <h1>{user.username}</h1>
        <p>Selected definitions and understandings</p>
      </header>

      <section className="user-profile__definitions">
        <h2>Definitions</h2>

        {conceptGroups.length === 0 ? (
          <p>This user hasn't selected any definitions yet.</p>
        ) : (
          <div className="user-profile__concepts">
            {conceptGroups.map(({ concept, definitions }) => (
              <article
                className="user-profile__concept"
                key={concept._id}
              >
                <h3>
                  <Link to={`/concepts/${concept.slug}`}>
                    {concept.name}
                  </Link>
                </h3>

                <div className="user-profile__definition-list">
                  {definitions.map((definition) => (
                    <div
                      key={definition._id}
                      className={`user-profile__definition ${
                        definition.isPrimary
                          ? 'user-profile__definition--primary'
                          : ''
                      }`}
                    >
                      {definition.isPrimary && (
                        <span className="user-profile__primary-label">
                          Primary definition
                        </span>
                      )}

                      <p>{definition.content}</p>

                      <span className="user-profile__author">
                        Written by{' '}
                        {definition.createdBy?._id ? (
                          <Link to={`/users/${definition.createdBy._id}`}>
                            {definition.createdBy.username}
                          </Link>
                        ) : (
                          definition.createdBy?.username || 'Unknown'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="user-profile__interpretations">
        <h2>Interpretations</h2>

        {interpretationGroups.length === 0 ? (
          <p>This user hasn't selected any interpretations yet.</p>
        ) : (
          <div className="user-profile__concepts">
            {interpretationGroups.map(({ subject, interpretations }) => (
              <article
                className="user-profile__concept"
                  const key={`${subject.refModel}:${
                    typeof subject.refId === 'object'
                      ? subject.refId?._id
                      : subject.refId
                  }`}
              >
              <h3>
                {subject.refModel === 'Concept' && subject.refId?.slug ? (
                  <Link to={`/concepts/${subject.refId.slug}`}>
                    {subject.refId.name}
                  </Link>
                ) : (
                  `${subject.refModel}: ${
                    typeof subject.refId === 'object'
                      ? subject.refId?._id
                      : subject.refId
                  }`
                )}
              </h3>

                <div className="user-profile__definition-list">
                  {interpretations.map((interpretation) => (
                    <div
                      key={interpretation._id}
                      className={`user-profile__definition ${
                        interpretation.isPrimary
                          ? 'user-profile__definition--primary'
                          : ''
                      }`}
                    >
                      {interpretation.isPrimary && (
                        <span className="user-profile__primary-label">
                          Primary interpretation
                        </span>
                      )}

                      <p>{interpretation.content}</p>

                      <span className="user-profile__author">
                        Written by{' '}
                        {interpretation.createdBy?._id ? (
                          <Link
                            to={`/users/${interpretation.createdBy._id}`}
                          >
                            {interpretation.createdBy.username}
                          </Link>
                        ) : (
                          interpretation.createdBy?.username || 'Unknown'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default UserProfile;
