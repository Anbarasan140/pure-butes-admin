import PropTypes from 'prop-types';
import { Box, Typography } from '@mui/material';

const SectionTitle = ({ 
  title, 
  variant = 'h6', 
  color = '#10b981',
  barWidth = 4,
  barHeight = 24,
  sx = {},
  ...props 
}) => {
  return (
    <Box sx={{ ...styles.container, ...sx }} {...props}>
      <Box sx={{ ...styles.bar, bgcolor: color, width: barWidth, height: barHeight }} />
      <Typography variant={variant} sx={styles.title}>
        {title}
      </Typography>
    </Box>
  );
};

SectionTitle.propTypes = {
  title: PropTypes.string.isRequired,
  variant: PropTypes.string,
  color: PropTypes.string,
  barWidth: PropTypes.number,
  barHeight: PropTypes.number,
  sx: PropTypes.object,
};

export default SectionTitle;

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    mb: 2,
  },

  bar: {
    borderRadius: 1,
    flexShrink: 0,
  },

  title: {
    color: 'text.primary',
    fontWeight: 600,
  },
};