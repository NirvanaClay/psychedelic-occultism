const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const InterpretationSchema = new Schema(
  {
    subject: {
      refModel: {
        type: String,
        required: true,
        enum: [
          'Concept',
          'Experience',
          'Association',
          'Web',
          'Source',
          'Technique',
          'Spirituality',
          'Person',
          'Writing',
        ],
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