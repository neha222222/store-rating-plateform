import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Rating,
  Button,
  IconButton,
  CircularProgress,
  Alert,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Paper,
} from '@mui/material';
import {
  Edit,
  Delete,
  Store,
  LocationOn,
  AccessTime,
  Close,
} from '@mui/icons-material';
import { ratingService } from '../../services/api';
import { toast } from 'react-toastify';

const RatingCard = ({ rating, onUpdate, onDelete }) => {
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [newRating, setNewRating] = useState(rating.rating);
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = async () => {
    setSubmitting(true);
    try {
      await ratingService.submit(rating.store_id, newRating);
      toast.success('Rating updated successfully');
      setOpenEditDialog(false);
      onUpdate();
    } catch (error) {
      toast.error('Failed to update rating');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this rating?')) {
      try {
        await ratingService.delete(rating.store_id);
        toast.success('Rating deleted successfully');
        onDelete();
      } catch (error) {
        toast.error('Failed to delete rating');
      }
    }
  };

  return (
    <>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Store color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {rating.store_name}
              </Typography>
            </Box>
            <Chip
              label={`Store Avg: ${rating.store_average.toFixed(1)} ⭐`}
              size="small"
              variant="outlined"
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <LocationOn sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {rating.store_address}
            </Typography>
          </Box>

          <Box sx={{ my: 2, p: 2, bgcolor: 'primary.50', borderRadius: 2 }}>
            <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
              Your Rating
            </Typography>
            <Rating value={rating.rating} readOnly size="large" />
            <Typography variant="h5" sx={{ mt: 1, fontWeight: 600 }}>
              {rating.rating}.0 / 5.0
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <AccessTime sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              Submitted: {new Date(rating.created_at).toLocaleDateString()}
            </Typography>
          </Box>
          
          {rating.updated_at !== rating.created_at && (
            <Typography variant="caption" color="text.secondary">
              Last updated: {new Date(rating.updated_at).toLocaleDateString()}
            </Typography>
          )}

          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Edit />}
              onClick={() => {
                setNewRating(rating.rating);
                setOpenEditDialog(true);
              }}
              fullWidth
            >
              Edit Rating
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              startIcon={<Delete />}
              onClick={handleDelete}
              fullWidth
            >
              Delete
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Edit Rating Dialog */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          Update Your Rating
          <IconButton
            aria-label="close"
            onClick={() => setOpenEditDialog(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {rating.store_name}
            </Typography>
            <Rating
              value={newRating}
              onChange={(event, value) => setNewRating(value)}
              size="large"
              sx={{ mb: 2 }}
            />
            <Typography variant="body2" color="text.secondary">
              Click on the stars to update your rating
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Cancel</Button>
          <Button
            onClick={handleUpdate}
            variant="contained"
            disabled={submitting || newRating === rating.rating}
          >
            {submitting ? <CircularProgress size={20} /> : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const MyRatings = () => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRatings, setTotalRatings] = useState(0);

  useEffect(() => {
    fetchRatings();
  }, [page]);

  const fetchRatings = async () => {
    try {
      setLoading(true);
      const response = await ratingService.getUserRatings({
        page,
        limit: 9,
      });
      setRatings(response.data.data.ratings);
      setTotalPages(response.data.data.pagination.totalPages);
      setTotalRatings(response.data.data.pagination.total);
      setError(null);
    } catch (err) {
      console.error('Error fetching ratings:', err);
      setError('Failed to load your ratings');
      toast.error('Failed to load your ratings');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingUpdate = () => {
    fetchRatings();
  };

  const handleRatingDelete = () => {
    fetchRatings();
  };

  if (loading && page === 1) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        My Ratings
      </Typography>

      {/* Stats Summary */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: 'primary.50' }}>
            <Typography variant="subtitle2" color="text.secondary">
              Total Ratings
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {totalRatings}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: 'success.50' }}>
            <Typography variant="subtitle2" color="text.secondary">
              Average Rating Given
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {ratings.length > 0
                ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
                : '0.0'}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: 'warning.50' }}>
            <Typography variant="subtitle2" color="text.secondary">
              5-Star Ratings
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {ratings.filter(r => r.rating === 5).length}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Ratings Grid */}
      {!loading && !error && (
        <>
          {ratings.length > 0 ? (
            <>
              <Grid container spacing={3}>
                {ratings.map((rating) => (
                  <Grid item xs={12} sm={6} md={4} key={rating.id}>
                    <RatingCard
                      rating={rating}
                      onUpdate={handleRatingUpdate}
                      onDelete={handleRatingDelete}
                    />
                  </Grid>
                ))}
              </Grid>

              {/* Pagination */}
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(e, value) => setPage(value)}
                    color="primary"
                    size="large"
                  />
                </Box>
              )}
            </>
          ) : (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Store sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No ratings yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Start by browsing stores and submitting your ratings
              </Typography>
              <Button variant="contained" href="/stores">
                Browse Stores
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default MyRatings;