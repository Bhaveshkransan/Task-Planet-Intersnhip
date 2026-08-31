import express from 'express';
import {
  createPost,
  getPosts,
  getPostById,
  toggleLike,
  addComment,
  deleteComment,
  deletePost,
} from '../controllers/postController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Public feed route & Protected create post route
router
  .route('/')
  .get(getPosts)
  .post(protect, upload.single('image'), createPost);

// Single post operations
router
  .route('/:id')
  .get(getPostById)
  .delete(protect, deletePost);

// Like toggle route
router.put('/:id/like', protect, toggleLike);

// Comment routes
router.post('/:id/comment', protect, addComment);
router.delete('/:id/comment/:commentId', protect, deleteComment);

export default router;
