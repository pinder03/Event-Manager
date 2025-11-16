import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip,
  Grid,
} from '@mui/material';
import { Event, CalendarToday } from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await axios.get(`${API_URL}/participants/my-registrations`);
      if (response.data.success) {
        setRegistrations(response.data.participants);
      }
    } catch (error) {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography>Loading your registrations...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Registrations
      </Typography>

      {registrations.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary">
            You haven't registered for any events yet
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/events')}
            sx={{ mt: 2 }}
          >
            Browse Events
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {registrations.map((registration) => (
            <Grid item xs={12} sm={6} md={4} key={registration.participant_id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {registration.event_name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip
                      label={registration.payment_status}
                      size="small"
                      color={
                        registration.payment_status === 'completed'
                          ? 'success'
                          : 'default'
                      }
                    />
                    {registration.rank > 0 && (
                      <Chip label={`Rank: ${registration.rank}`} size="small" />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Branch: {registration.branch}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    College: {registration.college_name}
                  </Typography>
                  {registration.registration_date && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                      <CalendarToday fontSize="small" />
                      <Typography variant="body2">
                        {format(new Date(registration.registration_date), 'PP')}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => navigate(`/events/${registration.event_id}`)}
                  >
                    View Event
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default MyRegistrations;

