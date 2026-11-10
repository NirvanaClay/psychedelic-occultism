const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Association = require('../models/Association');
const protect = require('../middleware/authMiddleware');
const entityTypes = require('../config/entityTypes');

const validateEntity = async (entity) => {
  if (
    !entity ||
    !entityTypes[entity.refModel] ||
    !mongoose.isValidObjectId(entity.refId)
  ) {
    return false;
  }

  const Model = entityTypes[entity.refModel].model;

  return await Model.exists({ _id: entity.refId });
};


const canDefineInherentAssociation = async (entity, userId) => {
  const config = entityTypes[entity.refModel];

  if (!config?.inherentAssociations) {
    return false;
  }

  const document = await config.model
    .findById(entity.refId)
    .select('createdBy')
    .lean();

  return (
    document?.createdBy &&
    String(document.createdBy) === String(userId)
  );
};


router.get('/common/:refModel/:refId', async (req, res) => {
  try {
    const { refModel, refId } = req.params;

    if (!entityTypes[refModel] || !mongoose.isValidObjectId(refId)) {
      return res.status(400).json({ error: 'Invalid entity' });
    }

    const associations = await Association.find({
      $or: [
        { 'entityA.refModel': refModel, 'entityA.refId': refId },
        { 'entityB.refModel': refModel, 'entityB.refId': refId },
      ],
    }).lean();

    const grouped = new Map();

    for (const association of associations) {
      const isEntityA =
        association.entityA.refModel === refModel &&
        String(association.entityA.refId) === String(refId);

      const entity = isEntityA
        ? association.entityB
        : association.entityA;

      const key = `${entity.refModel}:${entity.refId}`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          refModel: entity.refModel,
          refId: entity.refId,
          users: new Set(),
          inherent: false,
        });
      }

      grouped.get(key).users.add(String(association.createdBy));
      const inherentTo = association.inherentTo;

      if (
        inherentTo &&
        inherentTo.refModel === refModel &&
        String(inherentTo.refId) === String(refId)
      ) {
        grouped.get(key).inherent = true;
      }
    }

    const commonAssociations = [];

    for (const item of grouped.values()) {
      const config = entityTypes[item.refModel];
      if (!config) continue;

      const document = await config.model
        .findById(item.refId)
        .select([
          config.displayField,
          config.fallbackDisplayField,
          'slug',
          'image',
        ].filter(Boolean).join(' '))
        .lean();

      if (!document) continue;

      commonAssociations.push({
        refModel: item.refModel,
        refId: item.refId,
        name: String(
          document[config.displayField] ||
          document[config.fallbackDisplayField] ||
          'Untitled'
        ).slice(0, 150),
        slug: document.slug || '',
        count: item.users.size,
        inherent: item.inherent,
      });
    }

    commonAssociations.sort((a, b) => b.count - a.count);

    res.json({ associations: commonAssociations });
  } catch (error) {
    console.error('Error fetching common associations:', error);
    res.status(500).json({ error: 'Failed to fetch common associations' });
  }
});

// Get the logged-in user's associations for a specific entity
router.get('/:refModel/:refId', protect, async (req, res) => {
  try {
    const { refModel, refId } = req.params;

    if (!mongoose.isValidObjectId(refId)) {
      return res.status(400).json({
        error: 'Invalid entity ID',
      });
    }

    const associations = await Association.find({
      createdBy: req.user.userId,
      $or: [
        {
          'entityA.refModel': refModel,
          'entityA.refId': refId,
        },
        {
          'entityB.refModel': refModel,
          'entityB.refId': refId,
        },
      ],
    }).lean();

    // Retrieve the corresponding entity information
    const populatedAssociations = await Promise.all(
      associations.map(async (association) => {

    const populateEntity = async (entity) => {
      const config = entityTypes[entity.refModel];

      if (!config) {
        return {
          ...entity,
          name: '',
          slug: '',
          image: '',
        };
      }

      const Model = config.model;

      const document = await Model.findById(entity.refId)
        .select([
          config.displayField,
          config.fallbackDisplayField,
          'slug',
          'image',
        ].filter(Boolean).join(' '))
        .lean();

      return {
        refModel: entity.refModel,
        refId: entity.refId,
        name: String(
          document?.[config.displayField] ||
          document?.[config.fallbackDisplayField] ||
          'Untitled'
        ).slice(0, 150),
        slug: document?.slug || '',
        image: document?.image || '',
      };
    };

        return {
          ...association,
          entityA: await populateEntity(association.entityA),
          entityB: await populateEntity(association.entityB),
        };
      })
    );

    res.json({ associations: populatedAssociations });

  } catch (error) {
    console.error('Error fetching associations:', error);
    res.status(500).json({
      error: 'Server error',
    });
  }
});


router.post('/', protect, async (req, res) => {
  try {
    const { subject, association, inherentTo = null } = req.body;

    const [validSubject, validAssociation] = await Promise.all([
      validateEntity(subject),
      validateEntity(association),
    ]);

    if (!validSubject || !validAssociation) {
      return res.status(400).json({
        error: 'Invalid or nonexistent entity',
      });
    }

    const sameEntity = (a, b) =>
      a.refModel === b.refModel &&
      String(a.refId) === String(b.refId);

    if (sameEntity(subject, association)) {
      return res.status(400).json({
        error: 'An entity cannot be associated with itself',
      });
    }

    if (inherentTo !== null) {
      if (
        !inherentTo ||
        !mongoose.isValidObjectId(inherentTo.refId) ||
        !entityTypes[inherentTo.refModel] ||
        (
          !sameEntity(inherentTo, subject) &&
          !sameEntity(inherentTo, association)
        )
      ) {
        return res.status(400).json({
          error: 'Invalid inherent association target',
        });
      }

      const authorized = await canDefineInherentAssociation(
        inherentTo,
        req.user.userId
      );

      if (!authorized) {
        return res.status(403).json({
          error: 'You cannot define inherent associations for this entity',
        });
      }
    }

    const subjectKey = `${subject.refModel}:${subject.refId}`;
    const associationKey = `${association.refModel}:${association.refId}`;

    const [entityA, entityB] =
      subjectKey < associationKey
        ? [subject, association]
        : [association, subject];

    const existingAssociation = await Association.findOne({
      createdBy: req.user.userId,
      'entityA.refModel': entityA.refModel,
      'entityA.refId': entityA.refId,
      'entityB.refModel': entityB.refModel,
      'entityB.refId': entityB.refId,
    });

    if (existingAssociation) {
      if (inherentTo !== null) {
        if (existingAssociation.inherentTo) {
          return res.status(409).json({
            error: 'This association is already defined as inherent',
          });
        }

        existingAssociation.inherentTo = inherentTo;
        await existingAssociation.save();

        return res.json(existingAssociation);
      }

      return res.status(400).json({
        error: 'This association already exists',
      });
    }

    const newAssociation = await Association.create({
      entityA,
      entityB,
      createdBy: req.user.userId,
      inherentTo,
    });

    res.status(201).json(newAssociation);

  } catch (error) {
    console.error('Error adding association:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'This association already exists',
      });
    }

    res.status(500).json({
      error: 'Failed to add association',
    });
  }
});


// Remove an association from either direction
router.delete('/:refModel/:refId', protect, async (req, res) => {
  try {
    const { refModel, refId } = req.params;
    const { associationRefModel, associationRefId } = req.body;

    if (
      !entityTypes[refModel] ||
      !entityTypes[associationRefModel]
    ) {
      return res.status(400).json({
        error: 'Invalid entity type',
      });
    }

    if (
      !mongoose.isValidObjectId(refId) ||
      !mongoose.isValidObjectId(associationRefId)
    ) {
      return res.status(400).json({
        error: 'Invalid association IDs',
      });
    }

    const deletedAssociation = await Association.findOneAndDelete({
      createdBy: req.user.userId,
      $or: [
        {
          'entityA.refModel': refModel,
          'entityA.refId': refId,
          'entityB.refModel': associationRefModel,
          'entityB.refId': associationRefId,
        },
        {
          'entityA.refModel': associationRefModel,
          'entityA.refId': associationRefId,
          'entityB.refModel': refModel,
          'entityB.refId': refId,
        },
      ],
    });

    if (!deletedAssociation) {
      return res.status(404).json({
        error: 'Association not found',
      });
    }

    res.json({
      message: 'Association deleted successfully',
      association: deletedAssociation,
    });

  } catch (error) {
    console.error('Error removing association:', error);
    res.status(500).json({
      error: 'Failed to remove association',
    });
  }
});

module.exports = router;