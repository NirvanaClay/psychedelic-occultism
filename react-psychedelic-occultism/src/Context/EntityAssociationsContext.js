import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

const EntityAssociationsContext = createContext(null);
const API_URL = 'http://localhost:3001/api';

export const EntityAssociationsProvider = ({
  refModel,
  refId,
  children,
}) => {
  const [associations, setAssociations] = useState([]);
  const [personalAssociations, setPersonalAssociations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refreshAssociations = useCallback(() => {
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAssociations = async () => {
      setLoading(true);
      setError('');
      setAssociations([]);
      setPersonalAssociations([]);

      if (!refModel || !refId) {
        setLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem('token');

        const commonRequest = fetch(
          `${API_URL}/associations/common/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
          { signal: controller.signal }
        );

        const personalRequest = token
          ? fetch(
              `${API_URL}/associations/${encodeURIComponent(refModel)}/${encodeURIComponent(refId)}`,
              {
                signal: controller.signal,
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            )
          : Promise.resolve(null);

        const [commonResponse, personalResponse] = await Promise.all([
          commonRequest,
          personalRequest,
        ]);

        if (
          !commonResponse.ok ||
          (personalResponse && !personalResponse.ok)
        ) {
          throw new Error('Failed to load associations.');
        }

        const commonData = await commonResponse.json();

        const personalData = personalResponse
          ? await personalResponse.json()
          : { associations: [] };

        if (!controller.signal.aborted) {
          setAssociations(commonData.associations || []);
          setPersonalAssociations(personalData.associations || []);
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAssociations();

    return () => controller.abort();
  }, [refModel, refId, refreshVersion]);

  return (
    <EntityAssociationsContext.Provider
      value={{
        refModel,
        refId,
        associations,
        personalAssociations,
        loading,
        error,
        refreshAssociations,
      }}
    >
      {children}
    </EntityAssociationsContext.Provider>
  );
};

export const useEntityAssociations = () => {
  const context = useContext(EntityAssociationsContext);

  if (!context) {
    throw new Error(
      'useEntityAssociations must be used within EntityAssociationsProvider'
    );
  }

  return context;
};
