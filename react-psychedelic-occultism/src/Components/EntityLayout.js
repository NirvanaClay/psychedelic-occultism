import EntityAssociations from './EntityAssociations';
import entityLayoutConfig from '../config/entityLayoutConfig';

import '../Styles/entityLayout.scss';

const EntityLayout = ({
  refModel,
  children,
  isOwner = false,
  leftAssociations,
  rightAssociations,
}) => {
  const config = entityLayoutConfig[refModel] || {
    left: [],
    right: [],
  };

  const leftTypes = leftAssociations ?? config.left;
  const rightTypes = rightAssociations ?? config.right;

  return (
    <div className="entity-layout">
      <aside className="entity-layout__column entity-layout__column--left">
        {leftTypes.map((type) => (
          <EntityAssociations
            key={type}
            type={type}
            isOwner={isOwner}
          />
        ))}
      </aside>

      <div className="entity-layout__column entity-layout__column--center">
        {children}
      </div>

      <aside className="entity-layout__column entity-layout__column--right">
        {rightTypes.map((type) => (
          <EntityAssociations
            key={type}
            type={type}
            isOwner={isOwner}
          />
        ))}
      </aside>
    </div>
  );
};

export default EntityLayout;
