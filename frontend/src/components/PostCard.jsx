import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardMedia,
  CardActions,
  Avatar,
  Typography,
  IconButton,
  Button,
  Box,
  Divider,
  TextField,
  Collapse,
  Menu,
  MenuItem,
  ListItemIcon,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  ChatBubbleOutline as CommentIcon,
  Share as ShareIcon,
  MoreVert as MoreVertIcon,
  DeleteOutline as DeleteIcon,
  Send as SendIcon,
  Delete as DeleteCommentIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/dateUtils';
import LikesDialog from './LikesDialog';
import api from '../services/api';

const PostCard = ({ post, onPostDeleted }) => {
  const { user, isAuthenticated } = useAuth();

  // Determine if logged-in user has liked this post
  const isInitiallyLiked = Boolean(
    isAuthenticated &&
      user &&
      post.likes &&
      post.likes.some(
        (like) => (like.userId || like._id)?.toString() === user._id?.toString()
      )
  );

  const [liked, setLiked] = useState(isInitiallyLiked);
  const [likesCount, setLikesCount] = useState(
    post.likesCount !== undefined ? post.likesCount : post.likes?.length || 0
  );
  const [likesList, setLikesList] = useState(post.likes || []);
  const [openLikesDialog, setOpenLikesDialog] = useState(false);

  const [comments, setComments] = useState(post.comments || []);
  const [commentsCount, setCommentsCount] = useState(
    post.commentsCount !== undefined
      ? post.commentsCount
      : post.comments?.length || 0
  );
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  // Menu & Actions State
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Check ownership
  const isOwner = Boolean(
    isAuthenticated &&
      user &&
      (post.user?._id || post.user)?.toString() === user._id?.toString()
  );

  // Format image URL (handles relative uploads or absolute URLs)
  const getFullImageUrl = (img) => {
    if (!img) return null;
    if (img.startsWith('http://') || img.startsWith('https://')) {
      return img;
    }
    const backendUrl = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace('/api', '')
      : 'http://localhost:5000';
    return `${backendUrl}${img}`;
  };

  // Avatar initials helper
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Generate deterministic avatar color from username
  const getAvatarColor = (name) => {
    const colors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#059669', '#0891b2'];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // Instant Like / Unlike Toggle (Optimistic Update)
  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      setToastMessage('Please log in to like posts.');
      return;
    }

    const previousLiked = liked;
    const previousCount = likesCount;
    const previousLikes = [...likesList];

    // Optimistic UI state update
    const newLiked = !previousLiked;
    setLiked(newLiked);
    setLikesCount(previousLiked ? previousCount - 1 : previousCount + 1);

    if (newLiked) {
      setLikesList([
        ...previousLikes,
        { userId: user._id, username: user.name, createdAt: new Date() },
      ]);
    } else {
      setLikesList(
        previousLikes.filter(
          (l) => (l.userId || l._id)?.toString() !== user._id?.toString()
        )
      );
    }

    try {
      const res = await api.put(`/posts/${post._id}/like`);
      if (res.data.success) {
        setLiked(res.data.data.isLiked);
        setLikesCount(res.data.data.likesCount);
        setLikesList(res.data.data.likes);
      }
    } catch (err) {
      // Revert optimistic update on failure
      setLiked(previousLiked);
      setLikesCount(previousCount);
      setLikesList(previousLikes);
      setToastMessage('Failed to update like status.');
    }
  };

  // Add Comment Submission (Optimistic UI Update)
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setToastMessage('Please log in to comment.');
      return;
    }
    if (!commentText.trim()) return;

    const newText = commentText.trim();
    const tempComment = {
      _id: `temp-${Date.now()}`,
      userId: user._id,
      username: user.name,
      text: newText,
      createdAt: new Date(),
    };

    // Instant optimistic update
    setComments((prev) => [...prev, tempComment]);
    setCommentsCount((prev) => prev + 1);
    setCommentText('');
    setCommentLoading(true);

    try {
      const res = await api.post(`/posts/${post._id}/comment`, {
        text: newText,
      });

      if (res.data.success) {
        setComments(res.data.data.comments);
        setCommentsCount(res.data.data.commentsCount);
      }
    } catch (err) {
      // Revert optimistic comment
      setComments((prev) => prev.filter((c) => c._id !== tempComment._id));
      setCommentsCount((prev) => Math.max(0, prev - 1));
      setToastMessage(err.message || 'Failed to post comment.');
    } finally {
      setCommentLoading(false);
    }
  };

  // Delete Comment Handler
  const handleDeleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/posts/${post._id}/comment/${commentId}`);
      if (res.data.success) {
        setComments(res.data.data.comments);
        setCommentsCount(res.data.data.commentsCount);
      }
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete comment.');
    }
  };

  // Handle Post Deletion
  const handleDeletePost = async () => {
    setMenuAnchor(null);
    setDeleteLoading(true);

    try {
      const res = await api.delete(`/posts/${post._id}`);
      if (res.data.success && onPostDeleted) {
        onPostDeleted(post._id);
      }
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete post.');
      setDeleteLoading(false);
    }
  };

  // Share post link
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setToastMessage('Post link copied to clipboard!');
  };

  const imageUrl = getFullImageUrl(post.image);

  return (
    <Card sx={{ mb: 2.5, overflow: 'hidden' }}>
      {/* Header with Avatar, Username, Time */}
      <CardHeader
        avatar={
          <Avatar
            sx={{
              bgcolor: getAvatarColor(post.username),
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            {getInitials(post.username)}
          </Avatar>
        }
        action={
          isOwner && (
            <>
              <IconButton
                aria-label="settings"
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                size="small"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
                PaperProps={{ sx: { borderRadius: 2, minWidth: 140 } }}
              >
                <MenuItem
                  onClick={handleDeletePost}
                  disabled={deleteLoading}
                  sx={{ color: 'error.main' }}
                >
                  <ListItemIcon sx={{ color: 'error.main' }}>
                    <DeleteIcon fontSize="small" />
                  </ListItemIcon>
                  Delete Post
                </MenuItem>
              </Menu>
            </>
          )
        }
        title={
          <Typography variant="subtitle1" fontWeight="bold" component="div">
            {post.username}
          </Typography>
        }
        subheader={
          <Typography variant="caption" color="text.secondary">
            {formatRelativeTime(post.createdAt)}
          </Typography>
        }
        sx={{ pb: 1, pt: 1.8, px: 2 }}
      />

      {/* Post Text Content (if available) */}
      {post.text && (
        <CardContent sx={{ pt: 0.5, pb: imageUrl ? 1.5 : 1, px: 2 }}>
          <Typography
            variant="body1"
            color="text.primary"
            sx={{
              whiteSpace: 'pre-line',
              wordBreak: 'break-word',
              lineHeight: 1.6,
            }}
          >
            {post.text}
          </Typography>
        </CardContent>
      )}

      {/* Post Image (if available) */}
      {imageUrl && (
        <Box
          sx={{
            width: '100%',
            bgcolor: '#0f172a',
            display: 'flex',
            justifyContent: 'center',
            maxHeight: 520,
            overflow: 'hidden',
          }}
        >
          <CardMedia
            component="img"
            image={imageUrl}
            alt="Post media"
            loading="lazy"
            sx={{
              width: '100%',
              maxHeight: 520,
              objectFit: 'contain',
              bgcolor: '#0f172a',
            }}
          />
        </Box>
      )}

      {/* Likes & Comments Counters Summary Bar */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderTop: '1px solid #f1f5f9',
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={600}
          sx={{
            cursor: likesCount > 0 ? 'pointer' : 'default',
            '&:hover': {
              color: likesCount > 0 ? 'primary.main' : 'text.secondary',
              textDecoration: likesCount > 0 ? 'underline' : 'none',
            },
          }}
          onClick={() => {
            if (likesCount > 0) setOpenLikesDialog(true);
          }}
        >
          ❤️ {likesCount} {likesCount === 1 ? 'like' : 'likes'}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            cursor: 'pointer',
            fontWeight: 600,
            '&:hover': { color: 'primary.main', textDecoration: 'underline' },
          }}
          onClick={() => setShowComments(!showComments)}
        >
          💬 {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
        </Typography>
      </Box>

      <Divider />

      {/* Interactive Action Bar (Like, Comment, Share) */}
      <CardActions disableSpacing sx={{ justifyContent: 'space-around', py: 0.5 }}>
        <Button
          fullWidth
          size="small"
          startIcon={
            liked ? (
              <FavoriteIcon sx={{ color: '#ef4444' }} />
            ) : (
              <FavoriteBorderIcon />
            )
          }
          onClick={handleToggleLike}
          sx={{
            color: liked ? '#ef4444' : 'text.secondary',
            fontWeight: 600,
            transition: 'transform 0.15s ease-in-out',
            '&:active': { transform: 'scale(0.92)' },
          }}
        >
          {liked ? 'Liked' : 'Like'}
        </Button>

        <Button
          fullWidth
          size="small"
          startIcon={<CommentIcon />}
          onClick={() => setShowComments(!showComments)}
          sx={{
            color: showComments ? 'primary.main' : 'text.secondary',
            fontWeight: 600,
          }}
        >
          Comment
        </Button>

        <Button
          fullWidth
          size="small"
          startIcon={<ShareIcon />}
          onClick={handleShare}
          sx={{ color: 'text.secondary', fontWeight: 600 }}
        >
          Share
        </Button>
      </CardActions>

      {/* Expandable Comments Section */}
      <Collapse in={showComments} timeout="auto" unmountOnExit>
        <Divider />
        <Box sx={{ p: 2, bgcolor: '#f8fafc' }}>
          {/* New Comment Input */}
          <Box
            component="form"
            onSubmit={handleAddComment}
            sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: '0.8rem',
                bgcolor: isAuthenticated ? 'primary.main' : '#cbd5e1',
              }}
            >
              {isAuthenticated ? getInitials(user?.name) : '?'}
            </Avatar>
            <TextField
              fullWidth
              size="small"
              placeholder={
                isAuthenticated
                  ? 'Write a comment...'
                  : 'Log in to join the conversation'
              }
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={!isAuthenticated || commentLoading}
              InputProps={{
                sx: { borderRadius: 4, bgcolor: '#ffffff', fontSize: '0.9rem' },
                endAdornment: (
                  <IconButton
                    type="submit"
                    size="small"
                    color="primary"
                    disabled={!commentText.trim() || commentLoading}
                  >
                    {commentLoading ? (
                      <CircularProgress size={16} />
                    ) : (
                      <SendIcon fontSize="small" />
                    )}
                  </IconButton>
                ),
              }}
            />
          </Box>

          {/* List of Comments */}
          {comments.length === 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              align="center"
              sx={{ py: 1.5 }}
            >
              No comments yet. Be the first to comment!
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {comments.map((cmt, idx) => {
                const isCommentAuthor =
                  isAuthenticated &&
                  user &&
                  (cmt.userId || cmt._id)?.toString() === user._id?.toString();

                return (
                  <Box
                    key={cmt._id || idx}
                    sx={{
                      display: 'flex',
                      gap: 1.2,
                      alignItems: 'flex-start',
                      position: 'relative',
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 28,
                        height: 28,
                        fontSize: '0.75rem',
                        bgcolor: getAvatarColor(cmt.username),
                        mt: 0.3,
                      }}
                    >
                      {getInitials(cmt.username)}
                    </Avatar>
                    <Box
                      sx={{
                        bgcolor: '#ffffff',
                        p: 1.2,
                        borderRadius: 2.5,
                        flexGrow: 1,
                        border: '1px solid #e2e8f0',
                        position: 'relative',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          mb: 0.3,
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          fontWeight="bold"
                          fontSize="0.85rem"
                        >
                          {cmt.username}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">
                            {formatRelativeTime(cmt.createdAt)}
                          </Typography>
                          {isCommentAuthor && (
                            <Tooltip title="Delete comment">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteComment(cmt._id)}
                                sx={{ p: 0.2, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                              >
                                <DeleteCommentIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </Box>
                      <Typography
                        variant="body2"
                        color="text.primary"
                        fontSize="0.875rem"
                        sx={{ wordBreak: 'break-word' }}
                      >
                        {cmt.text}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Collapse>

      {/* Likes Dialog */}
      <LikesDialog
        open={openLikesDialog}
        onClose={() => setOpenLikesDialog(false)}
        likes={likesList}
      />

      {/* Snackbar Notifications */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={() => setToastMessage('')} sx={{ borderRadius: 2 }}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </Card>
  );
};

export default PostCard;
