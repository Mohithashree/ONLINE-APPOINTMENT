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
} from '@mui/material';
import {
  Edit,
  Visibility,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import dayjs from 'dayjs';

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    status: '',
    department: '',
    date: '',
    search: '',
  });
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [updateDialog, setUpdateDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: '',
    notes: '',
    room: '',
  });
  const { socket } = useSocket();

  const departments = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Dermatology',
    'General Medicine',
    'Emergency',
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'completed', label: 'Completed' },
  ];

  const fetchAppointments = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.department) params.department = filters.department;
      if (filters.date) params.date = filters.date;

      const response = await axios.get('/api/appointments', { params });
      let filteredAppointments = response.data;

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredAppointments = filteredAppointments.filter(apt =>
          apt.patient?.name?.toLowerCase().includes(searchTerm) ||
          apt.doctor.toLowerCase().includes(searchTerm) ||
          apt.department.toLowerCase().includes(searchTerm)
        );
      }

      setAppointments(filteredAppointments);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  }, [filters]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (socket) {
      socket.on('appointment-changed', (data) => {
        fetchAppointments();
      });

      socket.on('new-appointment', (data) => {
        fetchAppointments();
      });

      socket.on('appointment-updated', (data) => {
        fetchAppointments();
      });

      socket.on('appointment-deleted', (data) => {
        fetchAppointments();
      });

      return () => {
        socket.off('appointment-changed');
        socket.off('new-appointment');
        socket.off('appointment-updated');
        socket.off('appointment-deleted');
      };
    }
  }, [socket, fetchAppointments]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
    }));
    setPage(0);
  };

  const handleUpdateStatus = async () => {
    try {
      await axios.put(`/api/appointments/${selectedAppointment._id}`, updateData);
      fetchAppointments();
      setUpdateDialog(false);
      setSelectedAppointment(null);
      setUpdateData({ status: '', notes: '', room: '' });
    } catch (error) {
      console.error('Error updating appointment:', error);
      alert('Error updating appointment');
    }
  };

  const quickStatusUpdate = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}`, { status });
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert('Error updating appointment status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      case 'completed':
        return 'info';
      default:
        return 'default';
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedAppointments = appointments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Manage Appointments
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
        View and manage all hospital appointments
      </Typography>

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
                placeholder="Search by patient, doctor, or department"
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

      {/* Appointments Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Patient</TableCell>
              <TableCell>Doctor</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Date & Time</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedAppointments.map((appointment) => (
              <TableRow key={appointment._id}>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {appointment.patient?.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {appointment.patient?.phone}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{appointment.doctor}</TableCell>
                <TableCell>{appointment.department}</TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {dayjs(appointment.appointmentDate).format('MMM DD, YYYY')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {appointment.appointmentTime}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={appointment.status}
                    color={getStatusColor(appointment.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={appointment.priority}
                    color={appointment.priority === 'urgent' ? 'error' : 'default'}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedAppointment(appointment);
                        setViewDialog(true);
                      }}
                    >
                      <Visibility />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedAppointment(appointment);
                        setUpdateData({
                          status: appointment.status,
                          notes: appointment.notes || '',
                          room: appointment.room || '',
                        });
                        setUpdateDialog(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                    {appointment.status === 'pending' && (
                      <>
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => quickStatusUpdate(appointment._id, 'confirmed')}
                        >
                          <CheckCircle />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => quickStatusUpdate(appointment._id, 'cancelled')}
                        >
                          <Cancel />
                        </IconButton>
                      </>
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
        count={appointments.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

      {/* View Dialog */}
      <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Appointment Details</DialogTitle>
        <DialogContent>
          {selectedAppointment && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2">Patient Information</Typography>
                  <Typography variant="body2">Name: {selectedAppointment.patient?.name}</Typography>
                  <Typography variant="body2">Email: {selectedAppointment.patient?.email}</Typography>
                  <Typography variant="body2">Phone: {selectedAppointment.patient?.phone}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2">Appointment Details</Typography>
                  <Typography variant="body2">Doctor: {selectedAppointment.doctor}</Typography>
                  <Typography variant="body2">Department: {selectedAppointment.department}</Typography>
                  <Typography variant="body2">
                    Date: {dayjs(selectedAppointment.appointmentDate).format('MMM DD, YYYY')} at {selectedAppointment.appointmentTime}
                  </Typography>
                  <Typography variant="body2">Status: {selectedAppointment.status}</Typography>
                  <Typography variant="body2">Priority: {selectedAppointment.priority}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2">Reason</Typography>
                  <Typography variant="body2">{selectedAppointment.reason}</Typography>
                </Grid>
                {selectedAppointment.notes && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2">Notes</Typography>
                    <Typography variant="body2">{selectedAppointment.notes}</Typography>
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
      <Dialog open={updateDialog} onClose={() => setUpdateDialog(false)}>
        <DialogTitle>Update Appointment</DialogTitle>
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
                <MenuItem value="cancelled">Cancelled</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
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

export default AdminAppointments;
