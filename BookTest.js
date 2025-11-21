import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  FormControlLabel,
  RadioGroup,
  Radio,
  Chip,
  Snackbar,
  CircularProgress,
  Switch,
  Divider,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';

const BookTest = () => {
  const [formData, setFormData] = useState({
    testType: '',
    testName: '',
    department: '',
    technician: '',
    bookingDate: null,
    bookingTime: '',
    reason: '',
    notes: '',
    priority: 'medium',
    preparationInstructions: '',
    fastingRequired: false,
    fastingDuration: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const { socket } = useSocket();

  const testTypes = [
    { value: 'scan', label: 'Scan', departments: ['Radiology', 'Cardiology', 'Neurology', 'Orthopedics'] },
    { value: 'blood_test', label: 'Blood Test', departments: ['Pathology', 'General Medicine'] }
  ];

  const scanTests = [
    'CT Scan',
    'MRI Scan',
    'X-Ray',
    'Ultrasound',
    'PET Scan',
    'Mammography',
    'Bone Density Scan',
    'Echocardiogram'
  ];

  const bloodTests = [
    'Complete Blood Count (CBC)',
    'Blood Sugar (Fasting)',
    'Blood Sugar (Random)',
    'Lipid Profile',
    'Liver Function Test',
    'Kidney Function Test',
    'Thyroid Function Test',
    'Vitamin D',
    'Iron Studies',
    'Coagulation Profile'
  ];

  const priorityColors = {
    low: 'success',
    medium: 'warning',
    high: 'error',
    urgent: 'error',
  };

  const fetchTechnicians = async () => {
    try {
      // In a real app, this would come from an API
      const mockTechnicians = [
        'Dr. Sarah Johnson (Radiology)',
        'Dr. Michael Chen (Pathology)',
        'Dr. Emily Rodriguez (Cardiology)',
        'Dr. David Wilson (Neurology)',
        'Dr. Lisa Anderson (Orthopedics)',
        'Dr. Robert Brown (General Medicine)',
        'Dr. Jennifer Davis (Radiology)',
        'Dr. Mark Thompson (Pathology)',
      ];
      setTechnicians(mockTechnicians);
    } catch (error) {
      console.error('Error fetching technicians:', error);
    }
  };

  const fetchAvailableTimes = useCallback(async () => {
    const timeSlots = [
      '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
      '11:00', '11:30', '12:00', '12:30', '14:00', '14:30',
      '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
    ];

    try {
      const response = await axios.get('/api/test-bookings', {
        params: {
          date: formData.bookingDate.format('YYYY-MM-DD'),
          department: formData.department,
        },
      });

      const bookedTimes = response.data.map(booking => booking.bookingTime);
      const available = timeSlots.filter(time => !bookedTimes.includes(time));
      setAvailableTimes(available);
    } catch (error) {
      console.error('Error fetching available times:', error);
      setAvailableTimes(timeSlots);
    }
  }, [formData.bookingDate, formData.department]);

  useEffect(() => {
    fetchTechnicians();
  }, []);

  useEffect(() => {
    if (formData.department && formData.bookingDate) {
      fetchAvailableTimes();
    }
  }, [formData.department, formData.bookingDate, fetchAvailableTimes]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      bookingDate: date,
    }));
  };

  const handleTestTypeChange = (e) => {
    const testType = e.target.value;
    
    setFormData(prev => ({
      ...prev,
      testType,
      department: '',
      testName: '',
    }));
  };

  const handleDepartmentChange = (e) => {
    const department = e.target.value;
    setFormData(prev => ({
      ...prev,
      department,
      testName: '',
    }));
  };

  const getAvailableTests = () => {
    if (formData.testType === 'scan') {
      return scanTests;
    } else if (formData.testType === 'blood_test') {
      return bloodTests;
    }
    return [];
  };

  const getAvailableDepartments = () => {
    if (formData.testType) {
      const selectedTestType = testTypes.find(t => t.value === formData.testType);
      return selectedTestType ? selectedTestType.departments : [];
    }
    return [];
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.testType) {
      newErrors.testType = 'Please select a test type';
    }

    if (!formData.testName) {
      newErrors.testName = 'Please select a test';
    }

    if (!formData.department) {
      newErrors.department = 'Please select a department';
    }

    if (!formData.technician) {
      newErrors.technician = 'Please select a technician';
    }

    if (!formData.bookingDate) {
      newErrors.bookingDate = 'Please select a booking date';
    } else if (formData.bookingDate.isBefore(dayjs().startOf('day'))) {
      newErrors.bookingDate = 'Booking date cannot be in the past';
    }

    if (!formData.bookingTime) {
      newErrors.bookingTime = 'Please select a booking time';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Please provide a reason for the test';
    } else if (formData.reason.trim().length < 10) {
      newErrors.reason = 'Reason must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const testBookingData = {
        ...formData,
        bookingDate: formData.bookingDate.format('YYYY-MM-DD'),
      };

      const response = await axios.post('/api/test-bookings', testBookingData);
      
      // Reset form
      setFormData({
        testType: '',
        testName: '',
        department: '',
        technician: '',
        bookingDate: null,
        bookingTime: '',
        reason: '',
        notes: '',
        priority: 'medium',
        preparationInstructions: '',
        fastingRequired: false,
        fastingDuration: '',
      });
      
      // Show success message
      setSuccessMessage(`Test booking created successfully! Your booking ID is ${response.data._id}`);
      setShowSuccess(true);
      
      // Emit real-time update to admin
      if (socket) {
        socket.emit('new-test-booking', response.data);
      }
      
    } catch (error) {
      console.error('Error booking test:', error);
      const errorMessage = error.response?.data?.message || 'Error booking test. Please try again.';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="md">
        <Typography variant="h4" component="h1" gutterBottom>
          Book Test Appointment
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
          Schedule your scan or blood test with our medical professionals
        </Typography>

        <Paper elevation={3} sx={{ p: 4 }}>
          {errors.submit && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errors.submit}
            </Alert>
          )}
          
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Test Type Selection */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Test Type
                </Typography>
                <RadioGroup
                  row
                  value={formData.testType}
                  name="testType"
                  onChange={handleTestTypeChange}
                >
                  {testTypes.map((type) => (
                    <FormControlLabel
                      key={type.value}
                      value={type.value}
                      control={<Radio />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={type.label}
                            color={type.value === 'scan' ? 'primary' : 'secondary'}
                            size="small"
                          />
                        </Box>
                      }
                    />
                  ))}
                </RadioGroup>
                {errors.testType && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.testType}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.department}>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={formData.department}
                    label="Department"
                    name="department"
                    onChange={handleDepartmentChange}
                    disabled={!formData.testType}
                  >
                    {getAvailableDepartments().map((dept) => (
                      <MenuItem key={dept} value={dept}>
                        {dept}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.department && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.department}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.testName}>
                  <InputLabel>Test Name</InputLabel>
                  <Select
                    value={formData.testName}
                    label="Test Name"
                    name="testName"
                    onChange={handleChange}
                    disabled={!formData.department}
                  >
                    {getAvailableTests().map((test) => (
                      <MenuItem key={test} value={test}>
                        {test}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.testName && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.testName}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.technician}>
                  <InputLabel>Technician</InputLabel>
                  <Select
                    value={formData.technician}
                    label="Technician"
                    name="technician"
                    onChange={handleChange}
                    disabled={!formData.department}
                  >
                    {technicians
                      .filter(tech => 
                        formData.department === '' || 
                        tech.includes(formData.department)
                      )
                      .map((tech) => (
                        <MenuItem key={tech} value={tech}>
                          {tech}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
                {errors.technician && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.technician}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <DateTimePicker
                  label="Booking Date & Time"
                  value={formData.bookingDate}
                  onChange={handleDateChange}
                  minDateTime={dayjs().startOf('day')}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.bookingDate,
                      helperText: errors.bookingDate,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.bookingTime}>
                  <InputLabel>Time Slot</InputLabel>
                  <Select
                    value={formData.bookingTime}
                    label="Time Slot"
                    name="bookingTime"
                    onChange={handleChange}
                    disabled={!formData.bookingDate || availableTimes.length === 0}
                  >
                    {availableTimes.map((time) => (
                      <MenuItem key={time} value={time}>
                        {time}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.bookingTime && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.bookingTime}
                  </Typography>
                )}
                {formData.bookingDate && availableTimes.length === 0 && (
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    No available time slots for this date. Please select another date.
                  </Alert>
                )}
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason for Test"
                  name="reason"
                  multiline
                  rows={3}
                  value={formData.reason}
                  onChange={handleChange}
                  error={!!errors.reason}
                  helperText={errors.reason}
                  placeholder="Please describe why you need this test..."
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Additional Notes (Optional)"
                  name="notes"
                  multiline
                  rows={2}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any additional information you'd like to share..."
                />
              </Grid>

              {/* Preparation Instructions */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Preparation Instructions
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Preparation Instructions"
                  name="preparationInstructions"
                  multiline
                  rows={2}
                  value={formData.preparationInstructions}
                  onChange={handleChange}
                  placeholder="Any specific preparation instructions..."
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.fastingRequired}
                      onChange={handleChange}
                      name="fastingRequired"
                    />
                  }
                  label="Fasting Required"
                />
              </Grid>

              {formData.fastingRequired && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Fasting Duration"
                    name="fastingDuration"
                    value={formData.fastingDuration}
                    onChange={handleChange}
                    placeholder="e.g., 8 hours, 12 hours"
                  />
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Priority Level
                </Typography>
                <RadioGroup
                  row
                  value={formData.priority}
                  name="priority"
                  onChange={handleChange}
                >
                  {Object.entries(priorityColors).map(([level, color]) => (
                    <FormControlLabel
                      key={level}
                      value={level}
                      control={<Radio />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={level.charAt(0).toUpperCase() + level.slice(1)}
                            color={color}
                            size="small"
                          />
                        </Box>
                      }
                    />
                  ))}
                </RadioGroup>
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => window.history.back()}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading || availableTimes.length === 0}
                    startIcon={loading ? <CircularProgress size={20} /> : null}
                  >
                    {loading ? 'Booking...' : 'Book Test'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Paper>
        
        <Snackbar
          open={showSuccess}
          autoHideDuration={6000}
          onClose={() => setShowSuccess(false)}
          message={successMessage}
        />
      </Container>
    </LocalizationProvider>
  );
};

export default BookTest;
