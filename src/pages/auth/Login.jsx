import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Paper, TextField, Button, Typography, Alert, CircularProgress, InputAdornment, IconButton, Container } from '@mui/material';
import { Email, Lock, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import logoImage from '../../assets/images/pure_bites_logo.png';
import bannerImage from '../../assets/images/login_background.jpg';
import cornerImage from '../../assets/images/corner_image.png';
import { floor } from 'lodash-es';
import { maxWidth } from '@mui/system';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  const extractErrorMessage = (err) => {
    if (err.errors) {
      const errorKeys = Object.keys(err.errors);
      if (errorKeys.length > 0) {
        const firstErrorKey = errorKeys[0];
        const firstErrorMessages = err.errors[firstErrorKey];
        if (Array.isArray(firstErrorMessages) && firstErrorMessages.length > 0) {
          return firstErrorMessages[0];
        }
        return firstErrorMessages || 'Validation error';
      }
    }

    if (err.message) {
      return err.message;
    }

    return 'Login failed. Please check your credentials.';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <Box sx={styles.authLoadingContainer}>
        <CircularProgress sx={{ color: '#fff' }} />
      </Box>
    );
  }

  return (
    <Box sx={styles.mainContainer}>
      <Container maxWidth="lg">
        <Box sx={styles.centerBox}>
          <Box component="img" src={logoImage} alt="Logo" sx={styles.logoImage} />
          <Typography variant="h1" component="h1" gutterBottom fontWeight="700" sx={styles.mainTitle}>
            Pure Bites Admin
          </Typography>
          <Paper elevation={24} sx={styles.paper}>
            <Box sx={styles.signInTitleBox}>
              <Typography variant="h1" sx={styles.signInTitle}>
                Sign In Your Account
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit} sx={styles.formBox}>
              {error && (
                <Alert severity="error" sx={styles.alert}>
                  {error}
                </Alert>
              )}
              <TextField
                fullWidth
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
                size="medium"
                sx={styles.emailTextField}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={styles.inputAdornment}>
                      <Email sx={styles.emailIcon} />
                    </InputAdornment>
                  )
                }}
              />

              <TextField
                fullWidth
                placeholder="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                sx={{
                  ...styles.passwordTextField,
                  '& input::-ms-reveal, & input::-ms-clear': { display: 'none' },
                  '& input::-webkit-credentials-auto-fill-button': { visibility: 'hidden', position: 'absolute', right: 0 }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={styles.inputAdornment}>
                      <Lock sx={styles.lockIcon} />
                    </InputAdornment>
                  ),

                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              <Button type="submit" fullWidth variant="contained" disabled={loading} sx={styles.submitButton}>
                {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Sign In'}
              </Button>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;

// ===================== STYLES =====================

const styles = {
  authLoadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
  },

  mainContainer: {
    minHeight: '100vh',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    background: `url(${bannerImage})`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    px: { xs: 2, sm: 3, md: 4, lg: 6 },
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      background: `url(${cornerImage})`,
      opacity: 1,
      pointerEvents: 'none',
      height: '270px',
      width: '100%',
      backgroundPosition: 'right',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'contain'
    },
    '@media (max-width: 991px)': {
      justifyContent: 'center',
      '&::after': { height: '200px' }
    }
  },

  centerBox: {
    textAlign: 'center',
    zIndex: 10,
    width: '100%',
    position: 'relative',
    float: 'right',
    maxWidth: {
      xs: '90%',
      sm: '500px',
      md: '480px',
      lg: '460px'
    },
    '@media (max-width: 475px)': {
      maxWidth: '100%'
    },
    m: { xs: 'auto', md: 0 },
    mt: { xs: 3, sm: 4 }
  },

  logoImage: {
    height: 'auto',
    mb: 1.5,
    objectFit: 'contain',
    maxWidth: { xs: '140px', sm: '160px', md: '180px' }
  },

  mainTitle: {
    color: '#749633',
    mb: 1,
    fontSize: { xs: '28px', sm: '32px', md: '36px' }
  },

  paper: {
    width: '100%',
    py: { xs: 4, sm: 5, md: 5 },
    mt: { xs: 3, sm: 4 },
    borderRadius: 4,
    background: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(10px)'
  },

  signInTitleBox: {
    textAlign: 'center'
  },

  signInTitle: {
    color: '749633',
    fontWeight: 400,
    mb: { xs: 3, sm: 4, md: 5 },
    fontSize: { xs: '24px', sm: '28px', md: '30px' },
    lineHeight: 1.2
  },

  alert: {
    mb: 2.5,
    p: 1,
    fontSize: '14px',
    borderRadius: 2
  },

  formBox: {
    m: '5px',
    px: {
      xs: 2,
      sm: 3,
      md: 4
    }
  },

  emailTextField: {
    mb: 3,
    '& .MuiOutlinedInput-root': {
      borderRadius: 5,
      border: '1px solid rgba(0, 0, 0, 0.21)',
      backgroundColor: '#E8E8E8',
      padding: '8px 20px',
      '& fieldset': {
        borderColor: 'transparent'
      },
      '&.Mui-focused fieldset': {
        borderColor: '#10b981'
      }
    },
    '& input': {
      py: 0.8,
      borderWidth: '0 0 0 1px',
      borderColor: 'rgba(0, 0, 0, 0.21)',
      borderStyle: 'solid',
      fontSize: '16px',
      borderRadius: 'unset !important'
    }
  },

  passwordTextField: {
    mb: 2.5,
    backgroundColor: '#E8E8E8',
    borderRadius: '20px',
    '& .MuiOutlinedInput-root': {
      borderRadius: 5,
      border: '1px solid rgba(0, 0, 0, 0.21)',
      backgroundColor: '#E8E8E8',
      padding: '8px 20px',
      '& fieldset': {
        borderColor: 'transparent'
      },
      '&.Mui-focused fieldset': {
        borderColor: '#10b981'
      }
    },
    '& input': {
      py: 0.8,
      borderWidth: '0 0 0 1px',
      borderColor: 'rgba(0, 0, 0, 0.21)',
      borderStyle: 'solid',
      fontSize: '16px',
      borderRadius: 'unset !important'
    }
  },

  inputAdornment: {
    paddingRight: '8px'
  },

  emailIcon: {
    color: '#10b981',
    fontSize: '26px'
  },

  lockIcon: {
    color: '#10b981',
    fontSize: '26px'
  },

  submitButton: {
    py: 1.3,
    mt: 1.5,
    padding: '8px',
    borderRadius: 5,
    fontSize: '20px',
    fontWeight: 400,
    textTransform: 'none',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    '&:hover': {
      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
      transform: 'translateY(-2px)'
    },
    transition: 'all 0.3s ease'
  }
};