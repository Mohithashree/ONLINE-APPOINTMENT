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
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';

const BookAppointment = () => {
  const [formData, setFormData] = useState({
    doctor: '',
    department: '',
    appointmentDate: null,
    appointmentTime: '',
    reason: '',
    notes: '',
    priority: 'medium',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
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

  const priorityColors = {
    low: 'success',
    medium: 'warning',
    high: 'error',
    urgent: 'error',
  };

  const fetchDoctors = async () => {
    try {
      // In a real app, this would come from an API
      const mockDoctors = [
        'Dr. Sarah Johnson',
        'Dr. Michael Chen',
        'Dr. Emily Rodriguez',
        'Dr. David Wilson',
        'Dr. Lisa Anderson',
        'Dr. Robert Brown',
        'Dr. Jennifer Davis',
      ];
      setDoctors(mockDoctors);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchAvailableTimes = useCallback(async () => {
    const timeSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
      '16:00', '16:30', '17:00', '17:30',
    ];

    try {
      const response = await axios.get('/api/appointments', {
        params: {
          date: formData.appointmentDate.format('YYYY-MM-DD'),
          department: formData.department,
        },
      });

      const bookedTimes = response.data.map(apt => apt.appointmentTime);
      const available = timeSlots.filter(time => !bookedTimes.includes(time));
      setAvailableTimes(available);
    } catch (error) {
      console.error('Error fetching available times:', error);
      setAvailableTimes(timeSlots);
    }
  }, [formData.appointmentDate, formData.department]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (formData.department && formData.appointmentDate) {
      fetchAvailableTimes();
    }
  }, [formData.department, formData.appointmentDate, fetchAvailableTimes]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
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
      appointmentDate: date,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.doctor) {
      newErrors.doctor = 'Please select a doctor';
    }

    if (!formData.department) {
      newErrors.department = 'Please select a department';
    }

    if (!formData.appointmentDate) {
      newErrors.appointmentDate = 'Please select an appointment date';
    } else if (formData.appointmentDate.isBefore(dayjs().startOf('day'))) {
      newErrors.appointmentDate = 'Appointment date cannot be in the past';
    }

    if (!formData.appointmentTime) {
      newErrors.appointmentTime = 'Please select an appointment time';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Please provide a reason for the appointment';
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
      const appointmentData = {
        ...formData,
        appointmentDate: formData.appointmentDate.format('YYYY-MM-DD'),
      };

      const response = await axios.post('/api/appointments', appointmentData);
      
      // Reset form
      setFormData({
        doctor: '',
        department: '',
        appointmentDate: null,
        appointmentTime: '',
        reason: '',
        notes: '',
        priority: 'medium',
      });
      
      // Show success message
      setSuccessMessage(`Appointment booked successfully! Your appointment ID is ${response.data._id}`);
      setShowSuccess(true);
      
      // Emit real-time update to admin
      if (socket) {
        socket.emit('new-appointment', response.data);
      }
      
    } catch (error) {
      console.error('Error booking appointment:', error);
      const errorMessage = error.response?.data?.message || 'Error booking appointment. Please try again.';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="md">
        <Typography variant="h4" component="h1" gutterBottom>
          Book New Appointment
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
          Schedule your medical appointment with our expert doctors
        </Typography>

        <Paper elevation={3} sx={{ p: 4 }}>
          {errors.submit && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errors.submit}
            </Alert>
          )}
          
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.department}>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={formData.department}
                    label="Department"
                    name="department"
                    onChange={handleChange}
                  >
                    {departments.map((dept) => (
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
                <FormControl fullWidth error={!!errors.doctor}>
                  <InputLabel>Doctor</InputLabel>
                  <Select
                    value={formData.doctor}
                    label="Doctor"
                    name="doctor"
                    onChange={handleChange}
                    disabled={!formData.department}
                  >
                    {doctors.map((doctor) => (
                      <MenuItem key={doctor} value={doctor}>
                        {doctor}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.doctor && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.doctor}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <DateTimePicker
                  label="Appointment Date & Time"
                  value={formData.appointmentDate}
                  onChange={handleDateChange}
                  minDateTime={dayjs().startOf('day')}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.appointmentDate,
                      helperText: errors.appointmentDate,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.appointmentTime}>
                  <InputLabel>Time Slot</InputLabel>
                  <Select
                    value={formData.appointmentTime}
                    label="Time Slot"
                    name="appointmentTime"
                    onChange={handleChange}
                    disabled={!formData.appointmentDate || availableTimes.length === 0}
                  >
                    {availableTimes.map((time) => (
                      <MenuItem key={time} value={time}>
                        {time}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.appointmentTime && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {errors.appointmentTime}
                  </Typography>
                )}
                {formData.appointmentDate && availableTimes.length === 0 && (
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    No available time slots for this date. Please select another date.
                  </Alert>
                )}
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason for Appointment"
                  name="reason"
                  multiline
                  rows={3}
                  value={formData.reason}
                  onChange={handleChange}
                  error={!!errors.reason}
                  helperText={errors.reason}
                  placeholder="Please describe your symptoms or reason for the appointment..."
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
                    {loading ? 'Booking...' : 'Book Appointment'}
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

export default BookAppointment;
