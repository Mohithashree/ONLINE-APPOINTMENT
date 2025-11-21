import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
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
  Delete,
  CalendarToday,
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import dayjs from 'dayjs';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, appointment: null });
  const [cancelDialog, setCancelDialog] = useState({ open: false, appointment: null });
  const [cancelReason, setCancelReason] = useState('');
  const { socket } = useSocket();

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('appointment-changed', (data) => {
        fetchAppointments();
      });

      return () => {
        socket.off('appointment-changed');
      };
    }
  }, [socket]);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/appointments/${deleteDialog.appointment._id}`);
      setAppointments(prev => prev.filter(apt => apt._id !== deleteDialog.appointment._id));
      setDeleteDialog({ open: false, appointment: null });
    } catch (error) {
      console.error('Error deleting appointment:', error);
      alert('Error deleting appointment');
    }
  };

  const handleCancel = async () => {
    try {
      await axios.put(`/api/appointments/${cancelDialog.appointment._id}`, {
        status: 'cancelled',
        notes: `Cancelled by patient: ${cancelReason}`,
      });
      fetchAppointments();
      setCancelDialog({ open: false, appointment: null });
      setCancelReason('');
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert('Error cancelling appointment');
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

  const canCancel = (appointment) => {
    const appointmentDate = dayjs(appointment.appointmentDate);
    const now = dayjs();
    const hoursUntilAppointment = appointmentDate.diff(now, 'hours');
    
    return (appointment.status === 'pending' || appointment.status === 'confirmed') 
           && hoursUntilAppointment > 24;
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
        My Appointments
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
        Manage your medical appointments
      </Typography>

      {appointments.length === 0 ? (
        <Box textAlign="center" py={8}>
          <CalendarToday sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No appointments found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Book your first appointment to get started
          </Typography>
          <Button variant="contained" href="/user/book-appointment">
            Book Appointment
          </Button>
        </Box>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date & Time</TableCell>
                  <TableCell>Doctor</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedAppointments.map((appointment) => (
                  <TableRow key={appointment._id}>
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
                    <TableCell>{appointment.doctor}</TableCell>
                    <TableCell>{appointment.department}</TableCell>
                    <TableCell>
                      <Chip
                        label={appointment.status}
                        color={getStatusColor(appointment.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {appointment.reason}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {canCancel(appointment) && (
                          <IconButton
                            size="small"
                            color="warning"
                            onClick={() => setCancelDialog({ open: true, appointment })}
                          >
                            <Edit />
                          </IconButton>
                        )}
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteDialog({ open: true, appointment })}
                        >
                          <Delete />
                        </IconButton>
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
        </>
      )}

      {/* Cancel Dialog */}
      <Dialog open={cancelDialog.open} onClose={() => setCancelDialog({ open: false, appointment: null })}>
        <DialogTitle>Cancel Appointment</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Are you sure you want to cancel this appointment?
          </Typography>
          <TextField
            fullWidth
            label="Reason for cancellation"
            multiline
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog({ open: false, appointment: null })}>
            Keep Appointment
          </Button>
          <Button onClick={handleCancel} color="warning" variant="contained">
            Cancel Appointment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, appointment: null })}>
        <DialogTitle>Delete Appointment</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to permanently delete this appointment? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, appointment: null })}>
            Keep Appointment
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete Appointment
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyAppointments;
