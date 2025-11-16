import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  TextField,
  Alert,
  Grid,
  IconButton,
} from '@mui/material';
import {
  Favorite,
  FavoriteBorder,
  People,
  CalendarToday,
  Person,
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const EventDetails = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [registrationData, setRegistrationData] = useState({
    branch: '',
    college_name: '',
  });
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}/events/${eventId}`);
      if (response.data.success) {
        setEvent(response.data.event);
        setIsLiked(response.data.event.isLiked || false);
        checkRegistration();
      }
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const checkRegistration = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await axios.get(`${API_URL}/participants/my-registrations`);
      if (response.data.success) {
        const registered = response.data.participants.some(
          (p) => p.event_id === eventId
        );
        setIsRegistered(registered);
      }
    } catch (error) {
      // Ignore error
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to like events');
      navigate('/login');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/events/${eventId}/like`);
      if (response.data.success) {
        setIsLiked(response.data.liked);
        toast.success(response.data.liked ? 'Event liked' : 'Event unliked');
        fetchEventDetails();
      }
    } catch (error) {
      toast.error('Failed to like event');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please login to register for events');
      navigate('/login');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/participants/register`, {
        event_id: eventId,
        ...registrationData,
      });

      if (response.data.success) {
        toast.success('Successfully registered for the event!');
        setIsRegistered(true);
        setRegistrationData({ branch: '', college_name: '' });
        fetchEventDetails();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  if (loading) {
    return (
      <Container>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography>Loading event details...</Typography>
        </Box>
      </Container>
    );
  }

  if (!event) {
    return null;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button onClick={() => navigate('/events')} sx={{ mb: 2 }}>
        ← Back to Events
      </Button>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Card>
            <Box
              component="img"
              src={event.banner_url || 'https://via.placeholder.com/800x400'}
              alt={event.event_name}
              sx={{ width: '100%', maxHeight: 400, objectFit: 'cover' }}
            />
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h4" component="h1">
                  {event.event_name}
                </Typography>
                <IconButton onClick={handleLike} color={isLiked ? 'error' : 'default'}>
                  {isLiked ? <Favorite /> : <FavoriteBorder />}
                </IconButton>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip label={event.event_type} color="primary" />
                <Chip label={event.organizer} color="secondary" />
                {event.payment_amount > 0 && (
                  <Chip label={`₹${event.payment_amount}`} />
                )}
              </Box>

              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
                {event.long_description}
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <People />
                  <Typography>{event.participant_count || 0} Participants</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Favorite />
                  <Typography>{event.like_count || 0} Likes</Typography>
                </Box>
              </Box>

            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Event Information
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Department/Organizer
                  </Typography>
                  <Typography variant="body1">{event.organizer}</Typography>
                </Box>
                {event.venue && (
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Venue
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      {event.venue}
                    </Typography>
                  </Box>
                )}
                {event.event_date && (
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Date & Time
                    </Typography>
                    <Typography variant="body1">
                      {format(new Date(event.event_date), 'PP')}
                      {event.start_time && event.end_time && (
                        <span> • {event.start_time.substring(0, 5)} - {event.end_time.substring(0, 5)}</span>
                      )}
                    </Typography>
                  </Box>
                )}
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Posted By
                  </Typography>
                  <Typography variant="body1">{event.posted_by}</Typography>
                </Box>
              </Box>

              {isAuthenticated && !isRegistered && (
                <Box component="form" onSubmit={handleRegister} sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Register for Event
                  </Typography>
                  <TextField
                    fullWidth
                    label="Branch"
                    value={registrationData.branch}
                    onChange={(e) =>
                      setRegistrationData({
                        ...registrationData,
                        branch: e.target.value,
                      })
                    }
                    required
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    label="Department"
                    value={registrationData.college_name}
                    onChange={(e) =>
                      setRegistrationData({
                        ...registrationData,
                        college_name: e.target.value,
                      })
                    }
                    required
                    margin="normal"
                    placeholder="e.g., Computer Science, Electronics, Mechanical"
                    helperText="Enter your department"
                  />
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    sx={{ mt: 2 }}
                  >
                    Register Now
                  </Button>
                </Box>
              )}

              {isRegistered && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  You are registered for this event!
                </Alert>
              )}

              {!isAuthenticated && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Please login to register for this event
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default EventDetails;

