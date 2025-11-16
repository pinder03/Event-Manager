import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  MenuItem,
} from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const CreateEvent = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    event_name: '',
    long_description: '',
    organizer: '',
    payment_amount: '',
    event_type: 'general',
    banner_url: '',
    venue: '',
    event_date: '',
    start_time: '',
    end_time: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate time
      if (formData.start_time >= formData.end_time) {
        setError('End time must be after start time');
        setLoading(false);
        return;
      }

      const response = await axios.post(`${API_URL}/events`, {
        ...formData,
        payment_amount: parseFloat(formData.payment_amount) || 0,
        whatsapp_group: null,
      });

      if (response.data.success) {
        toast.success('Event created successfully!');
        navigate(`/events/${response.data.event.event_id}`);
      }
    } catch (error) {
      if (error.response?.data?.clash) {
        // Venue clash detected
        const clashDetails = error.response.data.details;
        const clashingEvents = error.response.data.clashingEvents;
        let clashMessage = clashDetails + '\n\nClashing Events:\n';
        clashingEvents.forEach((e, i) => {
          clashMessage += `${i + 1}. ${e.event_name} (${e.time})\n`;
        });
        setError(clashMessage);
        toast.error('Venue clash detected! Please choose a different venue or time.');
      } else {
        setError(error.response?.data?.message || 'Failed to create event');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Create New Event
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Event Name"
            name="event_name"
            value={formData.event_name}
            onChange={handleChange}
            required
            margin="normal"
          />

          <TextField
            fullWidth
            label="Description"
            name="long_description"
            value={formData.long_description}
            onChange={handleChange}
            required
            multiline
            rows={6}
            margin="normal"
          />

          <TextField
            fullWidth
            label="Department/Organizer"
            name="organizer"
            value={formData.organizer}
            onChange={handleChange}
            required
            margin="normal"
            placeholder="e.g., Computer Science Department, Electronics Department"
            helperText="Which department is organizing this event?"
          />

          <TextField
            fullWidth
            select
            label="Event Type"
            name="event_type"
            value={formData.event_type}
            onChange={handleChange}
            margin="normal"
          >
            <MenuItem value="general">General</MenuItem>
            <MenuItem value="competition">Competition</MenuItem>
            <MenuItem value="workshop">Workshop</MenuItem>
            <MenuItem value="festival">Festival</MenuItem>
            <MenuItem value="seminar">Seminar</MenuItem>
            <MenuItem value="conference">Conference</MenuItem>
          </TextField>

          <TextField
            fullWidth
            label="Banner URL"
            name="banner_url"
            value={formData.banner_url}
            onChange={handleChange}
            margin="normal"
            placeholder="https://example.com/image.jpg"
          />

          <TextField
            fullWidth
            label="Payment Amount (₹)"
            name="payment_amount"
            type="number"
            value={formData.payment_amount}
            onChange={handleChange}
            margin="normal"
            inputProps={{ min: 0, step: 0.01 }}
          />

          <TextField
            fullWidth
            label="Venue"
            name="venue"
            value={formData.venue}
            onChange={handleChange}
            required
            margin="normal"
            placeholder="e.g., Main Auditorium, Seminar Hall, Sports Complex"
            helperText="Enter the venue where the event will take place"
          />

          <TextField
            fullWidth
            label="Event Date"
            name="event_date"
            type="date"
            value={formData.event_date}
            onChange={handleChange}
            required
            margin="normal"
            InputLabelProps={{
              shrink: true,
            }}
            inputProps={{
              min: new Date().toISOString().split('T')[0],
            }}
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Start Time"
              name="start_time"
              type="time"
              value={formData.start_time}
              onChange={handleChange}
              required
              margin="normal"
              InputLabelProps={{
                shrink: true,
              }}
              inputProps={{
                step: 300, // 5 minutes
              }}
            />

            <TextField
              fullWidth
              label="End Time"
              name="end_time"
              type="time"
              value={formData.end_time}
              onChange={handleChange}
              required
              margin="normal"
              InputLabelProps={{
                shrink: true,
              }}
              inputProps={{
                step: 300, // 5 minutes
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{ flex: 1 }}
            >
              {loading ? 'Creating...' : 'Create Event'}
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/events')}
              sx={{ flex: 1 }}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateEvent;

