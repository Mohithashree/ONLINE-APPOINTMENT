import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  List,
  ListItem,
  ListItemText,
  Chip,
  Paper,
} from '@mui/material';
import {
  CalendarToday,
  Person,
  Add,
  ExitToApp,
  Science,
} from '@mui/icons-material';
import axios from 'axios';

const SimpleUserDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [testBookings, setTestBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Set up axios headers
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // Fetch user data, appointments, and test bookings
    const fetchData = async () => {
      try {
        const [userResponse, appointmentsResponse, testBookingsResponse] = await Promise.all([
          axios.get('/api/auth/me'),
          axios.get('/api/appointments'),
          axios.get('/api/test-bookings').catch(() => ({ data: [] })) // Handle if test bookings API doesn't exist yet
        ]);
        
        setUser(userResponse.data.user);
        setAppointments(appointmentsResponse.data);
        setTestBookings(testBookingsResponse.data);
      } catch (error) {
        console.error('Error fetching data:', error);
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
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

  if (loading) {
    return (
      <Container>
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="h6">Loading...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Welcome, {user?.name || 'User'}!
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage your medical appointments
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/user/book-appointment')}
            >
              Book Appointment
            </Button>
            <Button
              variant="contained"
              startIcon={<Science />}
              onClick={() => navigate('/user/book-test')}
              color="secondary"
            >
              Book Test
            </Button>
            <Button
              variant="outlined"
              startIcon={<ExitToApp />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CalendarToday sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" component="div">
                      {appointments.length}
                    </Typography>
                    <Typography color="text.secondary">
                      Total Appointments
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Person sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" component="div">
                      {appointments.filter(apt => apt.status === 'confirmed').length}
                    </Typography>
                    <Typography color="text.secondary">
                      Confirmed
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Science sx={{ fontSize: 40, color: 'secondary.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" component="div">
                      {testBookings.length}
                    </Typography>
                    <Typography color="text.secondary">
                      Test Bookings
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Appointments */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Your Appointments
          </Typography>
          {appointments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CalendarToday sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No appointments yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Book your first appointment to get started
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/user/book-appointment')}
              >
                Book Appointment
              </Button>
            </Box>
          ) : (
            <List>
              {appointments.slice(0, 5).map((appointment) => (
                <ListItem key={appointment._id} divider>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6">
                          {appointment.doctor}
                        </Typography>
                        <Chip
                          label={appointment.status}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {appointment.department} • {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.appointmentTime}
                        </Typography>
                        <Typography variant="body2">
                          {appointment.reason}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Paper>

        {/* Test Bookings Section */}
        <Paper sx={{ p: 3, mt: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Your Test Bookings
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Science />}
              onClick={() => navigate('/user/my-test-bookings')}
            >
              View All
            </Button>
          </Box>
          {testBookings.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Science sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No test bookings yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Book your first scan or blood test to get started
              </Typography>
              <Button
                variant="contained"
                startIcon={<Science />}
                onClick={() => navigate('/user/book-test')}
              >
                Book Test
              </Button>
            </Box>
          ) : (
            <List>
              {testBookings.slice(0, 3).map((testBooking) => (
                <ListItem key={testBooking._id} divider>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6">
                          {testBooking.testName}
                        </Typography>
                        <Chip
                          label={testBooking.status}
                          color={getStatusColor(testBooking.status)}
                          size="small"
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {testBooking.department} • {new Date(testBooking.bookingDate).toLocaleDateString()} at {testBooking.bookingTime}
                        </Typography>
                        <Typography variant="body2">
                          {testBooking.reason}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Paper>
      </Box>
    </Container>
  );
};

export default SimpleUserDashboard;
