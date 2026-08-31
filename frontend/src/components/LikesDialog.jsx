import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Typography,
  Box,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  Favorite as FavoriteIcon,
} from '@mui/icons-material';
import { formatRelativeTime } from '../utils/dateUtils';

const LikesDialog = ({ open, onClose, likes = [] }) => {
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

  const getAvatarColor = (name) => {
    const colors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#059669', '#0891b2'];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: { borderRadius: 3, p: 0.5 },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
          pt: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FavoriteIcon sx={{ color: '#ef4444', fontSize: 20 }} />
          <Typography variant="h6" fontWeight="bold">
            Likes ({likes.length})
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ px: 1, py: 1, maxHeight: 360 }}>
        {likes.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ py: 3 }}
          >
            No likes yet on this post.
          </Typography>
        ) : (
          <List disablePadding>
            {likes.map((like, index) => (
              <ListItem
                key={like._id || index}
                sx={{
                  py: 1,
                  px: 1.5,
                  borderRadius: 2,
                  '&:hover': { bgcolor: '#f8fafc' },
                }}
              >
                <ListItemAvatar sx={{ minWidth: 46 }}>
                  <Avatar
                    sx={{
                      bgcolor: getAvatarColor(like.username),
                      width: 36,
                      height: 36,
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    {getInitials(like.username)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" fontWeight="bold">
                      {like.username}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      Liked {formatRelativeTime(like.createdAt)}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LikesDialog;
