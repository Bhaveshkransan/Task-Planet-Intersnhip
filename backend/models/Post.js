import mongoose from 'mongoose';

/**
 * Embedded Comment Subdocument Schema
 * Kept inside Post schema to strictly maintain ONLY 2 collections (users & posts).
 */
const commentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: [true, 'Username is required for comments'],
  },
  text: {
    type: String,
    required: [true, 'Comment text cannot be empty'],
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Embedded Like Subdocument Schema
 * Stores userId, username, and timestamp of likes
 */
const likeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: [true, 'Username is required for likes'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Post Schema (Collection: 'posts')
 * Strict Assignment Constraint: Only 2 collections in the DB (Users & Posts).
 */
const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    likes: [likeSchema],
    comments: [commentSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual helper properties for total counts
postSchema.virtual('likesCount').get(function () {
  return this.likes ? this.likes.length : 0;
});

postSchema.virtual('commentsCount').get(function () {
  return this.comments ? this.comments.length : 0;
});

// Index for fast feed retrieval and sorting
postSchema.index({ createdAt: -1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
