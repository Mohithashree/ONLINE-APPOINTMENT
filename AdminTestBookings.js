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
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  Edit,
  Visibility,
  CheckCircle,
  Cancel,
  PlayArrow,
  Assignment,
  Science,
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import dayjs from 'dayjs';

const AdminTestBookings = () => {
  const [testBookings, setTestBookings] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    department: '',
    testType: '',
    date: '',
    search: '',
  });
  const [selectedTestBooking, setSelectedTestBooking] = useState(null);
  const [updateDialog, setUpdateDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: '',
    notes: '',
    room: '',
    results: '',
    resultDate: '',
    reportUrl: '',
    preparationInstructions: '',
    fastingRequired: false,
    fastingDuration: '',
  });
  const { socket } = useSocket();

  const departments = [
    'Radiology',
    'Pathology',
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'General Medicine',
  ];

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
      if (filters.department) params.department = filters.department;
      if (filters.testType) params.testType = filters.testType;
      if (filters.date) params.date = filters.date;

      const response = await axios.get('/api/test-bookings', { params });
      let filteredTestBookings = response.data;

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredTestBookings = filteredTestBookings.filter(booking =>
          booking.patient?.name?.toLowerCase().includes(searchTerm) ||
          booking.technician.toLowerCase().includes(searchTerm) ||
          booking.department.toLowerCase().includes(searchTerm) ||
          booking.testName.toLowerCase().includes(searchTerm)
        );
      }

      setTestBookings(filteredTestBookings);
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

      socket.on('new-test-booking', (data) => {
        fetchTestBookings();
      });

      socket.on('test-booking-updated', (data) => {
        fetchTestBookings();
      });

      socket.on('test-booking-deleted', (data) => {
        fetchTestBookings();
      });

      return () => {
        socket.off('test-booking-changed');
        socket.off('new-test-booking');
        socket.off('test-booking-updated');
        socket.off('test-booking-deleted');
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

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    const statusMap = ['', 'pending', 'confirmed', 'completed'];
    handleFilterChange('status', statusMap[newValue]);
  };

  const handleUpdateStatus = async () => {
    try {
      await axios.put(`/api/test-bookings/${selectedTestBooking._id}`, updateData);
      fetchTestBookings();
      setUpdateDialog(false);
      setSelectedTestBooking(null);
      setUpdateData({
        status: '',
        notes: '',
        room: '',
        results: '',
        resultDate: '',
        reportUrl: '',
        preparationInstructions: '',
        fastingRequired: false,
        fastingDuration: '',
      });
    } catch (error) {
      console.error('Error updating test booking:', error);
      alert('Error updating test booking');
    }
  };

  const quickStatusUpdate = async (testBookingId, status) => {
    try {
      await axios.put(`/api/test-bookings/${testBookingId}`, { status });
      fetchTestBookings();
    } catch (error) {
      console.error('Error updating test booking status:', error);
      alert('Error updating test booking status');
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
        Manage Test Bookings
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
        View and manage all scan and blood test bookings
      </Typography>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="All Bookings" />
          <Tab label="Pending" />
          <Tab label="Confirmed" />
          <Tab label="Completed" />
        </Tabs>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filters
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Search"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search by patient, technician, or test"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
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
            <Grid item xs={12} sm={6} md={3}>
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
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select
                  value={filters.department}
                  label="Department"
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                >
                  <MenuItem value="">All Departments</MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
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
              <TableCell>Patient</TableCell>
              <TableCell>Test Type</TableCell>
              <TableCell>Test Name</TableCell>
              <TableCell>Technician</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Date & Time</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTestBookings.map((testBooking) => (
              <TableRow key={testBooking._id}>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {testBooking.patient?.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {testBooking.patient?.phone}
                    </Typography>
                  </Box>
                </TableCell>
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
                  <Chip
                    label={testBooking.priority}
                    color={testBooking.priority === 'urgent' ? 'error' : 'default'}
                    size="small"
                    variant="outlined"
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
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedTestBooking(testBooking);
                        setUpdateData({
                          status: testBooking.status,
                          notes: testBooking.notes || '',
                          room: testBooking.room || '',
                          results: testBooking.results || '',
                          resultDate: testBooking.resultDate ? dayjs(testBooking.resultDate).format('YYYY-MM-DD') : '',
                          reportUrl: testBooking.reportUrl || '',
                          preparationInstructions: testBooking.preparationInstructions || '',
                          fastingRequired: testBooking.fastingRequired || false,
                          fastingDuration: testBooking.fastingDuration || '',
                        });
                        setUpdateDialog(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                    {testBooking.status === 'pending' && (
                      <>
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => quickStatusUpdate(testBooking._id, 'confirmed')}
                        >
                          <CheckCircle />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => quickStatusUpdate(testBooking._id, 'cancelled')}
                        >
                          <Cancel />
                        </IconButton>
                      </>
                    )}
                    {testBooking.status === 'confirmed' && (
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => quickStatusUpdate(testBooking._id, 'in_progress')}
                      >
                        <PlayArrow />
                      </IconButton>
                    )}
                    {testBooking.status === 'in_progress' && (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => quickStatusUpdate(testBooking._id, 'completed')}
                      >
                        <CheckCircle />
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
                  <Typography variant="subtitle2">Patient Information</Typography>
                  <Typography variant="body2">Name: {selectedTestBooking.patient?.name}</Typography>
                  <Typography variant="body2">Email: {selectedTestBooking.patient?.email}</Typography>
                  <Typography variant="body2">Phone: {selectedTestBooking.patient?.phone}</Typography>
                </Grid>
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

      {/* Update Dialog */}
      <Dialog open={updateDialog} onClose={() => setUpdateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Test Booking</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={updateData.status}
                label="Status"
                onChange={(e) => setUpdateData(prev => ({ ...prev, status: e.target.value }))}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Room"
              value={updateData.room}
              onChange={(e) => setUpdateData(prev => ({ ...prev, room: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Preparation Instructions"
              multiline
              rows={2}
              value={updateData.preparationInstructions}
              onChange={(e) => setUpdateData(prev => ({ ...prev, preparationInstructions: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Results"
              multiline
              rows={3}
              value={updateData.results}
              onChange={(e) => setUpdateData(prev => ({ ...prev, results: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Result Date"
              type="date"
              value={updateData.resultDate}
              onChange={(e) => setUpdateData(prev => ({ ...prev, resultDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Report URL"
              value={updateData.reportUrl}
              onChange={(e) => setUpdateData(prev => ({ ...prev, reportUrl: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Notes"
              multiline
              rows={3}
              value={updateData.notes}
              onChange={(e) => setUpdateData(prev => ({ ...prev, notes: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUpdateDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdateStatus} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminTestBookings;
