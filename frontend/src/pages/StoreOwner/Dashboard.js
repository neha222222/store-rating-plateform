import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Rating,
  CircularProgress,
  Alert,
  Divider,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Store,
  Star,
  People,
  TrendingUp,
  Person,
  AccessTime,
} from '@mui/icons-material';
import { storeService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: `${color}.100`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 2,
          }}
        >
          {React.cloneElement(icon, { sx: { color: `${color}.main` } })}
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Typography color="text.secondary" variant="body2">
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const StoreOwnerDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    store: null,
    rating_breakdown: [],
    users_who_rated: [],
    rating_trends: [],
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await storeService.getDashboard();
      setDashboardData(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    dashboardData.rating_breakdown.forEach((item) => {
      distribution[item.rating] = item.count;
    });
    return distribution;
  };

  const getMaxRatingCount = () => {
    return Math.max(
      ...dashboardData.rating_breakdown.map((item) => item.count),
      1
    );
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!dashboardData.store) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        You don't have a store assigned to your account. Please contact the administrator.
      </Alert>
    );
  }

  const { store, users_who_rated, rating_trends } = dashboardData;
  const ratingDistribution = getRatingDistribution();
  const maxCount = getMaxRatingCount();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        Store Owner Dashboard
      </Typography>

      {/* Store Info Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: 2,
              bgcolor: 'primary.100',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Store sx={{ fontSize: 32, color: 'primary.main' }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              {store.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {store.address}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {store.email}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Rating value={store.average_rating} precision={0.1} readOnly size="large" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {store.average_rating.toFixed(1)} / 5.0
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Average Rating
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Average Rating"
            value={store.average_rating.toFixed(2)}
            icon={<Star />}
            color="warning"
            subtitle="Out of 5.0"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Ratings"
            value={store.total_ratings}
            icon={<People />}
            color="primary"
            subtitle="Users rated"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="5 Star Ratings"
            value={ratingDistribution[5]}
            icon={<TrendingUp />}
            color="success"
            subtitle={`${store.total_ratings > 0 ? ((ratingDistribution[5] / store.total_ratings) * 100).toFixed(0) : 0}% of total`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Recent Ratings"
            value={rating_trends.length}
            icon={<AccessTime />}
            color="info"
            subtitle="Last 30 days"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Rating Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Rating Distribution
            </Typography>
            {[5, 4, 3, 2, 1].map((rating) => (
              <Box key={rating} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', width: 60 }}>
                  <Typography variant="body2" sx={{ mr: 1 }}>
                    {rating}
                  </Typography>
                  <Star sx={{ color: 'warning.main', fontSize: 20 }} />
                </Box>
                <Box sx={{ flexGrow: 1, mx: 2 }}>
                  <LinearProgress
                    variant="determinate"
                    value={maxCount > 0 ? (ratingDistribution[rating] / maxCount) * 100 : 0}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: 'grey.200',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: 'warning.main',
                      },
                    }}
                  />
                </Box>
                <Typography variant="body2" sx={{ minWidth: 40, textAlign: 'right' }}>
                  {ratingDistribution[rating]}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Recent Ratings */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%', maxHeight: 400, overflow: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Users Who Rated Your Store
            </Typography>
            <List>
              {users_who_rated.length > 0 ? (
                users_who_rated.map((user, index) => (
                  <React.Fragment key={user.id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <Person />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body1">{user.name}</Typography>
                            <Rating value={user.rating} readOnly size="small" />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="caption" component="div">
                              {user.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Rated on: {new Date(user.updated_at).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                      <Chip
                        label={`${user.rating} ⭐`}
                        color="primary"
                        size="small"
                        sx={{ minWidth: 50 }}
                      />
                    </ListItem>
                    {index < users_who_rated.length - 1 && <Divider />}
                  </React.Fragment>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No ratings yet
                </Typography>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Rating Trends */}
        {rating_trends.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Recent Rating Activity (Last 30 Days)
              </Typography>
              <Grid container spacing={2}>
                {rating_trends.slice(0, 7).map((trend, index) => (
                  <Grid item key={index} xs={12} sm={6} md={3}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(trend.date).toLocaleDateString()}
                      </Typography>
                      <Typography variant="h6">
                        {trend.count} {trend.count === 1 ? 'rating' : 'ratings'}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Star sx={{ fontSize: 16, color: 'warning.main' }} />
                        <Typography variant="body2">
                          Avg: {parseFloat(trend.avg_rating).toFixed(1)}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default StoreOwnerDashboard;