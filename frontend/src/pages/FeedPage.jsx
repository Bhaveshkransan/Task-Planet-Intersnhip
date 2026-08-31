import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Skeleton,
  Card,
  CardContent,
  CardHeader,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Public as PlanetIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import CreatePostCard from '../components/CreatePostCard';
import PostCard from '../components/PostCard';
import api from '../services/api';

const FeedPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalPosts, setTotalPosts] = useState(0);

  // Fetch posts from backend API
  const fetchPosts = useCallback(async (pageNum = 1, isAppend = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError('');

      const res = await api.get(`/posts?page=${pageNum}&limit=10`);

      if (res.data.success) {
        const fetchedPosts = res.data.data;
        const pagination = res.data.pagination;

        setPosts((prev) => (isAppend ? [...prev, ...fetchedPosts] : fetchedPosts));
        setHasMore(pagination.hasMore);
        setPage(pagination.page);
        setTotalPosts(pagination.totalPosts);
      }
    } catch (err) {
      console.error('[Fetch Posts Error]:', err);
      setError(err.message || 'Failed to load feed posts. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1, false);
  }, [fetchPosts]);

  // Load next page handler
  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchPosts(page + 1, true);
    }
  };

  // Prepend newly created post instantly
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setTotalPosts((prev) => prev + 1);
  };

  // Remove deleted post instantly
  const handlePostDeleted = (deletedPostId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedPostId));
    setTotalPosts((prev) => Math.max(0, prev - 1));
  };

  return (
    <Container maxWidth="sm" sx={{ px: { xs: 1.5, sm: 2 } }}>
      {/* Create Post Section at Top */}
      <CreatePostCard onPostCreated={handlePostCreated} />

      {/* Feed Header / Refresh Control */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          px: 0.5,
        }}
      >
        <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
          PUBLIC FEED {totalPosts > 0 && `(${totalPosts})`}
        </Typography>
        <Button
          size="small"
          startIcon={<RefreshIcon fontSize="small" />}
          onClick={() => fetchPosts(1, false)}
          disabled={loading}
          sx={{ color: 'text.secondary', fontWeight: 500 }}
        >
          Refresh
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => fetchPosts(1, false)}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {[1, 2, 3].map((item) => (
            <Card key={item} sx={{ p: 2 }}>
              <CardHeader
                avatar={<Skeleton variant="circular" width={40} height={40} />}
                title={<Skeleton width="40%" height={20} />}
                subheader={<Skeleton width="20%" height={15} />}
              />
              <CardContent>
                <Skeleton variant="text" width="90%" height={20} />
                <Skeleton variant="text" width="60%" height={20} />
                <Skeleton
                  variant="rectangular"
                  width="100%"
                  height={200}
                  sx={{ mt: 1.5, borderRadius: 2 }}
                />
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {/* Empty State */}
      {!loading && !error && posts.length === 0 && (
        <Card sx={{ textAlign: 'center', py: 6, px: 3, border: '1px dashed #cbd5e1' }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              bgcolor: 'primary.light',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
              color: '#ffffff',
            }}
          >
            <PlanetIcon fontSize="large" />
          </Box>
          <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>
            No posts here yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, mx: 'auto' }}>
            Be the first person in the TaskPlanet community to share a story, photo, or thought!
          </Typography>
        </Card>
      )}

      {/* Posts List */}
      {!loading && posts.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onPostDeleted={handlePostDeleted}
            />
          ))}

          {/* Pagination: Load More Posts Button */}
          {hasMore && (
            <Box sx={{ textAlign: 'center', my: 3 }}>
              <Button
                variant="outlined"
                onClick={handleLoadMore}
                disabled={loadingMore}
                startIcon={
                  loadingMore ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <ExpandMoreIcon />
                  )
                }
                sx={{
                  px: 4,
                  py: 1,
                  borderRadius: 6,
                  bgcolor: '#ffffff',
                  fontWeight: 600,
                }}
              >
                {loadingMore ? 'Loading More Posts...' : 'Load More Posts'}
              </Button>
            </Box>
          )}

          {!hasMore && posts.length > 3 && (
            <Typography
              variant="caption"
              color="text.secondary"
              align="center"
              sx={{ my: 3, display: 'block' }}
            >
              🎉 You're all caught up with all {totalPosts} posts!
            </Typography>
          )}
        </Box>
      )}
    </Container>
  );
};

export default FeedPage;
