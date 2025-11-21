import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Chip,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Divider,
} from '@mui/material';
import {
  Visibility,
  Cancel,
  Science,
  Assignment,
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import dayjs from 'dayjs';

const MyTestBookings = () => {
  const [testBookings, setTestBookings] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    status: '',
    testType: '',
    date: '',
  });
  const [selectedTestBooking, setSelectedTestBooking] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [cancelDialog, setCancelDialog] = useState(false);
  const { socket } = useSocket();

  const testTypes = [
    { value: '', label: 'All Tests' },
    { value: 'scan', label: 'Scans' },
    { value: 'blood_test', label: 'Blood Tests' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const fetchTestBookings = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.testType) params.testType = filters.testType;
      if (filters.date) params.date = filters.date;

      const response = await axios.get('/api/test-bookings', { params });
      setTestBookings(response.data);
    } catch (error) {
      console.error('Error fetching test bookings:', error);
    }
  }, [filters]);

  useEffect(() => {
    fetchTestBookings();
  }, [fetchTestBookings]);

  useEffect(() => {
    if (socket) {
      socket.on('test-booking-changed', (data) => {
        fetchTestBookings();
      });

      socket.on('test-booking-updated', (data) => {
        fetchTestBookings();
      });

      return () => {
        socket.off('test-booking-changed');
        socket.off('test-booking-updated');
      };
    }
  }, [socket, fetchTestBookings]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
    }));
    setPage(0);
  };

  const handleCancelBooking = async () => {
    try {
      await axios.put(`/api/test-bookings/${selectedTestBooking._id}`, { status: 'cancelled' });
      fetchTestBookings();
      setCancelDialog(false);
      setSelectedTestBooking(null);
    } catch (error) {
      console.error('Error cancelling test booking:', error);
      alert('Error cancelling test booking');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'in_progress':
        return 'info';
      case 'completed':
        return 'primary';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTestTypeIcon = (testType) => {
    return testType === 'scan' ? <Science /> : <Assignment />;
  };

  const canCancel = (status) => {
    return status === 'pending' || status === 'confirmed';
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedTestBookings = testBookings.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        My Test Bookings
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
        View and manage your scan and blood test bookings
      </Typography>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filters
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Test Type</InputLabel>
                <Select
                  value={filters.testType}
                  label="Test Type"
                  onChange={(e) => handleFilterChange('testType', e.target.value)}
                >
                  {testTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={filters.date}
                onChange={(e) => handleFilterChange('date', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Test Bookings Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Test Type</TableCell>
              <TableCell>Test Name</TableCell>
              <TableCell>Technician</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Date & Time</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTestBookings.map((testBooking) => (
              <TableRow key={testBooking._id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getTestTypeIcon(testBooking.testType)}
                    <Typography variant="body2">
                      {testBooking.testType === 'scan' ? 'Scan' : 'Blood Test'}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{testBooking.testName}</TableCell>
                <TableCell>{testBooking.technician}</TableCell>
                <TableCell>{testBooking.department}</TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {dayjs(testBooking.bookingDate).format('MMM DD, YYYY')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {testBooking.bookingTime}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={testBooking.status}
                    color={getStatusColor(testBooking.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedTestBooking(testBooking);
                        setViewDialog(true);
                      }}
                    >
                      <Visibility />
                    </IconButton>
                    {canCancel(testBooking.status) && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          setSelectedTestBooking(testBooking);
                          setCancelDialog(true);
                        }}
                      >
                        <Cancel />
                      </IconButton>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={testBookings.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

      {/* View Dialog */}
      <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Test Booking Details</DialogTitle>
        <DialogContent>
          {selectedTestBooking && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2">Test Details</Typography>
                  <Typography variant="body2">Test Type: {selectedTestBooking.testType === 'scan' ? 'Scan' : 'Blood Test'}</Typography>
                  <Typography variant="body2">Test Name: {selectedTestBooking.testName}</Typography>
                  <Typography variant="body2">Department: {selectedTestBooking.department}</Typography>
                  <Typography variant="body2">Technician: {selectedTestBooking.technician}</Typography>
                  <Typography variant="body2">
                    Date: {dayjs(selectedTestBooking.bookingDate).format('MMM DD, YYYY')} at {selectedTestBooking.bookingTime}
                  </Typography>
                  <Typography variant="body2">Status: {selectedTestBooking.status}</Typography>
                  <Typography variant="body2">Priority: {selectedTestBooking.priority}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2">Location & Room</Typography>
                  <Typography variant="body2">Location: {selectedTestBooking.location}</Typography>
                  {selectedTestBooking.room && (
                    <Typography variant="body2">Room: {selectedTestBooking.room}</Typography>
                  )}
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2">Reason</Typography>
                  <Typography variant="body2">{selectedTestBooking.reason}</Typography>
                </Grid>
                {selectedTestBooking.preparationInstructions && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2">Preparation Instructions</Typography>
                    <Typography variant="body2">{selectedTestBooking.preparationInstructions}</Typography>
                  </Grid>
                )}
                {selectedTestBooking.fastingRequired && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2">Fasting Requirements</Typography>
                    <Typography variant="body2">
                      Fasting Required: {selectedTestBooking.fastingRequired ? 'Yes' : 'No'}
                      {selectedTestBooking.fastingDuration && ` (${selectedTestBooking.fastingDuration})`}
                    </Typography>
                  </Grid>
                )}
                {selectedTestBooking.notes && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2">Notes</Typography>
                    <Typography variant="body2">{selectedTestBooking.notes}</Typography>
                  </Grid>
                )}
                {selectedTestBooking.results && (
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2">Results</Typography>
                    <Typography variant="body2">{selectedTestBooking.results}</Typography>
                    {selectedTestBooking.resultDate && (
                      <Typography variant="caption" color="text.secondary">
                        Result Date: {dayjs(selectedTestBooking.resultDate).format('MMM DD, YYYY')}
                      </Typography>
                    )}
                    {selectedTestBooking.reportUrl && (
                      <Box sx={{ mt: 1 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          href={selectedTestBooking.reportUrl}
                          target="_blank"
                        >
                          View Report
                        </Button>
                      </Box>
                    )}
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)}>
        <DialogTitle>Cancel Test Booking</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel this test booking? This action cannot be undone.
          </Typography>
          {selectedTestBooking && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>{selectedTestBooking.testName}</strong> - {selectedTestBooking.department}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dayjs(selectedTestBooking.bookingDate).format('MMM DD, YYYY')} at {selectedTestBooking.bookingTime}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(false)}>Keep Booking</Button>
          <Button onClick={handleCancelBooking} color="error" variant="contained">
            Cancel Booking
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyTestBookings;
