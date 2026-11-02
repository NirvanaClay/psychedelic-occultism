const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const entitySchema = new Schema({
  refModel: {
    type: String,
    required: true,
    enum: ['Definition', 'Interpretation', 'Web'],
  },
  refId: {
    type: Schema.Types.ObjectId,
    required: true,
  },
}, { _id: false });

const subjectSchema = new Schema({
  refModel: {
    type: String,
    required: true,
  },
  refId: {
    type: Schema.Types.ObjectId,
    required: true,
  },
}, { _id: false });

const SelectionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  entity: {
    type: entitySchema,
    required: true,
  },

  // Required for Definitions and Interpretations.
  // Other entity types, such as Webs, may not need a subject.
  subject: {
    type: subjectSchema,
    default: undefined,
  },

  isPrimary: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });


// Prevent selecting the same entity twice.
SelectionSchema.index({
  user: 1,
  'entity.refModel': 1,
  'entity.refId': 1,
}, { unique: true });


// Only one primary selection per user, subject,
// and selected entity type.
SelectionSchema.index(
  {
    user: 1,
    'entity.refModel': 1,
    'subject.refModel': 1,
    'subject.refId': 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      isPrimary: true,
    },
  }
);

module.exports = mongoose.model('Selection', SelectionSchema);
