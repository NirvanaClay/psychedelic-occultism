import { createContext, useContext, useState } from 'react';

const AssociationContext = createContext(null);

const STORAGE_KEY = 'selectedAssociationEntity';

export const AssociationProvider = ({ children }) => {
  const [selectedEntity, setSelectedEntity] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);

      if (!saved) return null;

      const parsed = JSON.parse(saved);

      if (!parsed?.refModel || !parsed?.refId) {
        return null;
      }

      return {
        refModel: parsed.refModel,
        refId: parsed.refId,
        name: parsed.name || parsed.refModel,
        isOwner: Boolean(parsed.isOwner),
      };
    } catch {
      return null;
    }
  });

  const selectEntity = (entity) => {
    if (!entity?.refModel || !entity?.refId) {
      return;
    }

    const selection = {
      refModel: entity.refModel,
      refId: entity.refId,
      name: entity.name || entity.refModel,
      isOwner: Boolean(entity.isOwner),
    };

    setSelectedEntity(selection);

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(selection)
    );
  };

  const clearSelection = () => {
    setSelectedEntity(null);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AssociationContext.Provider
      value={{
        selectedEntity,
        selectEntity,
        clearSelection,
      }}
    >
      {children}
    </AssociationContext.Provider>
  );
};

export const useAssociation = () => {
  const context = useContext(AssociationContext);

  if (!context) {
    throw new Error(
      'useAssociation must be used within AssociationProvider'
    );
  }

  return context;
};
