const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const entitySchema = new Schema({
  refModel: {
    type: String,
    required: true,
  },
  refId: {
    type: Schema.Types.ObjectId,
    required: true,
  },
}, { _id: false });

const AssociationSchema = new Schema({
  entityA: {
    type: entitySchema,
    required: true,
  },

  entityB: {
    type: entitySchema,
    required: true,
  },

  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  // Identifies the author-owned entity for which
  // this association is part of its intended context.
  // Null means an ordinary personal association.
  inherentTo: {
    type: entitySchema,
    default: null,
  },
}, { timestamps: true });

// Normalize entity order to prevent reverse duplicates
AssociationSchema.pre('validate', function () {
  if (!this.entityA || !this.entityB) return;

  const keyA = `${this.entityA.refModel}:${this.entityA.refId}`;
  const keyB = `${this.entityB.refModel}:${this.entityB.refId}`;

  if (keyA > keyB) {
    const temp = this.entityA.toObject();
    this.entityA = this.entityB.toObject();
    this.entityB = temp;
  }
});

// Prevent duplicate relationships for the same user
AssociationSchema.index(
  {
    createdBy: 1,
    'entityA.refModel': 1,
    'entityA.refId': 1,
    'entityB.refModel': 1,
    'entityB.refId': 1,
  },
  { unique: true }
);

module.exports = mongoose.model('Association', AssociationSchema);
