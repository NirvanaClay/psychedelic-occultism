const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ExperienceSchema = new Schema(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        'Dream',
        'Psychedelic',
        'Meditation',
        'Mystical',
        'Synchronicity',
        'Other',
      ],
      required: true,
    },

    tags: [{
      type: String,
      trim: true,
    }],

    visibility: {
      type: String,
      enum: [
        'Public',
        'Members Only',
        'Friends Only',
        'Private',
      ],
      default: 'Public',
    },

    anonymous: {
      type: Boolean,
      default: false,
    },

    date: {
      type: Date,
    },

    likedBy: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
  }, { timestamps: true }
);

module.exports = mongoose.model('Experience', ExperienceSchema);
