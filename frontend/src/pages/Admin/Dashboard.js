import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import {
  People,
  Store,
  Star,
  TrendingUp,
  AdminPanelSettings,
  Group,
  Storefront,
} from '@mui/icons-material';
import { userService } from '../../services/api';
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

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalUsers: 0,
      usersByRole: {},
      totalStores: 0,
      totalRatings: 0,
      averageRating: 0,
    },
    recentActivities: {
      users: [],
      ratings: [],
    },
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await userService.getDashboard();
      setDashboardData(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'store_owner':
        return 'warning';
      case 'user':
        return 'info';
      default:
        return 'default';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <AdminPanelSettings />;
      case 'store_owner':
        return <Storefront />;
      case 'user':
        return <Group />;
      default:
        return <People />;
    }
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

  const { stats, recentActivities } = dashboardData;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        Admin Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={<People />}
            color="primary"
            subtitle={`${stats.usersByRole.admin || 0} admins, ${
              stats.usersByRole.store_owner || 0
            } store owners, ${stats.usersByRole.user || 0} users`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Stores"
            value={stats.totalStores}
            icon={<Store />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Ratings"
            value={stats.totalRatings}
            icon={<Star />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Average Rating"
            value={stats.averageRating ? stats.averageRating.toFixed(2) : '0.00'}
            icon={<TrendingUp />}
            color="info"
            subtitle="Across all stores"
          />
        </Grid>
      </Grid>

      {/* User Distribution */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              User Distribution
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {Object.entries(stats.usersByRole).map(([role, count]) => (
                <Box
                  key={role}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    bgcolor: 'grey.50',
                    borderRadius: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {getRoleIcon(role)}
                    <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                      {role.replace('_', ' ')}
                    </Typography>
                  </Box>
                  <Chip
                    label={count}
                    color={getRoleColor(role)}
                    size="small"
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Recent Users */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Recent Users
            </Typography>
            <List sx={{ pt: 0 }}>
              {recentActivities.users.length > 0 ? (
                recentActivities.users.map((user, index) => (
                  <React.Fragment key={user.id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {user.name.charAt(0).toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={user.name}
                        secondary={
                          <React.Fragment>
                            <Typography variant="caption" component="span">
                              {user.email}
                            </Typography>
                            <br />
                            <Chip
                              label={user.role.replace('_', ' ')}
                              size="small"
                              color={getRoleColor(user.role)}
                              sx={{ mt: 0.5 }}
                            />
                          </React.Fragment>
                        }
                      />
                    </ListItem>
                    {index < recentActivities.users.length - 1 && <Divider />}
                  </React.Fragment>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No recent users
                </Typography>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Recent Ratings */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Recent Ratings
            </Typography>
            <List sx={{ pt: 0 }}>
              {recentActivities.ratings.length > 0 ? (
                recentActivities.ratings.map((rating, index) => (
                  <React.Fragment key={rating.id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'warning.main' }}>
                          <Star />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">{rating.user_name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              →
                            </Typography>
                            <Typography variant="body2">{rating.store_name}</Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                sx={{
                                  fontSize: 16,
                                  color: i < rating.rating ? 'warning.main' : 'grey.300',
                                }}
                              />
                            ))}
                            <Typography variant="caption" color="text.secondary">
                              ({rating.rating}/5)
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < recentActivities.ratings.length - 1 && <Divider />}
                  </React.Fragment>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No recent ratings
                </Typography>
              )}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Quick Stats Summary
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 2, bgcolor: 'primary.50', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Platform Growth
              </Typography>
              <Typography variant="h6">
                {stats.totalUsers > 0
                  ? `${Math.round((stats.usersByRole.user / stats.totalUsers) * 100)}% Regular Users`
                  : 'No users yet'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 2, bgcolor: 'success.50', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Store Engagement
              </Typography>
              <Typography variant="h6">
                {stats.totalStores > 0 && stats.totalRatings > 0
                  ? `${(stats.totalRatings / stats.totalStores).toFixed(1)} ratings per store`
                  : 'No ratings yet'}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default AdminDashboard;
