import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Button,
} from '@mui/material';
import {
  CalendarToday,
  People,
  Assignment,
  TrendingUp,
  AccessTime,
  LocalHospital,
  Science,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import dayjs from 'dayjs';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [testStats, setTestStats] = useState({});
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentTestBookings, setRecentTestBookings] = useState([]);
  const { socket } = useSocket();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('appointment-changed', (data) => {
        fetchDashboardData();
      });

      return () => {
        socket.off('appointment-changed');
      };
    }
  }, [socket]);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, testStatsResponse, appointmentsResponse, testBookingsResponse] = await Promise.all([
        axios.get('/api/appointments/stats/dashboard'),
        axios.get('/api/test-bookings/stats/dashboard'),
        axios.get('/api/appointments'),
        axios.get('/api/test-bookings'),
      ]);

      setStats(statsResponse.data);
      setTestStats(testStatsResponse.data);
      
      const appointments = appointmentsResponse.data;
      const recent = appointments
        .filter(apt => apt.status === 'pending')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      
      const upcoming = appointments
        .filter(apt => apt.status === 'confirmed' || apt.status === 'pending')
        .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))
        .slice(0, 5);

      const testBookings = testBookingsResponse.data;
      const recentTests = testBookings
        .filter(booking => booking.status === 'pending')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setRecentAppointments(recent);
      setUpcomingAppointments(upcoming);
      setRecentTestBookings(recentTests);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  const statCards = [
    {
      title: 'Today\'s Appointments',
      value: stats.todayAppointments || 0,
      icon: <CalendarToday sx={{ fontSize: 40, color: 'primary.main' }} />,
      color: 'primary',
    },
    {
      title: 'This Week',
      value: stats.weekAppointments || 0,
      icon: <TrendingUp sx={{ fontSize: 40, color: 'success.main' }} />,
      color: 'success',
    },
    {
      title: 'Pending Approval',
      value: stats.pendingAppointments || 0,
      icon: <AccessTime sx={{ fontSize: 40, color: 'warning.main' }} />,
      color: 'warning',
    },
    {
      title: 'Confirmed',
      value: stats.confirmedAppointments || 0,
      icon: <Assignment sx={{ fontSize: 40, color: 'info.main' }} />,
      color: 'info',
    },
  ];

  const testStatCards = [
    {
      title: 'Today\'s Tests',
      value: testStats.todayTestBookings || 0,
      icon: <Science sx={{ fontSize: 40, color: 'secondary.main' }} />,
      color: 'secondary',
    },
    {
      title: 'Pending Tests',
      value: testStats.pendingTestBookings || 0,
      icon: <AccessTime sx={{ fontSize: 40, color: 'warning.main' }} />,
      color: 'warning',
    },
    {
      title: 'Scans',
      value: testStats.scanBookings || 0,
      icon: <LocalHospital sx={{ fontSize: 40, color: 'primary.main' }} />,
      color: 'primary',
    },
    {
      title: 'Blood Tests',
      value: testStats.bloodTestBookings || 0,
      icon: <Assignment sx={{ fontSize: 40, color: 'error.main' }} />,
      color: 'error',
    },
  ];

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
        Overview of hospital appointment system
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {stat.icon}
                  <Box sx={{ ml: 2 }}>
                    <Typography variant="h4" component="div">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Test Statistics Cards */}
      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4, mb: 2 }}>
        Test Bookings Overview
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {testStatCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {stat.icon}
                  <Box sx={{ ml: 2 }}>
                    <Typography variant="h4" component="div">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Appointments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Recent Appointments
                </Typography>
                <Button size="small" component={RouterLink} to="/admin/appointments">View All</Button>
              </Box>
              {recentAppointments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No recent appointments
                </Typography>
              ) : (
                <List>
                  {recentAppointments.map((appointment) => (
                    <ListItem key={appointment._id} divider>
                      <ListItemIcon>
                        <LocalHospital />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${appointment.patient?.name} - ${appointment.doctor}`}
                        secondary={
                          <Box>
                            <Typography variant="body2">
                              {appointment.department} • {dayjs(appointment.appointmentDate).format('MMM DD')} at {appointment.appointmentTime}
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
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Appointments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Upcoming Appointments
                </Typography>
                <Button size="small" component={RouterLink} to="/admin/appointments">View All</Button>
              </Box>
              {upcomingAppointments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No upcoming appointments
                </Typography>
              ) : (
                <List>
                  {upcomingAppointments.map((appointment) => (
                    <ListItem key={appointment._id} divider>
                      <ListItemIcon>
                        <CalendarToday />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${appointment.patient?.name} - ${appointment.doctor}`}
                        secondary={
                          <Box>
                            <Typography variant="body2">
                              {appointment.department} • {dayjs(appointment.appointmentDate).format('MMM DD')} at {appointment.appointmentTime}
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
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Test Bookings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Recent Test Bookings
                </Typography>
                <Button size="small" component={RouterLink} to="/admin/test-bookings">View All</Button>
              </Box>
              {recentTestBookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No recent test bookings
                </Typography>
              ) : (
                <List>
                  {recentTestBookings.map((testBooking) => (
                    <ListItem key={testBooking._id} divider>
                      <ListItemIcon>
                        <Science />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${testBooking.patient?.name} - ${testBooking.testName}`}
                        secondary={
                          <Box>
                            <Typography variant="body2">
                              {testBooking.department} • {dayjs(testBooking.bookingDate).format('MMM DD')} at {testBooking.bookingTime}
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
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button variant="contained" startIcon={<CalendarToday />} component={RouterLink} to="/admin/appointments">Manage Appointments</Button>
                <Button variant="outlined" startIcon={<People />} component={RouterLink} to="/admin/users">Manage Users</Button>
                <Button variant="outlined" startIcon={<Assignment />} component={RouterLink} to="/admin/appointments?status=pending">Review Pending</Button>
                <Button variant="outlined" startIcon={<Science />} component={RouterLink} to="/admin/test-bookings">Manage Test Bookings</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AdminDashboard;
