import { Box, Typography } from '@mui/material';

const QuickActionButton = ({ icon: Icon, label, color, background, onClick }) => {
  return (
    <Box onClick={onClick} sx={{ ...styles.button , '&:hover': { backgroundColor: background }, '&:hover .action-text,&:hover svg, ': { color: 'white' } }}>
      <Icon className="action-icon" sx={{ color: '#047857' }} />
      <Typography className="action-text" variant="body1" fontWeight={500} sx={styles.text}>
        {label}
      </Typography>
    </Box>
  );
};

const styles = {
  button: {
    cursor: 'pointer', p: 2.5, borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, bgcolor: 'rgba(0, 0, 0, 0.07)', transition: 'all 0.2s',
    '&:hover': {
      bgcolor: '#749633',
      '& .action-icon': { color: 'white' },
      '& .action-text': { color: 'white' },
    },
  },
  icon: { fontSize: 24, transition: 'color 0.2s' },
  text: { color: 'text.primary', transition: 'color 0.2s', fontSize: '18px' },
};

export default QuickActionButton;
