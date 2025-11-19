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
  MenuItem,
  Stack,
} from '@mui/material';
import { Favorite, FavoriteBorder, People } from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import { format } from 'date-fns';
import { DEPARTMENTS, VENUES } from '../constants/eventOptions';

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
  const [updateData, setUpdateData] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [recommending, setRecommending] = useState(false);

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
        setUpdateData({
          event_name: response.data.event.event_name || '',
          long_description: response.data.event.long_description || '',
          organizer: response.data.event.organizer || '',
          event_type: response.data.event.event_type || 'general',
          payment_amount: response.data.event.payment_amount || 0,
          venue: response.data.event.venue || '',
          event_date: response.data.event.event_date
            ? response.data.event.event_date.substring(0, 10)
            : '',
          start_time: response.data.event.start_time
            ? response.data.event.start_time.substring(0, 5)
            : '',
          end_time: response.data.event.end_time ? response.data.event.end_time.substring(0, 5) : '',
        });
      }
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const canManageEvent =
    isAuthenticated && (user?.role === 'admin' || user?.user_id === event?.posted_by);

  const handleUpdateChange = (e) => {
    setUpdateData({
      ...updateData,
      [e.target.name]: e.target.value,
    });
    setUpdateMessage('');
    setRecommendation(null);
  };

  const handleEventUpdate = async (e) => {
    e.preventDefault();
    if (!updateData) return;
    if (updateData.start_time >= updateData.end_time) {
      setUpdateMessage('End time must be after start time.');
      return;
    }
    setUpdating(true);
    try {
      const response = await axios.put(`${API_URL}/events/${eventId}`, {
        ...updateData,
        payment_amount: parseFloat(updateData.payment_amount) || 0,
      });
      if (response.data.success) {
        setUpdateMessage('Event updated successfully and participants have been notified.');
        toast.success('Event updated!');
        fetchEventDetails();
      }
    } catch (err) {
      setUpdateMessage(err.response?.data?.message || 'Failed to update event.');
      toast.error(err.response?.data?.message || 'Failed to update event.');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateRecommendation = async () => {
    if (!updateData?.organizer) {
      toast.info('Select a department before requesting a recommendation.');
      return;
    }
    setRecommending(true);
    try {
      const response = await axios.post(`${API_URL}/events/recommend-slot`, {
        department: updateData.organizer,
        preferred_date: updateData.event_date || null,
      });
      if (response.data.success) {
        const suggestion = response.data.recommendation;
        setUpdateData((prev) => ({
          ...prev,
          event_date: suggestion.event_date,
          start_time: suggestion.start_time,
          end_time: suggestion.end_time,
        }));
        setRecommendation(suggestion);
        toast.success('Recommendation applied.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch recommendation');
    } finally {
      setRecommending(false);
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

          {canManageEvent && updateData && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Update Event Details
                </Typography>
                {updateMessage && (
                  <Alert severity={updateMessage.includes('successfully') ? 'success' : 'error'} sx={{ mb: 2 }}>
                    {updateMessage}
                  </Alert>
                )}
                {recommendation && (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Recommendation: {recommendation.humanized_date} ({recommendation.start_time} -{' '}
                    {recommendation.end_time}). {recommendation.reason}
                  </Alert>
                )}
                <Box component="form" onSubmit={handleEventUpdate}>
                  <TextField
                    fullWidth
                    label="Event Name"
                    name="event_name"
                    value={updateData.event_name}
                    onChange={handleUpdateChange}
                    required
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    label="Description"
                    name="long_description"
                    value={updateData.long_description}
                    onChange={handleUpdateChange}
                    required
                    multiline
                    rows={4}
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    select
                    label="Department/Organizer"
                    name="organizer"
                    value={updateData.organizer}
                    onChange={handleUpdateChange}
                    required
                    margin="normal"
                    SelectProps={{ displayEmpty: true }}
                    InputLabelProps={{ shrink: true }}
                  >
                    <MenuItem value="" disabled>
                      Select department
                    </MenuItem>
                    {DEPARTMENTS.map((dept) => (
                      <MenuItem key={dept} value={dept}>
                        {dept}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    fullWidth
                    select
                    label="Event Type"
                    name="event_type"
                    value={updateData.event_type}
                    onChange={handleUpdateChange}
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
                    label="Payment Amount (₹)"
                    name="payment_amount"
                    type="number"
                    value={updateData.payment_amount}
                    onChange={handleUpdateChange}
                    margin="normal"
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                  <TextField
                    fullWidth
                    select
                    label="Venue"
                    name="venue"
                    value={updateData.venue}
                    onChange={handleUpdateChange}
                    required
                    margin="normal"
                    SelectProps={{ displayEmpty: true }}
                    InputLabelProps={{ shrink: true }}
                  >
                    <MenuItem value="" disabled>
                      Select venue
                    </MenuItem>
                    {VENUES.map((venue) => (
                      <MenuItem key={venue} value={venue}>
                        {venue}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      label="Event Date"
                      name="event_date"
                      type="date"
                      value={updateData.event_date}
                      onChange={handleUpdateChange}
                      required
                      InputLabelProps={{ shrink: true }}
                    />
                    <Button
                      variant="outlined"
                      onClick={handleUpdateRecommendation}
                      disabled={recommending}
                      sx={{ minWidth: 200 }}
                    >
                      {recommending ? 'Analyzing...' : 'Suggest Ideal Slot'}
                    </Button>
                  </Stack>
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <TextField
                      fullWidth
                      label="Start Time"
                      name="start_time"
                      type="time"
                      value={updateData.start_time}
                      onChange={handleUpdateChange}
                      required
                      InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                      fullWidth
                      label="End Time"
                      name="end_time"
                      type="time"
                      value={updateData.end_time}
                      onChange={handleUpdateChange}
                      required
                      InputLabelProps={{ shrink: true }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                    <Button type="submit" variant="contained" disabled={updating} sx={{ flex: 1 }}>
                      {updating ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      variant="outlined"
                      sx={{ flex: 1 }}
                      onClick={() => {
                        setUpdateData({
                          event_name: event.event_name || '',
                          long_description: event.long_description || '',
                          organizer: event.organizer || '',
                          event_type: event.event_type || 'general',
                          payment_amount: event.payment_amount || 0,
                          venue: event.venue || '',
                          event_date: event.event_date ? event.event_date.substring(0, 10) : '',
                          start_time: event.start_time ? event.start_time.substring(0, 5) : '',
                          end_time: event.end_time ? event.end_time.substring(0, 5) : '',
                        });
                        setRecommendation(null);
                        setUpdateMessage('');
                      }}
                    >
                      Reset
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}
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

