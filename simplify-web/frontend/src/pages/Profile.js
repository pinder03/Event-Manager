import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
} from '@mui/material';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    branch: user?.branch || '',
    college_name: user?.college_name || '',
    organizer: user?.organizer || '',
    profile_picture: user?.profile_picture || '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    if (!user) return;
    setNotificationsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/notifications`);
      if (response.data.success) {
        setNotifications(response.data.notifications);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load notifications');
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const response = await axios.put(`${API_URL}/users/profile`, formData);
      if (response.data.success) {
        updateUser(response.data.user);
        setSuccess(true);
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      await axios.put(`${API_URL}/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: 1 }
            : notification
        )
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update notification');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await axios.put(`${API_URL}/notifications/mark-all/read`);
      setNotifications((prev) => prev.map((notification) => ({ ...notification, is_read: 1 })));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark notifications');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Avatar
            src={user?.profile_picture}
            alt={user?.name}
            sx={{ width: 64, height: 64 }}
          >
            {user?.name?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h4" component="h1">
              My Profile
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Profile updated successfully!
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Branch"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Department"
                name="college_name"
                value={formData.college_name}
                onChange={handleChange}
                placeholder="e.g., Computer Science, Electronics"
                helperText="Your department"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Organizer"
                name="organizer"
                value={formData.organizer}
                onChange={handleChange}
                placeholder="e.g., Tech Club, Cultural Club"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Profile Picture URL"
                name="profile_picture"
                value={formData.profile_picture}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </Grid>
          </Grid>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </Button>
        </Box>

        <Divider sx={{ my: 4 }} />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h5">Notifications</Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<DoneAllIcon />}
              onClick={markAllNotificationsRead}
              disabled={notificationsLoading || notifications.length === 0}
            >
              Mark all as read
            </Button>
          </Box>

          {notificationsLoading ? (
            <Typography>Loading notifications...</Typography>
          ) : notifications.length === 0 ? (
            <Alert severity="info">You&apos;re all caught up. No notifications yet.</Alert>
          ) : (
            <List sx={{ maxHeight: 320, overflowY: 'auto' }}>
              {notifications.map((notification) => (
                <ListItem
                  key={notification.notification_id}
                  sx={{
                    bgcolor: notification.is_read ? 'background.paper' : 'primary.light',
                    borderRadius: 1,
                    mb: 1,
                  }}
                  secondaryAction={
                    !notification.is_read && (
                      <IconButton
                        edge="end"
                        aria-label="mark as read"
                        onClick={() => markNotificationRead(notification.notification_id)}
                      >
                        <MarkEmailReadIcon />
                      </IconButton>
                    )
                  }
                >
                  <ListItemText
                    primary={notification.title}
                    secondary={`${notification.message} • ${new Date(
                      notification.created_at
                    ).toLocaleString()}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default Profile;

