import { Box, Card, Stack, Typography, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Add as AddIcon, PersonAdd as PersonAddIcon, Edit as EditIcon, BarChart as BarChartIcon, ArrowForward } from '@mui/icons-material';
import SectionTitle from '../components/SectionTitle';

/**
 * Dashboard quick actions component - Enhanced version
 */
export const DashboardQuickActions = () => {
  const navigate = useNavigate();

  const quickActions = [
    {
      icon: AddIcon,
      label: 'Add New Product',
      description: 'Create a new product listing',
      color: '#10b981',
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      lightBg: '#D5FFF1',
      onClick: () => navigate('/products', { state: { openCreate: true } })
    },
    {
      icon: PersonAddIcon,
      label: 'Add Customer',
      description: 'Register a new customer',
      color: '#3b82f6',
      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      lightBg: '#DDEAFF',
      onClick: () => navigate('/customers', { state: { openCreate: true } })
    },
    {
      icon: EditIcon,
      label: 'Update Prices',
      description: 'Modify product pricing',
      color: '#ef4444',
      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      lightBg: '#FFEBEE',
      onClick: () => navigate('/daily-update')
    },
    {
      icon: BarChartIcon,
      label: 'Price History',
      description: 'View price change logs',
      color: '#8b5cf6',
      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      lightBg: '#EEE6FE',
      onClick: () => navigate('/price-history')
    }
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <SectionTitle title="Quick Actions" variant='h4' sx={{ mt: 3, mb: 5 }} />
      </Box>

      <Card
        sx={{
          p: 0,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden'
        }}
      >
        <Stack spacing={0}>
          {quickActions.map((action, index) => {
            const Icon = action.icon;

            return (
              <Box
                key={index}
                onClick={action.onClick}
                sx={{
                  p: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  borderBottom: index < quickActions.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                  '&:hover': {
                    bgcolor: action.lightBg,
                    transform: 'translateX(4px)',
                    '& .action-arrow': {
                      opacity: 1,
                      transform: 'translateX(0)'
                    },
                    '& .action-icon': {
                      transform: 'scale(1.1) rotate(5deg)'
                    }
                  }
                }}
              >
                {/* Icon */}
                <Box
                  className="action-icon"
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    background: action.background,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'transform 0.2s ease',
                    boxShadow: `0 4px 12px ${action.color}40`
                  }}
                >
                  <Icon sx={{ color: 'white', fontSize: 24 }} />
                </Box>

                {/* Text */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.25 }}>
                    {action.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {action.description}
                  </Typography>
                </Box>

                {/* Arrow */}
                <ArrowForward
                  className="action-arrow"
                  sx={{
                    color: action.color,
                    fontSize: 20,
                    opacity: 0,
                    transform: 'translateX(-8px)',
                    transition: 'all 0.2s ease'
                  }}
                />
              </Box>
            );
          })}
        </Stack>
      </Card>
    </Box>
  );
};
