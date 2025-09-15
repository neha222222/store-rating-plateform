import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  TableSortLabel,
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Store,
  LocationOn,
  Email,
} from '@mui/icons-material';
import { storeService, userService } from '../../services/api';
import { toast } from 'react-toastify';
import { validateForm } from '../../utils/validation';

const StoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalStores, setTotalStores] = useState(0);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [availableOwners, setAvailableOwners] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    owner_id: '',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchStores();
  }, [page, rowsPerPage, sortBy, sortOrder]);

  useEffect(() => {
    if (openDialog) {
      fetchAvailableOwners();
    }
  }, [openDialog]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        sortBy,
        sortOrder,
      };
      if (searchName) params.name = searchName;
      if (searchAddress) params.address = searchAddress;

      const response = await storeService.getAll(params);
      setStores(response.data.data.stores);
      setTotalStores(response.data.data.pagination.total);
      setError(null);
    } catch (err) {
      console.error('Error fetching stores:', err);
      setError('Failed to load stores');
      toast.error('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableOwners = async () => {
    try {
      const response = await userService.getAll({ limit: 100 });
      const potentialOwners = response.data.data.users.filter(
        user => user.role === 'user' || user.role === 'store_owner'
      );
      setAvailableOwners(potentialOwners);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleSort = (field) => {
    const isAsc = sortBy === field && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(field);
  };

  const handleSearch = () => {
    setPage(0);
    fetchStores();
  };

  const handleOpenDialog = (store = null) => {
    if (store) {
      setEditingStore(store);
      setFormData({
        name: store.name,
        email: store.email,
        address: store.address,
        owner_id: store.owner_id || '',
      });
    } else {
      setEditingStore(null);
      setFormData({
        name: '',
        email: '',
        address: '',
        owner_id: '',
      });
    }
    setFormErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingStore(null);
    setFormData({
      name: '',
      email: '',
      address: '',
      owner_id: '',
    });
    setFormErrors({});
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async () => {
    const validation = validateForm(formData, ['name', 'email', 'address']);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      const submitData = {
        ...formData,
        owner_id: formData.owner_id || null,
      };

      if (editingStore) {
        await storeService.update(editingStore.id, submitData);
        toast.success('Store updated successfully');
      } else {
        await storeService.create(submitData);
        toast.success('Store created successfully');
      }
      handleCloseDialog();
      fetchStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (storeId) => {
    if (window.confirm('Are you sure you want to delete this store? All ratings will be lost.')) {
      try {
        await storeService.delete(storeId);
        toast.success('Store deleted successfully');
        fetchStores();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete store');
      }
    }
  };

  if (loading && stores.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        Store Management
      </Typography>

      {/* Search and Add */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Search by name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            size="small"
            placeholder="Search by address..."
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocationOn />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="contained" onClick={handleSearch}>
            Search
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add Store
          </Button>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Stores Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={sortBy === 'name'}
                  direction={sortBy === 'name' ? sortOrder : 'asc'}
                  onClick={() => handleSort('name')}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Owner</TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortBy === 'average_rating'}
                  direction={sortBy === 'average_rating' ? sortOrder : 'asc'}
                  onClick={() => handleSort('average_rating')}
                >
                  Rating
                </TableSortLabel>
              </TableCell>
              <TableCell>Total Ratings</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stores.map((store) => (
              <TableRow key={store.id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Store color="action" />
                    {store.name}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email sx={{ fontSize: 16, color: 'text.secondary' }} />
                    {store.email}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                    {store.address}
                  </Box>
                </TableCell>
                <TableCell>{store.owner_name || '-'}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Rating value={store.average_rating} precision={0.1} readOnly size="small" />
                    <Typography variant="body2">
                      {store.average_rating.toFixed(1)}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{store.total_ratings}</TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDialog(store)}
                    color="primary"
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(store.id)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalStores}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      {/* Add/Edit Store Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingStore ? 'Edit Store' : 'Add New Store'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="normal"
            label="Store Name"
            value={formData.name}
            onChange={(e) => handleFormChange('name', e.target.value)}
            error={!!formErrors.name}
            helperText={formErrors.name || 'Min 20, Max 60 characters'}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Email"
            value={formData.email}
            onChange={(e) => handleFormChange('email', e.target.value)}
            error={!!formErrors.email}
            helperText={formErrors.email}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Address"
            multiline
            rows={3}
            value={formData.address}
            onChange={(e) => handleFormChange('address', e.target.value)}
            error={!!formErrors.address}
            helperText={formErrors.address || 'Max 400 characters'}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Store Owner (Optional)</InputLabel>
            <Select
              value={formData.owner_id}
              label="Store Owner (Optional)"
              onChange={(e) => handleFormChange('owner_id', e.target.value)}
            >
              <MenuItem value="">No Owner</MenuItem>
              {availableOwners.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingStore ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StoreManagement;