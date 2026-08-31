import React, { useState } from 'react';
import {
  Paper,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
} from '@mui/material';
import {
  DynamicFeed as FeedIcon,
  AddCircleOutline as CreateIcon,
  Person as AccountIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CreatePostCard from './CreatePostCard';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [openCreateModal, setOpenCreateModal] = useState(false);

  // Map route to tab index
  const getActiveTab = () => {
    if (location.pathname === '/') return 0;
    if (location.pathname === '/login' || location.pathname === '/signup') return 2;
    return 0;
  };

  const handleTabChange = (event, newValue) => {
    if (newValue === 0) {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (newValue === 1) {
      if (!isAuthenticated) {
        navigate('/login');
      } else {
        setOpenCreateModal(true);
      }
    } else if (newValue === 2) {
      if (!isAuthenticated) {
        navigate('/login');
      }
    }
  };

  const handlePostCreated = () => {
    setOpenCreateModal(false);
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* TaskPlanet Mobile Bottom Bar (Only visible on mobile screens) */}
      <Paper
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          display: { xs: 'block', sm: 'none' },
          borderTop: '1px solid #e2e8f0',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.06)',
          bgcolor: '#ffffff',
        }}
        elevation={3}
      >
        <BottomNavigation
          showLabels
          value={getActiveTab()}
          onChange={handleTabChange}
          sx={{
            height: 60,
            '& .MuiBottomNavigationAction-root': {
              minWidth: 'auto',
              py: 0.5,
            },
            '& .Mui-selected': {
              color: 'primary.main',
              fontWeight: 700,
            },
          }}
        >
          <BottomNavigationAction
            label="Feed"
            icon={<FeedIcon />}
          />
          <BottomNavigationAction
            label="Post"
            icon={<CreateIcon sx={{ fontSize: 26, color: 'primary.main' }} />}
          />
          <BottomNavigationAction
            label={isAuthenticated ? 'Account' : 'Login'}
            icon={<AccountIcon />}
          />
        </BottomNavigation>
      </Paper>

      {/* Mobile Create Post Modal */}
      <Dialog
        open={openCreateModal}
        onClose={() => setOpenCreateModal(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            m: 1.5,
            borderRadius: 3,
            p: 0,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 1.5,
            px: 2,
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Create Post
          </Typography>
          <IconButton size="small" onClick={() => setOpenCreateModal(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 1.5, pt: '12px !important' }}>
          <CreatePostCard onPostCreated={handlePostCreated} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BottomNav;
