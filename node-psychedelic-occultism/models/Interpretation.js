const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const entityDefinitions = require('../config/entityDefinitions');

const interpretableTypes = Object.keys(entityDefinitions).filter(
  (type) => entityDefinitions[type].interpretable
);

const InterpretationSchema = new Schema(
  {
    subject: {
      refModel: {
        type: String,
        required: true,
        enum: interpretableTypes,
      },
      refId: {
        type: Schema.Types.ObjectId,
        required: true,
      },
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

InterpretationSchema.index({
  'subject.refModel': 1,
  'subject.refId': 1,
});

module.exports = mongoose.model('Interpretation', InterpretationSchema);