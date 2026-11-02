const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const DefinitionSchema = new Schema(
  {
    concept: {
      type: Schema.Types.ObjectId,
      ref: 'Concept',
      required: true,
      index: true,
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
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Definition', DefinitionSchema);
