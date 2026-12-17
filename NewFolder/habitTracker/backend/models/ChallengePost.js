const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  likedAt: { type: Date, default: Date.now },
});

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 300, trim: true },
  createdAt: { type: Date, default: Date.now },
});

const challengePostSchema = new mongoose.Schema(
  {
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challenge',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [500, 'Caption cannot exceed 500 characters'],
      default: '',
    },
    imageUrl: {
      type: String, // relative path: /uploads/filename.jpg
      default: null,
    },
    dayNumber: {
      type: Number, // which day of the challenge this post is for
      default: 1,
    },
    mood: {
      type: String,
      enum: ['amazing', 'good', 'okay', 'tough', 'failed'],
      default: 'good',
    },
    likes: [likeSchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChallengePost', challengePostSchema);
