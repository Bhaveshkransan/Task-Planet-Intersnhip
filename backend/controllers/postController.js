import Post from '../models/Post.js';

/**
 * @desc    Create a new post
 * @route   POST /api/posts
 * @access  Private (Requires login)
 * @notes   A user can post text, image, or both. Neither is individually mandatory.
 */
export const createPost = async (req, res) => {
  try {
    const { text, imageUrl } = req.body;
    let imagePath = '';

    // Handle image from uploaded file (via multer)
    if (req.file) {
      // Create relative URL accessible via static route
      imagePath = `/uploads/${req.file.filename}`;
    } else if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
      imagePath = imageUrl.trim();
    }

    const trimmedText = text ? text.trim() : '';

    // Validation: Post must have at least text or an image
    if (!trimmedText && !imagePath) {
      return res.status(400).json({
        success: false,
        message: 'A post must contain either text, an image, or both.',
      });
    }

    // Create post in MongoDB 'posts' collection
    const post = await Post.create({
      user: req.user._id,
      username: req.user.name,
      text: trimmedText,
      image: imagePath,
      likes: [],
      comments: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: post,
    });
  } catch (error) {
    console.error('[Create Post Error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating post',
    });
  }
};

/**
 * @desc    Get all public posts with pagination
 * @route   GET /api/posts
 * @access  Public
 * @notes   Returns public feed with username, post content, likes, comments count
 */
export const getPosts = async (req, res) => {
  try {
    // Pagination parameters
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit);

    // Fetch posts sorted by newest first
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        page,
        limit,
        totalPages,
        totalPosts,
        hasMore: page < totalPages,
      },
      data: posts,
    });
  } catch (error) {
    console.error('[Get Posts Error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching posts',
    });
  }
};

/**
 * @desc    Get single post by ID
 * @route   GET /api/posts/:id
 * @access  Public
 */
export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error('[Get Post By ID Error]:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching post',
    });
  }
};

/**
 * @desc    Toggle Like on a post (Like / Unlike)
 * @route   PUT /api/posts/:id/like
 * @access  Private (Requires login)
 * @notes   Saves username and userId of person who liked, returns total count
 */
export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const userIdStr = req.user._id.toString();
    // Check if user has already liked this post
    const existingIndex = post.likes.findIndex(
      (like) => like.userId && like.userId.toString() === userIdStr
    );

    let isLiked = false;

    if (existingIndex > -1) {
      // User has already liked -> Unlike (remove from likes array)
      post.likes.splice(existingIndex, 1);
      isLiked = false;
    } else {
      // Add like with user details
      post.likes.push({
        userId: req.user._id,
        username: req.user.name,
        createdAt: new Date(),
      });
      isLiked = true;
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: isLiked ? 'Post liked' : 'Post unliked',
      data: {
        postId: post._id,
        isLiked,
        likesCount: post.likes.length,
        likes: post.likes,
      },
    });
  } catch (error) {
    console.error('[Toggle Like Error]:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating like',
    });
  }
};

/**
 * @desc    Add a comment to a post
 * @route   POST /api/posts/:id/comment
 * @access  Private (Requires login)
 * @notes   Saves username, userId, text, and timestamp
 */
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot be empty',
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const newComment = {
      userId: req.user._id,
      username: req.user.name,
      text: text.trim(),
      createdAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    // Get the newly added comment (with its generated _id)
    const addedComment = post.comments[post.comments.length - 1];

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: {
        comment: addedComment,
        commentsCount: post.comments.length,
        comments: post.comments,
      },
    });
  } catch (error) {
    console.error('[Add Comment Error]:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error adding comment',
    });
  }
};

/**
 * @desc    Delete a comment from a post
 * @route   DELETE /api/posts/:id/comment/:commentId
 * @access  Private (Comment author or post author)
 */
export const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const commentIndex = post.comments.findIndex(
      (c) => c._id && c._id.toString() === commentId
    );

    if (commentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    const comment = post.comments[commentIndex];

    // Check authorization: must be comment author OR post author
    const isCommentAuthor =
      comment.userId && comment.userId.toString() === req.user._id.toString();
    const isPostAuthor =
      post.user && post.user.toString() === req.user._id.toString();

    if (!isCommentAuthor && !isPostAuthor) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    post.comments.splice(commentIndex, 1);
    await post.save();

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
      data: {
        commentsCount: post.comments.length,
        comments: post.comments,
      },
    });
  } catch (error) {
    console.error('[Delete Comment Error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting comment',
    });
  }
};

/**
 * @desc    Delete post
 * @route   DELETE /api/posts/:id
 * @access  Private (Only post creator)
 */
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Verify creator
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this post',
      });
    }

    await Post.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
      data: { postId: req.params.id },
    });
  } catch (error) {
    console.error('[Delete Post Error]:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting post',
    });
  }
};
