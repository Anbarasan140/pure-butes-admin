import { Card, CardContent, Box, Typography } from '@mui/material';
import { color } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color, borderColor, background }) => {
  return (
    <Card sx={{ ...styles.card, width: '100%', p: 2, backgroundColor: background, borderRadius: '20px', height: 'auto' }} >
      <CardContent sx={styles.cardContent}>
        <Box sx={styles.container}>
          <Box>
            <Typography variant="h3" fontWeight={600} sx={styles.value}>
              {value}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={styles.title}>
              {title}
            </Typography>
          </Box>

          <Box sx={{ ...styles.iconWrapper, bgcolor: color }}>
            <Icon sx={styles.icon} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const styles = {
  card: {
    height: '100%',minHeight: 116,boxShadow: '0 2px 8px rgba(0,0,0,0.08)', transition: 'all 0.2s',
    '&:hover': {boxShadow: '0 4px 12px rgba(0,0,0,0.12)'},
  },
  cardContent: { px: 3, py: 3.5, p: { xl: 2, md: 1 },},
  container: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2},
  title: {mb: 1,fontSize: '18px', color: '#000'},
  value: { color: 'text.primary' },
  iconWrapper: { borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', p: '15px'},
  icon: { fontSize: 28},
};

export default StatCard;
