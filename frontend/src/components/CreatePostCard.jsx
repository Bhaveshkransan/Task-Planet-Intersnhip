import React, { useState, useRef } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Avatar,
  IconButton,
  Divider,
  CircularProgress,
  Alert,
  Tooltip,
  Collapse,
  InputAdornment,
} from '@mui/material';
import {
  Image as ImageIcon,
  Link as LinkIcon,
  Close as CloseIcon,
  Send as SendIcon,
  Login as LoginIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CreatePostCard = ({ onPostCreated }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle local image file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file (PNG, JPG, JPEG, WEBP, GIF).');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image file size cannot exceed 5MB.');
        return;
      }
      setError('');
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImageUrl('');
      setShowUrlInput(false);
    }
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle post creation submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedText = text.trim();
    const hasImage = imageFile || (imageUrl && imageUrl.trim() !== '');

    // Requirement: Either text or image (or both) is enough; both cannot be empty
    if (!trimmedText && !hasImage) {
      setError('Please add some text or attach an image to create a post.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let response;

      if (imageFile) {
        // Submit as multipart/form-data for file upload
        const formData = new FormData();
        if (trimmedText) formData.append('text', trimmedText);
        formData.append('image', imageFile);

        response = await api.post('/posts', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        // Submit as JSON with text and/or imageUrl
        response = await api.post('/posts', {
          text: trimmedText,
          imageUrl: imageUrl.trim() || undefined,
        });
      }

      if (response.data.success) {
        // Reset form
        setText('');
        handleRemoveImage();
        setShowUrlInput(false);
        // Prepend post to feed
        if (onPostCreated) {
          onPostCreated(response.data.data);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to publish post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Avatar initials
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Unauthenticated Banner
  if (!isAuthenticated) {
    return (
      <Card sx={{ mb: 3, border: '1px dashed #cbd5e1', bgcolor: '#f8fafc' }}>
        <CardContent sx={{ textAlign: 'center', py: 3 }}>
          <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
            Join the conversation on TaskPlanet Social
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Log in or sign up to share your thoughts, images, and connect with others.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<LoginIcon />}
            onClick={() => navigate('/login')}
          >
            Sign In to Post
          </Button>
        </CardContent>
      </Card>
    );
  }

  const isPostDisabled =
    (!text.trim() && !imageFile && !imageUrl.trim()) || loading;

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              bgcolor: 'primary.main',
              width: 40,
              height: 40,
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            {getInitials(user?.name)}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              maxRows={6}
              placeholder={`What's happening, ${user?.name ? user.name.split(' ')[0] : 'friend'}?`}
              variant="standard"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              InputProps={{
                disableUnderline: true,
                sx: { fontSize: '1rem', p: 0.5 },
              }}
            />
          </Box>
        </Box>

        {/* Selected Image Preview */}
        {(imagePreview || imageUrl) && (
          <Box
            sx={{
              position: 'relative',
              mt: 2,
              borderRadius: 2,
              overflow: 'hidden',
              maxHeight: 280,
              bgcolor: '#000000',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <img
              src={imagePreview || imageUrl}
              alt="Post preview"
              style={{
                maxWidth: '100%',
                maxHeight: 280,
                objectFit: 'contain',
              }}
              onError={() => setError('Unable to load image from provided URL.')}
            />
            <IconButton
              size="small"
              onClick={handleRemoveImage}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'rgba(0, 0, 0, 0.6)',
                color: '#ffffff',
                '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.85)' },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        {/* Collapsible Image URL Input */}
        <Collapse in={showUrlInput && !imageFile}>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Paste public image link (e.g. https://...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LinkIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: imageUrl ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setImageUrl('')}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </Box>
        </Collapse>

        <Divider sx={{ my: 2 }} />

        {/* Action Controls */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* Hidden File Input */}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            <Tooltip title="Attach photo / image">
              <Button
                size="small"
                variant="text"
                startIcon={<ImageIcon color="primary" />}
                onClick={() => fileInputRef.current?.click()}
                sx={{ color: 'text.secondary', fontWeight: 500 }}
              >
                Photo
              </Button>
            </Tooltip>

            <Tooltip title="Add image URL">
              <Button
                size="small"
                variant="text"
                startIcon={<LinkIcon color="action" />}
                onClick={() => setShowUrlInput(!showUrlInput)}
                sx={{ color: 'text.secondary', fontWeight: 500 }}
              >
                Link
              </Button>
            </Tooltip>
          </Box>

          <Button
            variant="contained"
            color="primary"
            disabled={isPostDisabled}
            onClick={handleSubmit}
            endIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
            sx={{ px: 3, fontWeight: 700 }}
          >
            {loading ? 'Posting...' : 'Post'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CreatePostCard;
