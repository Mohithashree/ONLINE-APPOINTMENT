import React from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Paper,
} from '@mui/material';
import {
  CalendarToday,
  People,
  LocalHospital,
  AccessTime,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const features = [
    {
      icon: <CalendarToday sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Easy Booking',
      description: 'Book your appointments online in just a few clicks',
    },
    {
      icon: <AccessTime sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Real-time Updates',
      description: 'Get instant notifications about your appointment status',
    },
    {
      icon: <People sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Expert Doctors',
      description: 'Access to qualified medical professionals',
    },
    {
      icon: <LocalHospital sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Multiple Departments',
      description: 'Choose from various medical specialties',
    },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
          color: 'white',
          py: 8,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h2" component="h1" gutterBottom>
            Hospital Appointment System
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            Book your medical appointments online with ease
          </Typography>
          {!isAuthenticated ? (
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                size="large"
                sx={{ bgcolor: 'white', color: 'primary.main' }}
              >
                Get Started
              </Button>
              <Button
                component={RouterLink}
                to="/login/user"
                variant="outlined"
                size="large"
                sx={{ borderColor: 'white', color: 'white' }}
              >
                Patient Login
              </Button>
              <Button
                component={RouterLink}
                to="/login/admin"
                variant="outlined"
                size="large"
                sx={{ borderColor: 'white', color: 'white' }}
              >
                Admin Login
              </Button>
            </Box>
          ) : (
            <Button
              variant="contained"
              size="large"
              sx={{ bgcolor: 'white', color: 'primary.main' }}
              onClick={() => navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard')}
            >
              Go to Dashboard
            </Button>
          )}
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom>
          Why Choose Our System?
        </Typography>
        <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          Experience the future of healthcare appointment management
        </Typography>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  textAlign: 'center',
                  p: 2,
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-4px)',
                    transition: 'all 0.3s ease-in-out',
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box sx={{ bgcolor: 'grey.100', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} textAlign="center">
            <Grid item xs={12} sm={4}>
              <Typography variant="h3" color="primary" gutterBottom>
                1000+
              </Typography>
              <Typography variant="h6">Patients Served</Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="h3" color="primary" gutterBottom>
                50+
              </Typography>
              <Typography variant="h6">Expert Doctors</Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="h3" color="primary" gutterBottom>
                7
              </Typography>
              <Typography variant="h6">Medical Departments</Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Paper elevation={3} sx={{ p: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom>
            Ready to Book Your Appointment?
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Join thousands of patients who trust our system for their healthcare needs
          </Typography>
          {!isAuthenticated ? (
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              size="large"
            >
              Create Account Now
            </Button>
          ) : (
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/book-appointment')}
            >
              {user.role === 'admin' ? 'Manage Appointments' : 'Book Appointment'}
            </Button>
          )}
        </Paper>
      </Container>
    </Box>
  );
};

export default Home;
