import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Typography, TextField, Alert, CircularProgress, Avatar, Button, Paper, Stack, Grid } from '@mui/material';
import { Edit as EditIcon, Save as SaveIcon, Close as CloseIcon, Person as PersonIcon, Email as EmailIcon } from '@mui/icons-material';
import MainCard from 'components/MainCard';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../models/auth';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'edit') {
      setIsEditMode(true);
    } else {
      setIsEditMode(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditMode(true);
    setSearchParams({ mode: 'edit' });
  };

  const handleCancel = () => {
    setIsEditMode(false);
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
    });
    setError(null);
    setSuccess(null);
    setSearchParams({ mode: 'view' });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      if (!formData.name.trim()) {
        setError('Name is required');
        setLoading(false);
        return;
      }
      if (!formData.email.trim()) {
        setError('Email is required');
        setLoading(false);
        return;
      }

      const response = await authApi.updateProfile(
        formData.name.trim(),
        formData.email.trim()
      );

      const updatedUser = response?.data.user || null;
      if (updatedUser) {
        setUser(updatedUser);
        
        try {
          localStorage.setItem('user', JSON.stringify(updatedUser));
        } catch (error) {
          console.error('Failed to save user data to localStorage:', error);
        }

        setFormData({
          name: updatedUser.name || '',
          email: updatedUser.email || '',
        });
      }

      setSuccess(response.message || 'Profile updated successfully!');
      setIsEditMode(false);
      setSearchParams({ mode: 'view' });
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const getAvatarInitial = () => {
    const name = formData.name;
    return name && name.length > 0 ? name.charAt(0).toUpperCase() : '?';
  };

  if (!user) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <MainCard title="My Profile">
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Left Side - Profile Card */}
        <Box sx={{ width: { xs: '100%', md: '350px' }, flexShrink: 0 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              textAlign: 'center',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              background: 'linear-gradient(135deg, #059669 0%, #059669 100%)',
              color: 'white'
            }}
          >
            <Avatar 
              sx={{ 
                width: 120, 
                height: 120, 
                mx: 'auto',
                mb: 2,
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                fontSize: 48,
                fontWeight: 'bold',
                border: '4px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              {getAvatarInitial()}
            </Avatar>
            
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {formData.name || 'No Name'}
            </Typography>
            
            <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
              {formData.email || 'No Email'}
            </Typography>

            <Box sx={{ 
              mt: 3, 
              pt: 3, 
              borderTop: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: 1
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>Account Status</Typography>
                <Typography variant="body2" fontWeight="bold">Active</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>Member Since</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {new Date(user.created_at || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Right Side - Profile Information */}
        <Box sx={{ flex: 1 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" fontWeight="bold">
                Account Information
              </Typography>
              {!isEditMode && (
                <Button 
                  variant="contained" 
                  startIcon={<EditIcon />}
                  onClick={handleEdit}
                >
                  Edit Profile
                </Button>
              )}
            </Box>

            <Stack spacing={3}>
              {/* Name Field */}
              <Grid container spacing={3}>
              <Grid item size={{md:6, xs:12}} >
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <PersonIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                    <Typography variant="body2" color="text.secondary" fontWeight="medium">
                      Full Name
                    </Typography>
                  </Box>

                  <TextField
                    fullWidth
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    disabled={!isEditMode}
                    placeholder="Enter your name"
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: isEditMode ? 'background.paper' : 'action.hover',
                      }
                    }}
                  />
                </Box>
              </Grid>

              {/* Email */}
              <Grid item size={{md:6, xs:12}} >
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                    <Typography variant="body2" color="text.secondary" fontWeight="medium">
                      Email Address
                    </Typography>
                  </Box>

                  <TextField
                    fullWidth
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    disabled={!isEditMode}
                    placeholder="Enter your email"
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: isEditMode ? 'background.paper' : 'action.hover',
                      }
                    }}
                  />
                </Box>
              </Grid>
            </Grid>

              {/* Action Buttons */}
              {isEditMode && (
                <Box sx={{ 
                  display: 'flex', 
                  gap: 2, 
                  justifyContent: 'flex-end',
                  pt: 2,
                  borderTop: '1px solid',
                  borderColor: 'divider'
                }}>
                  <Button 
                    variant="outlined" 
                    startIcon={<CloseIcon />}
                    onClick={handleCancel} 
                    disabled={loading}
                    size="large"
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="contained" 
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                    onClick={handleSave} 
                    disabled={loading}
                    size="large"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Box>
              )}

              {!isEditMode && (
                <Alert severity="info" icon={false} sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    Click <strong>"Edit Profile"</strong> to update your account information.
                  </Typography>
                </Alert>
              )}
            </Stack>
          </Paper>
        </Box>
      </Box>
    </MainCard>
  );
};

export default Profile;