
import { createContext, useContext, useState } from 'react';

const AssociationContext = createContext(null);

export const AssociationProvider = ({ children }) => {
  const [selectedEntity, setSelectedEntity] = useState(() => {
    try {
      const saved = sessionStorage.getItem('selectedAssociationEntity');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const selectEntity = (entity) => {
    const selection = {
      refModel: entity.refModel,
      refId: entity.refId,
      name: entity.name,
    };

    setSelectedEntity(selection);
    sessionStorage.setItem('selectedAssociationEntity', JSON.stringify(selection));
  };

  const clearSelection = () => {
    setSelectedEntity(null);
    sessionStorage.removeItem('selectedAssociationEntity');
  };

  return (
    <AssociationContext.Provider
      value={{ selectedEntity, selectEntity, clearSelection }}
    >
      {children}
    </AssociationContext.Provider>
  );
};

export const useAssociation = () => {
  const context = useContext(AssociationContext);

  if (!context) {
    throw new Error('useAssociation must be used within AssociationProvider');
  }

  return context;
};
