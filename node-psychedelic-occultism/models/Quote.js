const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const QuoteSchema = new Schema({
  text: {
    type: String,
    required: true,
    trim: true,
  },

  person: {
    type: Schema.Types.ObjectId,
    ref: 'Person',
  },

  source: {
    type: Schema.Types.ObjectId,
    ref: 'Source',
  },

  reference: {
    type: String,
    trim: true,
  },

  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },

  likes: {
    type: Number,
    default: 0,
  },

  likedBy: [
    {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('Quote', QuoteSchema);


