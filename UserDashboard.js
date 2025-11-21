import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  CalendarToday,
  Assignment,
  Person,
  Phone,
  Email,
  AccessTime,
  LocalHospital,
  Science,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';

const UserDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [testBookings, setTestBookings] = useState([]);
  const { user } = useAuth();
  const { socket } = useSocket();

  useEffect(() => {
    fetchAppointments();
    fetchTestBookings();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('appointment-changed', (data) => {
        fetchAppointments();
      });

      socket.on('test-booking-changed', (data) => {
        fetchTestBookings();
      });

      return () => {
        socket.off('appointment-changed');
        socket.off('test-booking-changed');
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

  const fetchTestBookings = async () => {
    try {
      const response = await axios.get('/api/test-bookings');
      setTestBookings(response.data);
    } catch (error) {
      console.error('Error fetching test bookings:', error);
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
      case 'in_progress':
        return 'primary';
      default:
        return 'default';
    }
  };

  const upcomingAppointments = appointments
    .filter(apt => apt.status === 'confirmed' || apt.status === 'pending')
    .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))
    .slice(0, 3);

  const recentAppointments = appointments
    .filter(apt => apt.status === 'completed' || apt.status === 'cancelled')
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
    .slice(0, 3);

  const upcomingTestBookings = testBookings
    .filter(booking => booking.status === 'confirmed' || booking.status === 'pending')
    .sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate))
    .slice(0, 3);

  const recentTestBookings = testBookings
    .filter(booking => booking.status === 'completed' || booking.status === 'cancelled')
    .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate))
    .slice(0, 3);

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Welcome back, {user?.name}!
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
        Here's your appointment overview
      </Typography>

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  component={RouterLink}
                  to="/user/book-appointment"
                  variant="contained"
                  startIcon={<CalendarToday />}
                  fullWidth
                >
                  Book New Appointment
                </Button>
                <Button
                  component={RouterLink}
                  to="/user/book-test"
                  variant="contained"
                  startIcon={<Science />}
                  fullWidth
                >
                  Book Test
                </Button>
                <Button
                  component={RouterLink}
                  to="/user/my-appointments"
                  variant="outlined"
                  startIcon={<Assignment />}
                  fullWidth
                >
                  View All Appointments
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* User Info */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Your Information
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <Person />
                  </ListItemIcon>
                  <ListItemText primary={user?.name} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Email />
                  </ListItemIcon>
                  <ListItemText primary={user?.email} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Phone />
                  </ListItemIcon>
                  <ListItemText primary={user?.phone} />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Appointment Stats */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Statistics
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Appointments:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {appointments.length}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Test Bookings:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {testBookings.length}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Upcoming:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending').length + 
                     testBookings.filter(booking => booking.status === 'confirmed' || booking.status === 'pending').length}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Completed:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {appointments.filter(apt => apt.status === 'completed').length + 
                     testBookings.filter(booking => booking.status === 'completed').length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Appointments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Appointments
              </Typography>
              {upcomingAppointments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No upcoming appointments
                </Typography>
              ) : (
                <List>
                  {upcomingAppointments.map((appointment, index) => (
                    <React.Fragment key={appointment._id}>
                      <ListItem>
                        <ListItemIcon>
                          <LocalHospital />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${appointment.doctor} - ${appointment.department}`}
                          secondary={
                            <Box>
                              <Typography variant="body2">
                                {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.appointmentTime}
                              </Typography>
                              <Chip
                                label={appointment.status}
                                color={getStatusColor(appointment.status)}
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < upcomingAppointments.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
              {upcomingAppointments.length > 0 && (
                <CardActions>
                  <Button size="small" component={RouterLink} to="/user/my-appointments">
                    View All
                  </Button>
                </CardActions>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Appointments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Appointments
              </Typography>
              {recentAppointments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No recent appointments
                </Typography>
              ) : (
                <List>
                  {recentAppointments.map((appointment, index) => (
                    <React.Fragment key={appointment._id}>
                      <ListItem>
                        <ListItemIcon>
                          <AccessTime />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${appointment.doctor} - ${appointment.department}`}
                          secondary={
                            <Box>
                              <Typography variant="body2">
                                {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.appointmentTime}
                              </Typography>
                              <Chip
                                label={appointment.status}
                                color={getStatusColor(appointment.status)}
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentAppointments.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
              {recentAppointments.length > 0 && (
                <CardActions>
                  <Button size="small" component={RouterLink} to="/user/my-appointments">
                    View All
                  </Button>
                </CardActions>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Test Bookings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Test Bookings
              </Typography>
              {upcomingTestBookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No upcoming test bookings
                </Typography>
              ) : (
                <List>
                  {upcomingTestBookings.map((testBooking, index) => (
                    <React.Fragment key={testBooking._id}>
                      <ListItem>
                        <ListItemIcon>
                          <Science />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${testBooking.testName} - ${testBooking.department}`}
                          secondary={
                            <Box>
                              <Typography variant="body2">
                                {new Date(testBooking.bookingDate).toLocaleDateString()} at {testBooking.bookingTime}
                              </Typography>
                              <Chip
                                label={testBooking.status}
                                color={getStatusColor(testBooking.status)}
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < upcomingTestBookings.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
              {upcomingTestBookings.length > 0 && (
                <CardActions>
                  <Button size="small" component={RouterLink} to="/user/my-test-bookings">
                    View All
                  </Button>
                </CardActions>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Test Bookings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Test Bookings
              </Typography>
              {recentTestBookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No recent test bookings
                </Typography>
              ) : (
                <List>
                  {recentTestBookings.map((testBooking, index) => (
                    <React.Fragment key={testBooking._id}>
                      <ListItem>
                        <ListItemIcon>
                          <AccessTime />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${testBooking.testName} - ${testBooking.department}`}
                          secondary={
                            <Box>
                              <Typography variant="body2">
                                {new Date(testBooking.bookingDate).toLocaleDateString()} at {testBooking.bookingTime}
                              </Typography>
                              <Chip
                                label={testBooking.status}
                                color={getStatusColor(testBooking.status)}
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentTestBookings.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
              {recentTestBookings.length > 0 && (
                <CardActions>
                  <Button size="small" component={RouterLink} to="/user/my-test-bookings">
                    View All
                  </Button>
                </CardActions>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default UserDashboard;
